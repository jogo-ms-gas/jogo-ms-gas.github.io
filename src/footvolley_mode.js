// Modo Arcade 3: Futevôlei 1v1 na Areia (Parque das Nações / Praia)

window.FootvolleyMode = {
  p1: null,
  p2: null,
  ball: null,
  groundY: 448,
  netX: 480,
  netH: 118,
  winScore: 7,
  touchSide: "p1",
  touches: 0,
  serveSide: "p1",
  serveWait: 0,
  pointBannerTimer: 0,
  pointBannerText: "",
  finished: false,
  animTime: 0,
  shake: 0,
  p1JumpHeld: false,
  sand: [],
  trail: [],
  comics: [],
  fans: [],
  onlineRole: null,
  remoteInput: { mx: 0, jump: false, act1: false, act2: false },
  _remoteJumpHeld: false,
  _lastRemoteTs: 0,
  _finishCb: null,
  _guestFinished: false,

  TOUCH_WORDS: ["LEVANTADA!", "CAPRICHA!", "DOMINOU!", "NA MEDIDA!"],
  ATTACK_WORDS: ["SHARK ATTACK!", "BICICLETA!", "CORTADA!", "TOMA AREIA!"],

  init(p1Key, p2Key, characters, onlineRole = null) {
    this.finished = false;
    this.animTime = 0;
    this.shake = 0;
    this.p1JumpHeld = false;
    this.pointBannerTimer = 0;
    this.pointBannerText = "";
    this.onlineRole = onlineRole;
    this.remoteInput = { mx: 0, jump: false, act1: false, act2: false };
    this._remoteJumpHeld = false;
    this._lastRemoteTs = 0;
    this._finishCb = null;
    this._guestFinished = false;
    this._finishSent = false;
    this.sand = [];
    this.trail = [];
    this.comics = [];
    this.serveSide = "p1";

    this.fans = [];
    for (let x = 70; x <= 890; x += 48) {
      this.fans.push({
        x,
        y: 350 + (x % 96 === 0 ? 8 : 0),
        color: x % 144 === 0 ? "#f59e0b" : x % 96 === 0 ? "#06d6a0" : "#38bdf8",
        phase: x * 0.11,
        cheer: 0
      });
    }

    this.p1 = this.makePlayer(p1Key, characters[p1Key]?.name || "P1", 230, 1);
    this.p2 = this.makePlayer(p2Key, characters[p2Key]?.name || "BOT", 730, -1);
    this.resetPoint("p1");
  },

  makePlayer(key, name, x, facing) {
    return {
      key,
      name,
      x,
      y: this.groundY,
      vx: 0,
      vy: 0,
      facing,
      score: 0,
      kickTimer: 0,
      kickDur: 0.28,
      kickType: "touch", // "touch" | "attack" | "bike"
      touchCd: 0,
      squashX: 1,
      squashY: 1,
      spin: 0
    };
  },

  resetPoint(server) {
    this.serveSide = server;
    this.touchSide = server;
    this.touches = 0;
    this.serveWait = server === "p1" ? 1.8 : 0.75;
    this.trail = [];

    this.p1.x = 230; this.p1.y = this.groundY; this.p1.vx = 0; this.p1.vy = 0; this.p1.facing = 1; this.p1.spin = 0;
    this.p2.x = 730; this.p2.y = this.groundY; this.p2.vx = 0; this.p2.vy = 0; this.p2.facing = -1; this.p2.spin = 0;

    const sx = server === "p1" ? 230 : 730;
    this.ball = {
      x: sx,
      y: this.groundY - 82,
      vx: 0,
      vy: 0,
      r: 20,
      rot: 0,
      fire: 0,
      waitingServe: true
    };
  },

  spawnSand(x, y, count = 8, power = 1) {
    for (let i = 0; i < count; i++) {
      this.sand.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y - 3,
        vx: (Math.random() - 0.5) * 180 * power,
        vy: (-40 - Math.random() * 110) * power,
        r: 2.5 + Math.random() * 3.5,
        life: 0.42 + Math.random() * 0.2
      });
    }
  },

  spawnComicBox(x, y, text, color, bg) {
    this.comics.push({
      x: Math.max(95, Math.min(865, x)),
      y: Math.max(90, Math.min(350, y)),
      text,
      color,
      bg,
      rot: (Math.random() - 0.5) * 0.26,
      life: 0.75,
      maxLife: 0.75
    });
  },

  jump(p) {
    if (p.y >= this.groundY - 2) {
      p.vy = -590;
      p.squashX = 0.82;
      p.squashY = 1.22;
      this.spawnSand(p.x, this.groundY, 6, 0.8);
      window.soundFX.playTone(470, 0.05, "sine", 0.05);
      return true;
    }
    return false;
  },

  registerTouch(side) {
    if (this.touchSide !== side) {
      this.touchSide = side;
      this.touches = 1;
    } else {
      this.touches += 1;
    }
    if (this.touches > 3) {
      const scorer = side === "p1" ? this.p2 : this.p1;
      const nextServer = side === "p1" ? "p2" : "p1";
      this.awardPoint(scorer, `🚫 4 TOQUES! PONTO DE ${scorer.name}!`, nextServer);
      return false;
    }
    return true;
  },

  hitBall(p, mode) {
    if (p.kickTimer > 0) return false;
    const inAir = p.y < this.groundY - 12;
    p.kickDur = 0.28;
    p.kickTimer = p.kickDur;
    p.kickType = mode === "attack" && inAir ? "bike" : mode;
    p.squashX = 1.16;
    p.squashY = 0.86;
    if (p.kickType === "bike") p.spin = 0.45;

    const side = p === this.p1 ? "p1" : "p2";
    const isOwnServe = this.ball.waitingServe && this.serveSide === side;
    const inReach =
      Math.abs(this.ball.x - p.x) < 78 &&
      this.ball.y > p.y - 132 &&
      this.ball.y < p.y + 18;

    if ((isOwnServe || inReach) && p.touchCd <= 0) {
      this.ball.waitingServe = false;
      p.touchCd = 0.22;

      if (!isOwnServe && !this.registerTouch(side)) return true;

      const dir = p === this.p1 ? 1 : -1;
      if (isOwnServe) {
        // Saque garantido por cima da rede!
        this.touches = 0;
        this.ball.vx = dir * (mode === "attack" ? 390 : 300);
        this.ball.vy = mode === "attack" ? -460 : -520;
        this.ball.fire = 0.25;
        this.spawnComicBox(this.ball.x, this.ball.y - 42, "SAQUE!", "#0f172a", "#38bdf8");
        window.soundFX.playTone(460, 0.08, "triangle", 0.09);
      } else if (mode === "touch") {
        // Levantada alta controlada ou passe suave
        const nearNet = Math.abs(p.x - this.netX) < 150;
        this.ball.vx = dir * (nearNet && this.touches >= 2 ? 255 : 115) + p.vx * 0.22;
        this.ball.vy = -540;
        this.ball.fire = 0.15;
        const word = this.TOUCH_WORDS[Math.floor(Math.random() * this.TOUCH_WORDS.length)];
        this.spawnComicBox(this.ball.x, this.ball.y - 42, word, "#0f172a", "#ffd166");
        window.soundFX.playTone(420, 0.07, "triangle", 0.08);
      } else {
        // Ataque / Shark Attack / Bicicleta
        this.ball.vx = dir * (p.kickType === "bike" ? 500 : 410);
        this.ball.vy = p.kickType === "bike" ? -240 : -430;
        this.ball.fire = 0.6;
        this.shake = p.kickType === "bike" ? 10 : 6;
        const word = this.ATTACK_WORDS[Math.floor(Math.random() * this.ATTACK_WORDS.length)];
        this.spawnComicBox(this.ball.x, this.ball.y - 46, word, "#0f172a", "#ff4d6d");
        window.soundFX.playTone(590, 0.09, "triangle", 0.1);
      }
      return true;
    }

    window.soundFX.playTone(230, 0.04, "sine", 0.03);
    return true;
  },

  awardPoint(scorer, text, nextServer) {
    scorer.score += 1;
    this.pointBannerText = text;
    this.pointBannerTimer = 1.4;
    this.shake = 10;
    this.fans.forEach((f) => (f.cheer = 1.4));
    this.spawnComicBox(480, 145, "PONTOOO!", "#0f172a", scorer === this.p1 ? "#06d6a0" : "#ff4d6d");
    window.soundFX.repair();

    const diff = Math.abs(this.p1.score - this.p2.score);
    if ((this.p1.score >= this.winScore || this.p2.score >= this.winScore) && diff >= 2) {
      this.finished = true;
      if (this.p1.score > this.p2.score) window.soundFX.victory();
      else window.soundFX.gameOver();
    } else {
      this.resetPoint(nextServer);
    }
  },

  update(dt, keys, joyVec, extraInput, onFinish) {
    this.animTime += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);

    for (let i = this.sand.length - 1; i >= 0; i--) {
      const s = this.sand[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 460 * dt;
      s.life -= dt;
      if (s.life <= 0) this.sand.splice(i, 1);
    }
    for (let i = this.comics.length - 1; i >= 0; i--) {
      const c = this.comics[i];
      c.y -= 24 * dt;
      c.life -= dt;
      if (c.life <= 0) this.comics.splice(i, 1);
    }
    this.fans.forEach((f) => {
      if (f.cheer > 0) f.cheer = Math.max(0, f.cheer - dt);
    });

    // Input local
    let mx = 0;
    let wantsJump = false;
    if (keys["a"] || keys["arrowleft"]) mx -= 1;
    if (keys["d"] || keys["arrowright"]) mx += 1;
    if (keys["w"] || keys["arrowup"]) wantsJump = true;
    if (joyVec && joyVec.active) {
      if (Math.abs(joyVec.x) > 0.15) mx = joyVec.x;
      if (joyVec.y < -0.78) wantsJump = true;
    }

    if (this.onlineRole === "guest") {
      this._finishCb = onFinish;
      const act1 = Boolean(keys[" "] || keys["j"] || keys["z"] || extraInput.act1 || extraInput.act1Buf > 0);
      const act2 = Boolean(keys["e"] || keys["k"] || keys["f"] || keys["x"] || extraInput.act2 || extraInput.act2Buf > 0);
      const jump = Boolean(wantsJump || extraInput.jump || extraInput.jumpBuf > 0);
      extraInput.jump = false; extraInput.act1 = false; extraInput.act2 = false;
      if (act1) extraInput.act1Buf = 0;
      if (act2) extraInput.act2Buf = 0;
      if (jump) extraInput.jumpBuf = 0;

      // Predição local de P2 (0ms de delay!) + toque/ataque preditivo + Dead Reckoning da bola
      this.p2.vx = mx * 320;
      if (Math.abs(mx) > 0.15) this.p2.facing = mx > 0 ? 1 : -1;
      if (jump && !this._guestJumpHeld) this.jump(this.p2);
      this._guestJumpHeld = jump;
      if ((act1 || act2) && this.p2.kickTimer <= 0) {
        const high = act2;
        const inAir = this.p2.y < this.groundY - 12;
        this.p2.kickDur = 0.28;
        this.p2.kickTimer = 0.28;
        this.p2.kickType = high && inAir ? "bike" : high ? "attack" : "touch";
        if (this.p2.kickType === "bike") this.p2.spin = 0.45;
        const inReach = Math.abs(this.ball.x - this.p2.x) < 78 && this.ball.y > this.p2.y - 132 && this.ball.y < this.p2.y + 18;
        if (inReach || (this.ball.waitingServe && this.serveSide === "p2")) {
          this.ball.waitingServe = false;
          this.ball.vx = -(high ? (inAir ? 500 : 410) : 180);
          this.ball.vy = high ? (inAir ? -240 : -430) : -540;
          window.soundFX.playTone(high ? 590 : 420, 0.08, "triangle", 0.09);
        }
      }
      this.updatePlayer(this.p2, this.netX + 28, 904, dt);

      if (typeof this.p1._tx === "number") this.p1.x += (this.p1._tx - this.p1.x) * Math.min(1, dt * 36);
      if (typeof this.p1._ty === "number") this.p1.y += (this.p1._ty - this.p1.y) * Math.min(1, dt * 36);
      if (this.ball && !this.ball.waitingServe && !this.pointBannerTimer) {
        this.ball.vy += 820 * dt;
        this.ball.x += (this.ball.vx || 0) * dt;
        this.ball.y += (this.ball.vy || 0) * dt;
        if (typeof this.ball._tx === "number") {
          this.ball.x += (this.ball._tx - this.ball.x) * Math.min(1, dt * 28);
          this.ball.y += (this.ball._ty - this.ball.y) * Math.min(1, dt * 28);
        }
      }

      if (window.NetLobby) window.NetLobby.sendGuestInput({ mx, jump, act1, act2 });
      return;
    }

    if (this.finished) {
      if (!this._finishSent) {
        this._finishSent = true;
        setTimeout(() => onFinish(this.p1.score > this.p2.score, this.p1, this.p2), 1300);
      }
      if (this.onlineRole === "host" && window.NetLobby) window.NetLobby.sendState(this.getNetState());
      return;
    }

    if (this.pointBannerTimer > 0) {
      this.pointBannerTimer -= dt;
      if (this.onlineRole === "host" && window.NetLobby) window.NetLobby.sendState(this.getNetState());
      return;
    }

    if ((wantsJump && !this.p1JumpHeld) || extraInput.jump || extraInput.jumpBuf > 0) {
      if (this.jump(this.p1)) {
        extraInput.jump = false;
        extraInput.jumpBuf = 0;
      }
    }
    this.p1JumpHeld = wantsJump;
    extraInput.jump = false;

    if (keys[" "] || keys["j"] || keys["z"] || extraInput.act1 || extraInput.act1Buf > 0) {
      if (this.hitBall(this.p1, "touch")) {
        extraInput.act1 = false;
        extraInput.act1Buf = 0;
      }
    }
    extraInput.act1 = false;

    if (keys["e"] || keys["k"] || keys["f"] || keys["x"] || extraInput.act2 || extraInput.act2Buf > 0) {
      if (this.hitBall(this.p1, "attack")) {
        extraInput.act2 = false;
        extraInput.act2Buf = 0;
      }
    }
    extraInput.act2 = false;

    this.p1.vx = mx * 320;
    if (Math.abs(mx) > 0.15) this.p1.facing = mx > 0 ? 1 : -1;

    // IA do Bot ou Input Remoto (P2)
    if (this.onlineRole === "host") {
      const r = this.remoteInput;
      if (r.jump && !this._remoteJumpHeld) this.jump(this.p2);
      this._remoteJumpHeld = Boolean(r.jump);
      if (r.act1) { this.hitBall(this.p2, "touch"); r.act1 = false; }
      if (r.act2) { this.hitBall(this.p2, "attack"); r.act2 = false; }
      this.p2.vx = (r.mx || 0) * 320;
      if (Math.abs(this.p2.vx) > 20) this.p2.facing = this.p2.vx > 0 ? 1 : -1;
    } else {
      this.updateBot(dt);
    }

    this.updatePlayer(this.p1, 56, this.netX - 28, dt);
    this.updatePlayer(this.p2, this.netX + 28, 904, dt);
    this.updateBall(dt);

    if (this.onlineRole === "host" && window.NetLobby) {
      window.NetLobby.sendState(this.getNetState());
    }
  },

  setRemoteInput(inp) {
    if (!inp) return;
    this.remoteInput.mx = inp.mx || 0;
    this.remoteInput.jump = Boolean(inp.jump);
    if (inp.ts && inp.ts !== this._lastRemoteTs) {
      this._lastRemoteTs = inp.ts;
      if (inp.act1) this.remoteInput.act1 = true;
      if (inp.act2) this.remoteInput.act2 = true;
    }
  },

  getNetState() {
    const packP = (p) => ({
      x: Math.round(p.x), y: Math.round(p.y), vx: Math.round(p.vx), f: p.facing,
      sc: p.score, kt: Number(p.kickTimer.toFixed(2)), kty: p.kickType,
      sx: Number(p.squashX.toFixed(2)), sy: Number(p.squashY.toFixed(2)), sp: Number(p.spin.toFixed(2))
    });
    return {
      p1: packP(this.p1),
      p2: packP(this.p2),
      b: {
        x: Math.round(this.ball.x), y: Math.round(this.ball.y),
        vx: Math.round(this.ball.vx), vy: Math.round(this.ball.vy),
        rot: Number(this.ball.rot.toFixed(2)), fi: Number(this.ball.fire.toFixed(2)), ws: this.ball.waitingServe ? 1 : 0
      },
      ts: this.touchSide, tc: this.touches, ss: this.serveSide,
      pb: this.pointBannerTimer > 0 ? this.pointBannerText : "",
      fin: this.finished ? 1 : 0
    };
  },

  applyNetState(s) {
    if (!s || !this.p1 || !this.p2 || !this.ball) return;
    const ap = (p, d, isLocalGuest) => {
      if (!d) return;
      if (!isLocalGuest && typeof p._tx !== "number") { p.x = d.x; p.y = d.y; }
      p._tx = d.x; p._ty = d.y; p.score = d.sc;
      if (isLocalGuest) {
        const dx = d.x - p.x;
        if (Math.abs(dx) > 120) p.x += dx * 0.38;
        else if (Math.abs(dx) > 35) p.x += dx * 0.08;
        if (p.y >= this.groundY - 2 && d.y >= this.groundY - 2) {
          p.y = d.y;
        }
      } else {
        p.vx = d.vx || 0; p.facing = d.f;
        p.kickTimer = d.kt || 0; p.kickType = d.kty || "touch";
        p.squashX = d.sx || 1; p.squashY = d.sy || 1; p.spin = d.sp || 0;
      }
    };
    ap(this.p1, s.p1, false);
    ap(this.p2, s.p2, true);
    if (s.b) {
      if (typeof this.ball._tx !== "number" || Math.hypot(s.b.x - this.ball.x, s.b.y - this.ball.y) > 160) {
        this.ball.x = s.b.x; this.ball.y = s.b.y;
      }
      this.ball._tx = s.b.x; this.ball._ty = s.b.y;
      this.ball.vx = s.b.vx || 0; this.ball.vy = s.b.vy || 0;
      this.ball.rot = s.b.rot || 0;
      this.ball.waitingServe = Boolean(s.b.ws);
      if (s.b.fi > 0.1) this.trail.push({ x: this.ball.x, y: this.ball.y, r: this.ball.r * 0.85, life: 0.2 });
    }
    this.touchSide = s.ts || "p1";
    this.touches = s.tc || 0;
    this.serveSide = s.ss || "p1";
    this.pointBannerText = s.pb || "";
    this.pointBannerTimer = s.pb ? 0.5 : 0;
    if (s.fin && !this._guestFinished) {
      this._guestFinished = true;
      this.finished = true;
      if (this.p2.score > this.p1.score) window.soundFX.victory();
      else window.soundFX.gameOver();
      if (this._finishCb) {
        setTimeout(() => this._finishCb(this.p1.score > this.p2.score, this.p1, this.p2), 1300);
      }
    }
  },

  updateBot(dt) {
    const b = this.p2;
    const ball = this.ball;
    if (ball.waitingServe && this.serveSide === "p2") {
      this.serveWait -= dt;
      if (this.serveWait <= 0) {
        this.hitBall(b, Math.random() < 0.5 ? "touch" : "attack");
      }
      b.vx = 0;
      return;
    }

    const targetX = ball.x > this.netX - 10 ? Math.max(this.netX + 34, Math.min(895, ball.x + 12)) : 695;
    const dx = targetX - b.x;
    b.vx = Math.abs(dx) > 10 ? Math.sign(dx) * 265 : 0;
    b.facing = -1;

    if (ball.x > this.netX && ball.y < this.groundY - 85 && Math.abs(ball.x - b.x) < 70 && ball.vy > -120) {
      this.jump(b);
    }
    const inBotReach =
      Math.abs(ball.x - b.x) < 74 &&
      ball.y > b.y - 125 &&
      ball.y < b.y + 15;
    if (ball.x > this.netX - 10 && inBotReach && b.touchCd <= 0 && !ball.waitingServe) {
      const doAttack = this.touches >= 2 || (b.y < this.groundY - 15 && Math.random() < 0.7);
      this.hitBall(b, doAttack ? "attack" : "touch");
    }
  },

  updatePlayer(p, minX, maxX, dt) {
    if (p.kickTimer > 0) p.kickTimer -= dt;
    if (p.touchCd > 0) p.touchCd -= dt;
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 12);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 12);
    if (p.spin > 0) p.spin = Math.max(0, p.spin - dt * 1.8);

    const airBefore = p.y < this.groundY - 2;
    p.vy += 1500 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y >= this.groundY) {
      p.y = this.groundY;
      p.vy = 0;
      if (airBefore) {
        p.squashX = 1.24;
        p.squashY = 0.78;
        this.spawnSand(p.x, this.groundY, 7, 0.9);
      }
    }
    p.x = Math.max(minX, Math.min(maxX, p.x));
  },

  updateBall(dt) {
    const b = this.ball;
    if (b.waitingServe) {
      b.y = (this.groundY - 82) + Math.sin(this.animTime * 4) * 6;
      if (this.serveSide === "p1") {
        this.serveWait -= dt;
        if (this.serveWait <= 0) b.waitingServe = false;
      }
      return;
    }

    if (b.fire > 0) {
      b.fire -= dt;
      this.trail.push({ x: b.x, y: b.y, r: b.r * 0.85, life: 0.22 });
    }
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }

    const prevX = b.x;
    b.vy += 820 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += (b.vx * dt) / b.r;

    // Zera toques ao cruzar a rede
    if ((prevX < this.netX && b.x >= this.netX) || (prevX > this.netX && b.x <= this.netX)) {
      this.touches = 0;
      this.touchSide = b.x < this.netX ? "p1" : "p2";
    }

    // Paredes laterais (mantém jogo fluido) e teto
    if (b.x - b.r < 18) { b.x = 18 + b.r; b.vx = Math.abs(b.vx) * 0.78; }
    if (b.x + b.r > 942) { b.x = 942 - b.r; b.vx = -Math.abs(b.vx) * 0.78; }
    if (b.y - b.r < 18) { b.y = 18 + b.r; b.vy = Math.abs(b.vy) * 0.7; }

    // Colisão com a rede central e fita superior
    const netTopY = this.groundY - this.netH;
    const dxNet = b.x - this.netX;
    const dyTop = b.y - netTopY;
    const distTop = Math.hypot(dxNet, dyTop);
    if (distTop < b.r + 7 && distTop > 0.01) {
      const nx = dxNet / distTop;
      const ny = dyTop / distTop;
      b.x = this.netX + nx * (b.r + 8);
      b.y = netTopY + ny * (b.r + 8);
      b.vx = nx * Math.max(160, Math.abs(b.vx) * 0.7);
      b.vy = -Math.max(180, Math.abs(b.vy) * 0.75);
      this.spawnComicBox(this.netX, netTopY - 26, "NA REDE!", "#0f172a", "#e2e8f0");
      window.soundFX.playTone(300, 0.08, "square", 0.06);
    } else if (b.y > netTopY && Math.abs(dxNet) < b.r + 5) {
      const sideSign = prevX < this.netX ? -1 : 1;
      b.x = this.netX + sideSign * (b.r + 6);
      b.vx = sideSign * Math.max(110, Math.abs(b.vx) * 0.6);
      window.soundFX.playTone(260, 0.06, "triangle", 0.05);
    }

    // Cabeceio / corpo dos jogadores
    [this.p1, this.p2].forEach((p) => {
      if (p.touchCd > 0) return;
      const circles = [
        { cx: p.x, cy: p.y - 64, r: 34, isHead: true },
        { cx: p.x, cy: p.y - 26, r: 22, isHead: false }
      ];
      for (const c of circles) {
        const dx = b.x - c.cx;
        const dy = b.y - c.cy;
        const dist = Math.hypot(dx, dy);
        if (dist < c.r + b.r && dist > 0.01) {
          const side = p === this.p1 ? "p1" : "p2";
          p.touchCd = 0.22;
          if (!this.registerTouch(side)) return;

          const nx = dx / dist;
          const ny = dy / dist;
          b.x = c.cx + nx * (c.r + b.r + 1.5);
          b.y = c.cy + ny * (c.r + b.r + 1.5);
          const dir = p === this.p1 ? 1 : -1;
          b.vx = c.isHead ? dir * 240 + p.vx * 0.5 : nx * 220 + p.vx * 0.5;
          b.vy = Math.min(-340, ny * 420 + p.vy * 0.35);
          p.squashX = 1.14;
          p.squashY = 0.88;
          window.soundFX.playTone(500, 0.05, "sine", 0.06);
          break;
        }
      }
    });

    // Caiu na areia -> Ponto!
    if (b.y + b.r >= this.groundY) {
      b.y = this.groundY - b.r;
      this.spawnSand(b.x, this.groundY, 14, 1.3);
      if (b.x < this.netX) {
        this.awardPoint(this.p2, `🏖 CAIU NA AREIA! PONTO DE ${this.p2.name}!`, "p2");
      } else {
        this.awardPoint(this.p1, `🏖 CAIU NA AREIA! PONTO DE ${this.p1.name}!`, "p1");
      }
    }
  },

  draw(ctx, characters) {
    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // Céu de pôr-do-sol na praia / Parque das Nações
    const sky = ctx.createLinearGradient(0, 0, 0, this.groundY);
    sky.addColorStop(0, "#0284c7");
    sky.addColorStop(0.55, "#38bdf8");
    sky.addColorStop(0.85, "#fdba74");
    sky.addColorStop(1, "#fb923c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, this.groundY);

    // Sol dourado
    ctx.fillStyle = "rgba(254, 240, 138, 0.9)";
    ctx.beginPath();
    ctx.arc(480, 135, 44, 0, Math.PI * 2);
    ctx.fill();

    // Água / Lago ao fundo
    ctx.fillStyle = "#0369a1";
    ctx.fillRect(0, 340, 960, 42);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(0, 344, 960, 4);

    // Coqueiros nas pontas
    [70, 890].forEach((px, idx) => {
      const lean = idx === 0 ? 18 : -18;
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(px, 382);
      ctx.quadraticCurveTo(px + lean * 0.5, 290, px + lean, 210);
      ctx.stroke();

      ctx.fillStyle = "#15803d";
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI + (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.ellipse(px + lean + Math.cos(ang) * 28, 210 + Math.sin(ang) * 14, 30, 8, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Torcida na beira da areia
    for (const f of this.fans) {
      const hop = Math.abs(Math.sin(this.animTime * (f.cheer > 0 ? 16 : 4) + f.phase)) * (f.cheer > 0 ? 12 : 3);
      ctx.fillStyle = f.color;
      ctx.fillRect(f.x - 7, f.y - hop, 14, 18);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(f.x, f.y - 5 - hop, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Quadra de Areia Dourada
    const sandGrad = ctx.createLinearGradient(0, this.groundY, 0, 540);
    sandGrad.addColorStop(0, "#fcd34d");
    sandGrad.addColorStop(1, "#d97706");
    ctx.fillStyle = sandGrad;
    ctx.fillRect(0, this.groundY, 960, 540 - this.groundY);

    // Linhas da quadra
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(24, this.groundY, 912, 5);
    ctx.fillRect(24, this.groundY, 6, 60);
    ctx.fillRect(930, this.groundY, 6, 60);

    // Rede central de futevôlei
    const netTopY = this.groundY - this.netH;
    ctx.fillStyle = "#334155";
    ctx.fillRect(this.netX - 4, netTopY - 4, 8, this.netH + 8);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.5;
    for (let ny = netTopY + 10; ny < this.groundY; ny += 14) {
      ctx.beginPath(); ctx.moveTo(this.netX - 3, ny); ctx.lineTo(this.netX + 3, ny); ctx.stroke();
    }
    // Fita superior amarela/branca
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(this.netX - 6, netTopY - 5, 12, 10);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.netX - 6, netTopY - 5, 12, 10);

    // Partículas de areia
    for (const s of this.sand) {
      ctx.fillStyle = `rgba(245, 158, 11, ${Math.min(1, s.life * 2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Jogadores
    this.drawPlayer(ctx, this.p1, characters, "#06d6a0");
    this.drawPlayer(ctx, this.p2, characters, "#ff4d6d");

    // Rastro da bola no ataque
    for (const t of this.trail) {
      ctx.fillStyle = `rgba(255, 77, 109, ${Math.min(0.6, t.life * 2.5)})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * (t.life / 0.22), 0, Math.PI * 2);
      ctx.fill();
    }

    // Sombra da bola
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(this.ball.x, this.groundY + 5, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bola de Futevôlei (estrelada branca/amarela/azul)
    ctx.save();
    ctx.translate(this.ball.x, this.ball.y);
    ctx.rotate(this.ball.rot);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, this.ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    for (let a = 0; a < 4; a++) {
      const ang = (a * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 13, Math.sin(ang) * 13, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Caixas HQ
    for (const c of this.comics) {
      this.drawComicBurst(ctx, c);
    }

    // Placar + Contador de Toques no topo
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(230, 12, 500, 56);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(230, 12, 500, 56);

    ctx.fillStyle = "#06d6a0";
    ctx.font = "bold 15px Courier New";
    ctx.textAlign = "left";
    ctx.fillText(`${this.p1.name}  ${this.p1.score}`, 248, 38);

    ctx.fillStyle = "#ff4d6d";
    ctx.textAlign = "right";
    ctx.fillText(`${this.p2.score}  ${this.p2.name}`, 712, 38);

    ctx.fillStyle = "#ffd166";
    ctx.textAlign = "center";
    ctx.font = "bold 13px Courier New";
    ctx.fillText(`ATÉ ${this.winScore} PTS`, 480, 34);

    const sideLabel = this.touchSide === "p1" ? this.p1.name : this.p2.name;
    ctx.fillStyle = this.touches >= 3 ? "#ff4d6d" : "#38bdf8";
    ctx.font = "bold 12px Courier New";
    ctx.fillText(`TOQUES (${sideLabel}): ${this.touches}/3`, 480, 56);

    if (this.ball.waitingServe && this.serveSide === "p1") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
      ctx.fillRect(305, 84, 350, 30);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 13px Courier New";
      ctx.fillText("SEU SAQUE! APERTE TOQUE OU ATAQUE!", 480, 104);
    }

    if (this.pointBannerTimer > 0) {
      ctx.fillStyle = "rgba(0,0,0,0.72)";
      ctx.fillRect(190, 195, 580, 74);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3.5;
      ctx.strokeRect(190, 195, 580, 74);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 22px Courier New";
      ctx.fillText(this.pointBannerText, 480, 240);
    }

    ctx.restore();
  },

  drawComicBurst(ctx, c) {
    const t = c.life / c.maxLife;
    const scale = t > 0.8 ? 1.25 : 0.95 + t * 0.15;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.scale(scale, scale);
    ctx.globalAlpha = Math.min(1, t * 2);

    ctx.fillStyle = c.bg;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    const spikes = 12;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes;
      const rx = i % 2 === 0 ? 74 : 52;
      const ry = i % 2 === 0 ? 32 : 21;
      const px = Math.cos(ang) * rx;
      const py = Math.sin(ang) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.color;
    ctx.font = "bold 14px Courier New";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.text, 0, 1);
    ctx.restore();
  },

  drawPlayer(ctx, p, characters, ringColor) {
    const ch = characters[p.key];
    const heightRatio = Math.max(0.45, 1 - (this.groundY - p.y) / 260);
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(p.x, this.groundY + 5, 28 * heightRatio, 7 * heightRatio, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, this.groundY + 5, 30 * heightRatio, 8 * heightRatio, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.facing * p.squashX, p.squashY);
    if (p.spin > 0) ctx.rotate(-p.spin * 1.3);

    const runSwing = Math.abs(p.vx) > 20 && p.kickTimer <= 0 ? Math.sin(this.animTime * 18) * 0.36 : 0;

    // Perna traseira descalça na areia
    ctx.save();
    ctx.translate(-3, -18);
    ctx.rotate(-runSwing);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-4, 0, 8, 12);
    ctx.fillStyle = "#e0ac87";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-3, 10, 13, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Perna do toque/cortada
    ctx.save();
    ctx.translate(3, -18);
    if (p.kickTimer > 0) {
      const prog = 1 - p.kickTimer / p.kickDur;
      const swing = Math.sin(Math.min(1, prog * 1.3) * Math.PI);
      ctx.rotate(-swing * (p.kickType === "touch" ? 1.25 : 1.75));
      ctx.strokeStyle = p.kickType === "touch" ? "rgba(255, 209, 102, 0.85)" : "rgba(255, 77, 109, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(8, 6, 22, -0.35, 0.45);
      ctx.stroke();
    } else {
      ctx.rotate(runSwing);
    }
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(-4, 0, 8, 12);
    ctx.fillStyle = "#e0ac87";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-3, 10, 15, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (ch && ch.loaded) {
      const iw = ch.img.naturalWidth;
      const ih = ch.img.naturalHeight;
      ctx.drawImage(ch.img, 0, ih * 0.52, iw, ih * 0.25, -20, -44, 40, 28);
      const headSrcH = ih * 0.56;
      const headH = 64;
      const headW = Math.max(58, Math.min(76, Math.round(headH * (iw / headSrcH))));
      ctx.drawImage(ch.img, 0, 0, iw, headSrcH, -headW / 2, -100, headW, headH);
    } else {
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(-16, -44, 32, 26);
      ctx.fillStyle = "#ffcdb2";
      ctx.beginPath();
      ctx.arc(0, -68, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
};
