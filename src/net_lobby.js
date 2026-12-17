// Sistema de Salas Online 1v1 (Firebase Realtime Database REST + SSE)

window.NetLobby = {
  BASE_URL: "https://jogo-arcade-salas-default-rtdb.firebaseio.com/rooms",
  roomCode: null,
  role: null, // "host" | "guest"
  roomData: null,
  es: null,
  onRoomUpdate: null,
  onStatePacket: null,
  onInputPacket: null,
  _lastStateSend: 0,
  _stateBusy: false,
  _lastInputSend: 0,
  _inputBusy: false,
  _lastInputSig: "",

  async req(path, method = "GET", body = null) {
    const opts = { method, headers: { "Content-Type": "application/json" } };
    if (body !== null) opts.body = JSON.stringify(body);
    const res = await fetch(`${this.BASE_URL}${path}.json`, opts);
    if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
    return res.json();
  },

  async createRoom({ name, mode, isPublic, password, hostKey, hostName }) {
    await this.leaveRoom();
    let code = String(1000 + Math.floor(Math.random() * 9000));
    const existing = await this.req(`/${code}`);
    if (existing) code = String(1000 + Math.floor(Math.random() * 9000));

    const payload = {
      code,
      name: (name || `Sala de ${hostName}`).trim().slice(0, 26),
      mode,
      isPublic: Boolean(isPublic),
      password: (password || "").trim(),
      hasPassword: Boolean((password || "").trim()),
      status: "waiting",
      host: { key: hostKey, name: hostName },
      guest: null,
      updatedAt: Date.now()
    };

    await this.req(`/${code}`, "PUT", payload);
    this.roomCode = code;
    this.role = "host";
    this.roomData = payload;
    this.listenRoom(code);
    return payload;
  },

  async listPublicRooms() {
    const all = await this.req("");
    if (!all) return [];
    const now = Date.now();
    return Object.values(all)
      .filter((r) => r && r.code && r.isPublic && now - (r.updatedAt || 0) < 20 * 60 * 1000)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  },

  async joinRoom({ code, password, guestKey, guestName }) {
    await this.leaveRoom();
    const cleanCode = String(code || "").trim();
    if (!cleanCode) throw new Error("Informe o código da sala!");

    const room = await this.req(`/${cleanCode}`);
    if (!room) throw new Error("Sala não encontrada!");
    if (room.guest) throw new Error("Sala cheia (2/2)! Limite de 2 pessoas.");
    if (room.hasPassword && String(room.password || "") !== String(password || "").trim()) {
      throw new Error("Senha incorreta!");
    }

    const guestObj = { key: guestKey, name: guestName };
    await this.req(`/${cleanCode}`, "PATCH", {
      guest: guestObj,
      updatedAt: Date.now()
    });

    room.guest = guestObj;
    this.roomCode = cleanCode;
    this.role = "guest";
    this.roomData = room;
    this.listenRoom(cleanCode);
    return room;
  },

  listenRoom(code) {
    if (this.es) {
      this.es.close();
      this.es = null;
    }
    const es = new EventSource(`${this.BASE_URL}/${code}.json`);
    this.es = es;

    const handlePatch = (path, data) => {
      if (!this.roomData) return;
      if (path === "/") {
        if (data === null) {
          this.roomData = null;
          if (this.onRoomUpdate) this.onRoomUpdate(null);
          return;
        }
        this.roomData = data;
        if (this.onRoomUpdate) this.onRoomUpdate(this.roomData);
        if (this.role === "guest" && data.state && this.onStatePacket) {
          this.onStatePacket(data.state);
        }
        if (this.role === "host" && data.p2Input && this.onInputPacket) {
          this.onInputPacket(data.p2Input);
        }
      } else if (path === "/state") {
        this.roomData.state = data;
        if (this.role === "guest" && data && this.onStatePacket) this.onStatePacket(data);
      } else if (path === "/p2Input") {
        this.roomData.p2Input = data;
        if (this.role === "host" && data && this.onInputPacket) this.onInputPacket(data);
      } else if (path.startsWith("/")) {
        const key = path.slice(1).split("/")[0];
        if (path === `/${key}`) {
          this.roomData[key] = data;
          if (this.onRoomUpdate) this.onRoomUpdate(this.roomData);
        } else {
          this.req(`/${code}`).then((fresh) => {
            this.roomData = fresh;
            if (this.onRoomUpdate) this.onRoomUpdate(fresh);
          }).catch(() => {});
        }
      }
    };

    es.addEventListener("put", (e) => {
      try {
        const msg = JSON.parse(e.data);
        handlePatch(msg.path, msg.data);
      } catch (_) {}
    });

    es.addEventListener("patch", (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.path === "/" && msg.data && typeof msg.data === "object") {
          Object.entries(msg.data).forEach(([k, v]) => handlePatch(`/${k}`, v));
        } else {
          handlePatch(msg.path, msg.data);
        }
      } catch (_) {}
    });
  },

  async startMatch() {
    if (!this.roomCode || this.role !== "host") return;
    await this.req(`/${this.roomCode}`, "PATCH", {
      status: "playing",
      state: null,
      p2Input: null,
      updatedAt: Date.now()
    });
  },

  async finishMatchToLobby() {
    if (!this.roomCode || this.role !== "host") return;
    await this.req(`/${this.roomCode}`, "PATCH", {
      status: "waiting",
      updatedAt: Date.now()
    }).catch(() => {});
  },

  sendState(stateObj) {
    if (!this.roomCode || this.role !== "host" || this._stateBusy) return;
    const now = performance.now();
    if (now - this._lastStateSend < 45) return;
    this._lastStateSend = now;
    this._stateBusy = true;
    fetch(`${this.BASE_URL}/${this.roomCode}/state.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stateObj)
    })
      .catch(() => {})
      .finally(() => { this._stateBusy = false; });
  },

  sendGuestInput(inputObj) {
    if (!this.roomCode || this.role !== "guest" || this._inputBusy) return;
    const sig = `${Math.round(inputObj.mx * 10)}|${inputObj.jump ? 1 : 0}|${inputObj.act1 ? 1 : 0}|${inputObj.act2 ? 1 : 0}`;
    const now = performance.now();
    if (sig === this._lastInputSig && now - this._lastInputSend < 120) return;
    if (now - this._lastInputSend < 42) return;
    this._lastInputSig = sig;
    this._lastInputSend = now;
    this._inputBusy = true;
    fetch(`${this.BASE_URL}/${this.roomCode}/p2Input.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...inputObj, ts: Date.now() })
    })
      .catch(() => {})
      .finally(() => { this._inputBusy = false; });
  },

  async leaveRoom() {
    if (this.es) {
      this.es.close();
      this.es = null;
    }
    const code = this.roomCode;
    const role = this.role;
    this.roomCode = null;
    this.role = null;
    this.roomData = null;
    if (!code) return;
    try {
      if (role === "host") {
        await fetch(`${this.BASE_URL}/${code}.json`, { method: "DELETE", keepalive: true });
      } else if (role === "guest") {
        await fetch(`${this.BASE_URL}/${code}.json`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guest: null, status: "waiting" }),
          keepalive: true
        });
      }
    } catch (_) {}
  }
};

window.addEventListener("beforeunload", () => {
  if (!window.NetLobby.roomCode) return;
  const code = window.NetLobby.roomCode;
  if (window.NetLobby.role === "host") {
    fetch(`${window.NetLobby.BASE_URL}/${code}.json`, { method: "DELETE", keepalive: true });
  } else if (window.NetLobby.role === "guest") {
    fetch(`${window.NetLobby.BASE_URL}/${code}.json`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guest: null, status: "waiting" }),
      keepalive: true
    });
  }
});
