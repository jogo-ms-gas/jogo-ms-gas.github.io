// Sistema de Salas Online 1v1:
// - Lobby (lista pública, código, senha, limite 2/2) via Firebase Realtime Database
// - Transporte em tempo real de baixa latência via WebRTC P2P (PeerJS) com fallback automático para Firebase

window.NetLobby = {
  BASE_URL: "https://jogo-arcade-salas-default-rtdb.firebaseio.com/rooms",
  roomCode: null,
  role: null, // "host" | "guest"
  roomData: null,
  es: null,
  peer: null,
  p2pConn: null,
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

  initP2P(code, role) {
    this.closeP2P();
    if (typeof window.Peer !== "function") return;
    const hostPeerId = `msgas-sala-${code}`;
    try {
      const peer = role === "host" ? new window.Peer(hostPeerId) : new window.Peer();
      this.peer = peer;

      const bindConn = (conn) => {
        this.p2pConn = conn;
        conn.on("data", (msg) => {
          if (!msg || typeof msg !== "object") return;
          if (msg.t === "s" && this.role === "guest" && this.onStatePacket) {
            this.onStatePacket(msg.d);
          } else if (msg.t === "i" && this.role === "host" && this.onInputPacket) {
            this.onInputPacket(msg.d);
          }
        });
        conn.on("close", () => {
          if (this.p2pConn === conn) this.p2pConn = null;
        });
      };

      if (role === "host") {
        peer.on("connection", (conn) => bindConn(conn));
      } else {
        peer.on("open", () => {
          const conn = peer.connect(hostPeerId, { reliable: false });
          bindConn(conn);
        });
      }
      peer.on("error", () => {});
    } catch (_) {}
  },

  closeP2P() {
    if (this.p2pConn) {
      try { this.p2pConn.close(); } catch (_) {}
      this.p2pConn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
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
    this.initP2P(code, "host");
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
    this.initP2P(cleanCode, "guest");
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
      const p2pActive = Boolean(this.p2pConn && this.p2pConn.open);
      if (path === "/") {
        if (data === null) {
          this.roomData = null;
          if (this.onRoomUpdate) this.onRoomUpdate(null);
          return;
        }
        this.roomData = data;
        if (this.onRoomUpdate) this.onRoomUpdate(this.roomData);
        if (!p2pActive && this.role === "guest" && data.state && this.onStatePacket) {
          this.onStatePacket(data.state);
        }
        if (!p2pActive && this.role === "host" && data.p2Input && this.onInputPacket) {
          this.onInputPacket(data.p2Input);
        }
      } else if (path === "/state") {
        this.roomData.state = data;
        if (!p2pActive && this.role === "guest" && data && this.onStatePacket) this.onStatePacket(data);
      } else if (path === "/p2Input") {
        this.roomData.p2Input = data;
        if (!p2pActive && this.role === "host" && data && this.onInputPacket) this.onInputPacket(data);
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

  sendState(stateObj) {
    if (!this.roomCode || this.role !== "host") return;
    const now = performance.now();

    // Via rápida P2P (WebRTC DataChannel local ~2ms no mesmo Wi-Fi a ~40Hz!)
    if (this.p2pConn && this.p2pConn.open) {
      if (now - this._lastStateSend < 24) return;
      this._lastStateSend = now;
      try {
        this.p2pConn.send({ t: "s", d: stateObj });
      } catch (_) {}
      return;
    }

    // Fallback Firebase REST caso WebRTC esteja bloqueado na rede
    if (this._stateBusy || now - this._lastStateSend < 55) return;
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
    if (!this.roomCode || this.role !== "guest") return;
    const now = performance.now();
    const payload = { ...inputObj, ts: Date.now() };

    // Via rápida P2P (WebRTC DataChannel)
    if (this.p2pConn && this.p2pConn.open) {
      if (now - this._lastInputSend < 20) return;
      this._lastInputSend = now;
      try {
        this.p2pConn.send({ t: "i", d: payload });
      } catch (_) {}
      return;
    }

    // Fallback Firebase REST
    if (this._inputBusy) return;
    const sig = `${Math.round(inputObj.mx * 10)}|${inputObj.jump ? 1 : 0}|${inputObj.act1 ? 1 : 0}|${inputObj.act2 ? 1 : 0}`;
    if (sig === this._lastInputSig && now - this._lastInputSend < 120) return;
    if (now - this._lastInputSend < 45) return;
    this._lastInputSig = sig;
    this._lastInputSend = now;
    this._inputBusy = true;
    fetch(`${this.BASE_URL}/${this.roomCode}/p2Input.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .catch(() => {})
      .finally(() => { this._inputBusy = false; });
  },

  async leaveRoom() {
    this.closeP2P();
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
  window.NetLobby.closeP2P();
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
