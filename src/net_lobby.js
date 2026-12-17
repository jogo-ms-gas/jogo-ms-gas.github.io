// Sistema de Salas Online 1v1:
// - WebSocket persistente oficial do Firebase Realtime Database (zero handshake HTTP por pacote!)
// - WebRTC P2P (PeerJS) opcional quando a rede permitir conexão direta local

window.NetLobby = {
  DB_URL: "https://jogo-arcade-salas-default-rtdb.firebaseio.com",
  BASE_URL: "https://jogo-arcade-salas-default-rtdb.firebaseio.com/rooms",
  db: null,
  roomRef: null,
  roomCode: null,
  role: null, // "host" | "guest"
  roomData: null,
  peer: null,
  p2pConn: null,
  onRoomUpdate: null,
  onStatePacket: null,
  onInputPacket: null,
  _lastStateSend: 0,
  _lastInputSend: 0,
  _lastInputSig: "",
  _p2pRetryTimer: null,

  getTransportLabel() {
    if (this.p2pConn && this.p2pConn.open) return "🟢 P2P DIRETO";
    return "🟡 NUVEM";
  },

  ensureDB() {
    if (this.db) return this.db;
    if (window.firebase && window.firebase.database) {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp({ databaseURL: this.DB_URL });
      }
      this.db = window.firebase.database();
    }
    return this.db;
  },

  initP2P(code, role) {
    this.closeP2P();
    if (typeof window.Peer !== "function") return;
    const hostPeerId = `msgas-sala-${code}`;
    const peerOpts = {
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" }
        ]
      }
    };
    try {
      const peer = role === "host" ? new window.Peer(hostPeerId, peerOpts) : new window.Peer(peerOpts);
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
        let tries = 0;
        const tryConnect = () => {
          if (!this.roomCode || this.role !== "guest" || (this.p2pConn && this.p2pConn.open)) return;
          tries += 1;
          try {
            const conn = peer.connect(hostPeerId, { reliable: false });
            bindConn(conn);
          } catch (_) {}
          if (tries < 4) {
            this._p2pRetryTimer = setTimeout(tryConnect, 2500);
          }
        };
        peer.on("open", tryConnect);
      }
      peer.on("error", () => {});
    } catch (_) {}
  },

  closeP2P() {
    if (this._p2pRetryTimer) {
      clearTimeout(this._p2pRetryTimer);
      this._p2pRetryTimer = null;
    }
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
    const db = this.ensureDB();
    let code = String(1000 + Math.floor(Math.random() * 9000));
    const snap = await db.ref(`rooms/${code}`).once("value");
    if (snap.exists()) code = String(1000 + Math.floor(Math.random() * 9000));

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

    const ref = db.ref(`rooms/${code}`);
    await ref.set(payload);
    ref.onDisconnect().remove();

    this.roomCode = code;
    this.role = "host";
    this.roomData = payload;
    this.listenRoom(code);
    this.initP2P(code, "host");
    return payload;
  },

  async listPublicRooms() {
    const db = this.ensureDB();
    const snap = await db.ref("rooms").once("value");
    const all = snap.val();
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

    const db = this.ensureDB();
    const ref = db.ref(`rooms/${cleanCode}`);
    const snap = await ref.once("value");
    const room = snap.val();
    if (!room) throw new Error("Sala não encontrada!");
    if (room.guest) throw new Error("Sala cheia (2/2)! Limite de 2 pessoas.");
    if (room.hasPassword && String(room.password || "") !== String(password || "").trim()) {
      throw new Error("Senha incorreta!");
    }

    const guestObj = { key: guestKey, name: guestName };
    await ref.update({ guest: guestObj, updatedAt: Date.now() });
    ref.child("guest").onDisconnect().remove();

    room.guest = guestObj;
    this.roomCode = cleanCode;
    this.role = "guest";
    this.roomData = room;
    this.listenRoom(cleanCode);
    this.initP2P(cleanCode, "guest");
    return room;
  },

  leaveListeners() {
    if (!this.roomRef) return;
    ["status", "guest", "mode", "state", "p2Input"].forEach((k) => {
      try { this.roomRef.child(k).off(); } catch (_) {}
    });
    try { this.roomRef.off(); } catch (_) {}
    this.roomRef = null;
  },

  listenRoom(code) {
    const db = this.ensureDB();
    this.leaveListeners();
    const ref = db.ref(`rooms/${code}`);
    this.roomRef = ref;

    // Escuta apenas status, mode e guest (nunca o nó pai inteiro)
    ref.child("status").on("value", async (snap) => {
      const val = snap.val();
      if (val === null) {
        this.roomData = null;
        if (this.onRoomUpdate) this.onRoomUpdate(null);
        return;
      }
      if (!this.roomData) return;
      if (this.roomData.status !== val) {
        if (val === "playing") {
          try {
            const full = await ref.once("value");
            if (full.exists()) this.roomData = full.val();
          } catch (_) {}
        }
        this.roomData.status = val;
        if (this.onRoomUpdate) this.onRoomUpdate(this.roomData);
      }
    });

    ref.child("guest").on("value", (snap) => {
      if (!this.roomData) return;
      const g = snap.val();
      const hadGuest = Boolean(this.roomData.guest);
      this.roomData.guest = g;
      if (hadGuest !== Boolean(g)) {
        if (this.onRoomUpdate) this.onRoomUpdate(this.roomData);
      }
    });

    ref.child("mode").on("value", (snap) => {
      if (!this.roomData) return;
      const m = snap.val();
      if (m && this.roomData.mode !== m) {
        this.roomData.mode = m;
        if (this.onRoomUpdate) this.onRoomUpdate(this.roomData);
      }
    });

    if (this.role === "guest") {
      ref.child("state").on("value", (snap) => {
        const p2pActive = Boolean(this.p2pConn && this.p2pConn.open);
        if (!p2pActive && snap.exists() && this.onStatePacket) {
          this.onStatePacket(snap.val());
        }
      });
    } else if (this.role === "host") {
      ref.child("p2Input").on("value", (snap) => {
        const p2pActive = Boolean(this.p2pConn && this.p2pConn.open);
        if (!p2pActive && snap.exists() && this.onInputPacket) {
          this.onInputPacket(snap.val());
        }
      });
    }
  },

  async startMatch(modeOverride = null) {
    if (!this.roomCode || this.role !== "host") return;
    const db = this.ensureDB();
    const chosenMode = modeOverride || (this.roomData && this.roomData.mode) || "FIGHT";
    if (this.roomData) this.roomData.mode = chosenMode;
    await db.ref(`rooms/${this.roomCode}`).update({
      mode: chosenMode,
      status: "playing",
      state: null,
      p2Input: null,
      updatedAt: Date.now()
    });
  },

  async returnToLobby() {
    if (!this.roomCode || this.role !== "host") return;
    const db = this.ensureDB();
    await db.ref(`rooms/${this.roomCode}`).update({
      status: "waiting",
      state: null,
      p2Input: null,
      updatedAt: Date.now()
    }).catch(() => {});
  },

  async changeRoomMode(newMode) {
    if (!this.roomCode || this.role !== "host") return;
    const db = this.ensureDB();
    await db.ref(`rooms/${this.roomCode}`).update({
      mode: newMode,
      updatedAt: Date.now()
    }).catch(() => {});
  },

  sendState(stateObj) {
    if (!this.roomCode || this.role !== "host") return;
    const now = performance.now();

    if (this.p2pConn && this.p2pConn.open) {
      if (now - this._lastStateSend < 22) return;
      this._lastStateSend = now;
      try { this.p2pConn.send({ t: "s", d: stateObj }); } catch (_) {}
      return;
    }

    // Via WebSocket persistente do Firebase (cadência estável ~28 Hz para não enfileirar)
    if (now - this._lastStateSend < 35) return;
    this._lastStateSend = now;
    const db = this.ensureDB();
    if (db) db.ref(`rooms/${this.roomCode}/state`).set(stateObj);
  },

  sendGuestInput(inputObj) {
    if (!this.roomCode || this.role !== "guest") return;
    const now = performance.now();
    const payload = { ...inputObj, ts: Date.now() };

    if (this.p2pConn && this.p2pConn.open) {
      if (now - this._lastInputSend < 12) return;
      this._lastInputSend = now;
      try { this.p2pConn.send({ t: "i", d: payload }); } catch (_) {}
      return;
    }

    const sig = `${Math.round((inputObj.mx || 0) * 10)}|${Math.round((inputObj.my || 0) * 10)}|${inputObj.jump ? 1 : 0}|${inputObj.act1 ? 1 : 0}|${inputObj.act2 ? 1 : 0}`;
    const changed = sig !== this._lastInputSig;
    if (!changed && now - this._lastInputSend < 90) return;
    if (changed && now - this._lastInputSend < 12) return;
    this._lastInputSig = sig;
    this._lastInputSend = now;
    const db = this.ensureDB();
    if (db) db.ref(`rooms/${this.roomCode}/p2Input`).set(payload);
  },

  async leaveRoom() {
    this.closeP2P();
    this.leaveListeners();
    const code = this.roomCode;
    const role = this.role;
    this.roomCode = null;
    this.role = null;
    this.roomData = null;
    if (!code) return;
    const db = this.ensureDB();
    if (!db) return;
    try {
      if (role === "host") {
        await db.ref(`rooms/${code}`).remove();
      } else if (role === "guest") {
        await db.ref(`rooms/${code}`).update({ guest: null, status: "waiting" });
      }
    } catch (_) {}
  }
};
