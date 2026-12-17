// Modo Arcade 2: Futebol Cabeçudo (Head Soccer 1v1 contra Bot - Estádio MS Gás)

window.SoccerMode = {
  p1: null,
  p2: null,
  ball: null,
  groundY: 444,
  goalW: 76,
  goalH: 158,
  timeLeft: 60,
  goalBannerTimer: 0,
  goalBannerText: "",
  finished: false,
  animTime: 0,
  shake: 0,
  p1JumpHeld: false,
  trail: [],
  sparks: [],
  comics: [],
  fans: [],
  onlineRole: null,
  remoteInput: { mx: 0, jump: false, act1: false, act2: false },
  _remoteJumpHeld: false,
  _lastRemoteTs: 0,
  _finishCb: null,
  _guestFinished: false,

  LOW_KICK_WORDS: ["BICUDA!", "FOGUETE!", "TAPA!", "CHUTE!"],
  HIGH_KICK_WORDS: ["CHUTÃO!", "NA GAVETA!", "ISOLA!", "VOA BOLA!"],

  init(p1Key, p2Key, characters, onlineRole = null) {
    this.timeLeft = 60;
    this.goalBannerTimer = 0;
    this.goalBannerText = "";
    this.finished = false;
    this.animTime = 0;
    this.shake = 0;
    this.p1JumpHeld = false;
    this.trail = [];
    this.sparks = [];
    this.comics = [];
    this.onlineRole = onlineRole;
    this.remoteInput = { mx: 0, jump: false, act1: false, act2: false };
    this._remoteJumpHeld = false;
    this._lastRemoteTs = 0;
    this._finishCb = null;
    this._guestFinished = false;

    this.fans = [];
    for (let x = 90; x <= 870; x += 36) {
      this.fans.push({
        x,
        y: 318 + (x % 72 === 0 ? 12 : 0),
        color: x % 108 === 0 ? "#06d6a0" : x % 72 === 0 ? "#ffd166" : "#38bdf8",
        phase: x * 0.13,
        cheer: 0
      });
    }

    this.p1 = {
      key: p1Key,
      name: characters[p1Key]?.name || "P1",
      x: 240,
      y: this.groundY,
      vx: 0,
      vy: 0,
      facing: 1,
      score: 0,
      kickTimer: 0,
      kickDur: 0.28,
      kickHigh: false,
      squashX: 1,
      squashY: 1
    };
    this.p2 = {
      key: p2Key,
      name: characters[p2Key]?.name || "BOT",
      x: 720,
      y: this.groundY,
      vx: 0,
      vy: 0,
      facing: -1,
      score: 0,
      kickTimer: 0,
      kickDur: 0.28,
      kickHigh: false,
      squashX: 1,
      squashY: 1
    };
    this.resetBall();
  },

  resetBall() {
    this.p1.x = 240; this.p1.y = this.groundY; this.p1.vx = 0; this.p1.vy = 0; this.p1.facing = 1;
    this.p2.x = 720; this.p2.y = this.groundY; this.p2.vx = 0; this.p2.vy = 0; this.p2.facing = -1;
    this.trail = [];
    this.ball = {
      x: 480,
      y: 210,
      vx: (Math.random() < 0.5 ? -1 : 1) * 110,
      vy: -40,
      r: 21,
      rot: 0,
      fire: 0
    };
  },

  spawnComicBox(x, y, text, color, bg) {
    this.comics.push({
      x: Math.max(95, Math.min(865, x)),
      y: Math.max(95, Math.min(365, y)),
      text,
      color,
      bg,
      rot: (Math.random() - 0.5) * 0.28,
      life: 0.72,
      maxLife: 0.72
    });
  },

  spawnSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      this.sparks.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 320,
        vy: (Math.random() - 0.5) * 280 - 50,
        size: 3 + Math.random() * 4,
        life: 0.35,
        color
      });
    }
  },

  jump(p) {
    if (p.y >= this.groundY - 2) {
      p.vy = -610;
      p.squashX = 0.82;
      p.squashY = 1.22;
      window.soundFX.playTone(460, 0.05, "sine", 0.05);
      return true;
    }
    return false;
  },

  kick(p, high = false) {
    if (p.kickTimer > 0) return false;
    p.kickDur = 0.28;
    p.kickTimer = p.kickDur;
    p.kickHigh = high;
    p.squashX = 1.18;
    p.squashY = 0.86;

    const footX = p.x + p.facing * 26;
    const footY = p.y - 22;
    const dist = Math.hypot(this.ball.x - footX, this.ball.y - footY);
    if (dist < 72) {
      const dir = p === this.p1 ? 1 : -1;
      this.ball.vx = dir * (high ? 520 : 620) + p.vx * 0.35;
      this.ball.vy = high ? -620 : -320;
      this.ball.fire = high ? 0.65 : 0.28;
      this.shake = high ? 9 : 5;

      const words = high ? this.HIGH_KICK_WORDS : this.LOW_KICK_WORDS;
      const word = words[Math.floor(Math.random() * words.length)];
      this.spawnComicBox(
        this.ball.x,
        this.ball.y - 45,
        word,
        "#0f172a",
        high ? "#ff4d6d" : "#ffd166"
      );
      this.spawnSparks(this.ball.x, this.ball.y, high ? "#ff4d6d" : "#ffd166", 12);
      window.soundFX.playTone(high ? 580 : 380, 0.09, "triangle", 0.1);
    } else {
      window.soundFX.playTone(220, 0.04, "sine", 0.04);
    }
    return true;
  },

  update(dt, keys, joyVec, extraInput, onFinish) {
    this.animTime += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 420 * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.comics.length - 1; i >= 0; i--) {
      const c = this.comics[i];
      c.y -= 26 * dt;
      c.life -= dt;
      if (c.life <= 0) this.comics.splice(i, 1);
    }
    this.fans.forEach((f) => {
      if (f.cheer > 0) f.cheer = Math.max(0, f.cheer - dt);
    });

    // Controles locais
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

      // Predição local de P2 (0ms de delay!) + Dead Reckoning da bola
      this.p2.vx = mx * 320;
      if (Math.abs(mx) > 0.15) this.p2.facing = mx > 0 ? 1 : -1;
      if (jump && !this._guestJumpHeld) this.jump(this.p2);
      this._guestJumpHeld = jump;
      if (act1 && this.p2.kickTimer <= 0) { this.p2.kickDur = 0.28; this.p2.kickTimer = 0.28; this.p2.kickHigh = false; }
      if (act2 && this.p2.kickTimer <= 0) { this.p2.kickDur = 0.28; this.p2.kickTimer = 0.28; this.p2.kickHigh = true; }
      this.updatePlayer(this.p2, dt);

      if (typeof this.p1._tx === "number") this.p1.x += (this.p1._tx - this.p1.x) * Math.min(1, dt * 36);
      if (typeof this.p1._ty === "number") this.p1.y += (this.p1._ty - this.p1.y) * Math.min(1, dt * 36);
      if (this.ball && !this.goalBannerTimer) {
        this.ball.vy += 1080 * dt;
        this.ball.x += (this.ball.vx || 0) * dt;
        this.ball.y += (this.ball.vy || 0) * dt;
        if (this.ball.y + this.ball.r >= this.groundY) {
          this.ball.y = this.groundY - this.ball.r;
          this.ball.vy = -Math.abs(this.ball.vy) * 0.78;
        }
        if (typeof this.ball._tx === "number") {
          this.ball.x += (this.ball._tx - this.ball.x) * Math.min(1, dt * 28);
          this.ball.y += (this.ball._ty - this.ball.y) * Math.min(1, dt * 28);
        }
      }

      if (window.NetLobby) window.NetLobby.sendGuestInput({ mx, jump, act1, act2 });
      return;
    }

    if (this.finished) {
      if (this.onlineRole === "host" && window.NetLobby) window.NetLobby.sendState(this.getNetState());
      return;
    }

    if (this.goalBannerTimer > 0) {
      this.goalBannerTimer -= dt;
      if (this.onlineRole === "host" && window.NetLobby) window.NetLobby.sendState(this.getNetState());
      return;
    }

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.finished = true;
      if (this.p1.score >= this.p2.score) window.soundFX.victory();
      else window.soundFX.gameOver();
      setTimeout(() => onFinish(this.p1.score > this.p2.score, this.p1.score === this.p2.score, this.p1, this.p2), 1100);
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
      if (this.kick(this.p1, false)) {
        extraInput.act1 = false;
        extraInput.act1Buf = 0;
      }
    }
    extraInput.act1 = false;

    if (keys["e"] || keys["k"] || keys["f"] || keys["x"] || extraInput.act2 || extraInput.act2Buf > 0) {
      if (this.kick(this.p1, true)) {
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
      if (r.act1) { this.kick(this.p2, false); r.act1 = false; }
      if (r.act2) { this.kick(this.p2, true); r.act2 = false; }
      this.p2.vx = (r.mx || 0) * 320;
      if (Math.abs(this.p2.vx) > 20) this.p2.facing = this.p2.vx > 0 ? 1 : -1;
    } else {
      this.updateBot();
    }

    this.updatePlayer(this.p1, dt);
    this.updatePlayer(this.p2, dt);
    this.resolvePlayerCollision();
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
      sc: p.score, kt: Number(p.kickTimer.toFixed(2)), kh: p.kickHigh ? 1 : 0,
      sx: Number(p.squashX.toFixed(2)), sy: Number(p.squashY.toFixed(2))
    });
    return {
      p1: packP(this.p1),
      p2: packP(this.p2),
      b: {
        x: Math.round(this.ball.x), y: Math.round(this.ball.y),
        vx: Math.round(this.ball.vx), vy: Math.round(this.ball.vy),
        rot: Number(this.ball.rot.toFixed(2)), fi: Number(this.ball.fire.toFixed(2))
      },
      tl: Math.ceil(this.timeLeft),
      gb: this.goalBannerTimer > 0 ? this.goalBannerText : "",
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
        p.kickTimer = d.kt || 0; p.kickHigh = Boolean(d.kh);
        p.squashX = d.sx || 1; p.squashY = d.sy || 1;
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
      if (s.b.fi > 0.1) this.trail.push({ x: this.ball.x, y: this.ball.y, r: this.ball.r * 0.85, life: 0.2 });
    }
    if (typeof s.tl === "number") this.timeLeft = s.tl;
    this.goalBannerText = s.gb || "";
    this.goalBannerTimer = s.gb ? 0.5 : 0;
    if (s.fin && !this._guestFinished) {
      this._guestFinished = true;
      this.finished = true;
      if (this.p2.score >= this.p1.score) window.soundFX.victory();
      else window.soundFX.gameOver();
      if (this._finishCb) {
        setTimeout(() => this._finishCb(this.p1.score > this.p2.score, this.p1.score === this.p2.score, this.p1, this.p2), 1100);
      }
    }
  },

  updateBot() {
    const b = this.p2;
    const goalProtectX = 835;
    const desiredX = this.ball.x > 360 ? Math.min(860, this.ball.x + 34) : Math.min(goalProtectX, this.ball.x + 170);
    const dx = desiredX - b.x;
    b.vx = Math.abs(dx) > 10 ? Math.sign(dx) * 255 : 0;
    b.facing = this.ball.x < b.x + 20 ? -1 : 1;

    if (this.ball.y < this.groundY - 75 && Math.abs(this.ball.x - b.x) < 75) {
      this.jump(b);
    }
    const footDist = Math.hypot(this.ball.x - (b.x + b.facing * 24), this.ball.y - (b.y - 24));
    if (footDist < 66 && Math.random() < 0.24) {
      this.kick(b, Math.random() < 0.42);
    }
  },

  updatePlayer(p, dt) {
    if (p.kickTimer > 0) p.kickTimer -= dt;
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 12);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 12);

    const airBefore = p.y < this.groundY - 2;
    p.vy += 1520 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y >= this.groundY) {
      p.y = this.groundY;
      p.vy = 0;
      if (airBefore) {
        p.squashX = 1.22;
        p.squashY = 0.8;
      }
    }
    p.x = Math.max(this.goalW + 26, Math.min(960 - this.goalW - 26, p.x));
  },

  resolvePlayerCollision() {
    const minDist = 48;
    const dx = this.p2.x - this.p1.x;
    if (Math.abs(dx) < minDist && Math.abs(this.p1.y - this.p2.y) < 78) {
      const push = (minDist - Math.abs(dx)) * 0.5;
      const dir = dx >= 0 ? 1 : -1;
      this.p1.x = Math.max(this.goalW + 26, this.p1.x - dir * push);
      this.p2.x = Math.min(960 - this.goalW - 26, this.p2.x + dir * push);
    }
  },

  updateBall(dt) {
    const b = this.ball;
    if (b.fire > 0) {
      b.fire -= dt;
      this.trail.push({ x: b.x, y: b.y, r: b.r * 0.85, life: 0.22 });
    }
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }

    b.vy += 1080 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += (b.vx * dt) / b.r;

    // Chão
    if (b.y + b.r >= this.groundY) {
      b.y = this.groundY - b.r;
      b.vy = -b.vy * 0.78;
      if (Math.abs(b.vy) < 40) b.vy = 0;
      b.vx *= 0.965;
    }
    // Teto
    if (b.y - b.r <= 24) {
      b.y = 24 + b.r;
      b.vy = Math.abs(b.vy) * 0.72;
    }

    // Colisão completa com Cabeça Gigante + Tronco
    [this.p1, this.p2].forEach((p) => {
      const circles = [
        { cx: p.x, cy: p.y - 62, r: 34 }, // Cabeçona
        { cx: p.x, cy: p.y - 24, r: 22 }  // Tronco / pés
      ];
      for (const c of circles) {
        const dx = b.x - c.cx;
        const dy = b.y - c.cy;
        const dist = Math.hypot(dx, dy);
        if (dist < c.r + b.r && dist > 0.01) {
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = c.cx + nx * (c.r + b.r + 1.5);
          b.y = c.cy + ny * (c.r + b.r + 1.5);
          b.vx = nx * 380 + p.vx * 0.72;
          b.vy = Math.min(-180, ny * 410 + p.vy * 0.45);
          p.squashX = 1.12;
          p.squashY = 0.9;
          window.soundFX.playTone(500, 0.05, "sine", 0.06);
        }
      }
    });

    // Travessão físico (quinas das duas traves)
    const crossbarY = this.groundY - this.goalH;
    [this.goalW, 960 - this.goalW].forEach((postX) => {
      const dx = b.x - postX;
      const dy = b.y - crossbarY;
      const dist = Math.hypot(dx, dy);
      if (dist < b.r + 8 && dist > 0.01) {
        const nx = dx / dist;
        const ny = dy / dist;
        b.x = postX + nx * (b.r + 9);
        b.y = crossbarY + ny * (b.r + 9);
        b.vx = nx * Math.max(260, Math.abs(b.vx) * 0.85);
        b.vy = ny * Math.max(260, Math.abs(b.vy) * 0.85);
        this.shake = 7;
        this.spawnComicBox(postX, crossbarY - 28, "CLANG!!", "#0f172a", "#e2e8f0");
        this.spawnSparks(postX, crossbarY, "#fff", 8);
        window.soundFX.playTone(740, 0.12, "square", 0.08);
      }
    });

    // Gol Esquerdo (Ponto do Bot)
    if (b.x - b.r < this.goalW) {
      if (b.y > crossbarY + 6) {
        this.p2.score += 1;
        this.triggerGoal(`⚽ GOL DE ${this.p2.name}!`, "#ff4d6d");
        return;
      }
      b.x = this.goalW + b.r;
      b.vx = Math.abs(b.vx) * 0.82;
    }

    // Gol Direito (Ponto do Jogador)
    if (b.x + b.r > 960 - this.goalW) {
      if (b.y > crossbarY + 6) {
        this.p1.score += 1;
        this.triggerGoal(`⚽ GOOOLAAÇO DE ${this.p1.name}!`, "#06d6a0");
        return;
      }
      b.x = 960 - this.goalW - b.r;
      b.vx = -Math.abs(b.vx) * 0.82;
    }
  },

  triggerGoal(text, bg) {
    this.goalBannerText = text;
    this.goalBannerTimer = 1.45;
    this.shake = 12;
    this.fans.forEach((f) => (f.cheer = 1.5));
    this.spawnComicBox(480, 145, "GOOOOL!", "#0f172a", bg);
    window.soundFX.repair();
    this.resetBall();
  },

  draw(ctx, characters) {
    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // Céu noturno de estádio
    const sky = ctx.createLinearGradient(0, 0, 0, this.groundY);
    sky.addColorStop(0, "#050b16");
    sky.addColorStop(0.6, "#0f1d36");
    sky.addColorStop(1, "#1a2f4f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, this.groundY);

    // Estrelas
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    for (let i = 0; i < 26; i++) {
      ctx.fillRect((i * 157) % 950, (i * 73) % 150, 2, 2);
    }

    // Torres de Refletores + Feixes de luz
    [130, 830].forEach((rx) => {
      ctx.fillStyle = "#334155";
      ctx.fillRect(rx - 6, 40, 12, 260);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(rx - 28, 28, 56, 18);
      ctx.fillStyle = "#fef08a";
      for (let lx = -20; lx <= 20; lx += 13) {
        ctx.beginPath();
        ctx.arc(rx + lx, 37, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(254, 240, 138, 0.055)";
      ctx.beginPath();
      ctx.moveTo(rx - 22, 46);
      ctx.lineTo(rx - 220, this.groundY);
      ctx.lineTo(rx + 220, this.groundY);
      ctx.lineTo(rx + 22, 46);
      ctx.closePath();
      ctx.fill();
    });

    // Arquibancada e Torcida animada
    ctx.fillStyle = "#162033";
    ctx.fillRect(60, 290, 840, 114);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(60, 315, 840, 20);
    ctx.fillRect(60, 345, 840, 20);
    for (const f of this.fans) {
      const hop = Math.abs(Math.sin(this.animTime * (f.cheer > 0 ? 16 : 4.5) + f.phase)) * (f.cheer > 0 ? 12 : 3);
      ctx.fillStyle = f.color;
      ctx.fillRect(f.x - 7, f.y - hop, 14, 18);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(f.x, f.y - 5 - hop, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Placas de publicidade MS Gás
    const boards = [
      { x: 80, w: 190, text: "MS GÁS", bg: "#0284c7" },
      { x: 280, w: 190, text: "CAMPO GRANDE", bg: "#15803d" },
      { x: 480, w: 190, text: "GÁS NATURAL", bg: "#ca8a04" },
      { x: 680, w: 190, text: "ARENA CABEÇUDA", bg: "#be123c" }
    ];
    for (const bd of boards) {
      ctx.fillStyle = bd.bg;
      ctx.fillRect(bd.x, 404, bd.w, 40);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.strokeRect(bd.x, 404, bd.w, 40);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(bd.text, bd.x + bd.w / 2, 429);
    }

    // Gramado listrado
    for (let x = 0; x < 960; x += 64) {
      ctx.fillStyle = (x / 64) % 2 === 0 ? "#16a34a" : "#15803d";
      ctx.fillRect(x, this.groundY, 64, 540 - this.groundY);
    }
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, this.groundY, 960, 4);
    ctx.fillRect(478, this.groundY, 4, 540 - this.groundY);
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(480, this.groundY + 42, 56, 16, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Traves com rede quadriculada
    this.drawGoal(ctx, 0, this.groundY - this.goalH, this.goalW, this.goalH, true);
    this.drawGoal(ctx, 960 - this.goalW, this.groundY - this.goalH, this.goalW, this.goalH, false);

    // Jogadores Cabeçudos
    this.drawBigHeadPlayer(ctx, this.p1, characters, "#06d6a0");
    this.drawBigHeadPlayer(ctx, this.p2, characters, "#ff4d6d");

    // Rastro da bola no chute forte
    for (const t of this.trail) {
      ctx.fillStyle = `rgba(255, 140, 0, ${Math.min(0.65, t.life * 2.5)})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * (t.life / 0.22), 0, Math.PI * 2);
      ctx.fill();
    }

    // Sombra da bola no gramado
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(this.ball.x, this.groundY + 5, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bola de futebol detalhada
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
    // Pentágonos da bola
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    for (let a = 0; a < 5; a++) {
      const ang = (a * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 14, Math.sin(ang) * 14, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Faíscas e caixas HQ
    for (const s of this.sparks) {
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    for (const c of this.comics) {
      this.drawComicBurst(ctx, c);
    }

    // Placar estilizado no topo
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fillRect(250, 12, 460, 52);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(250, 12, 460, 52);

    ctx.fillStyle = "#06d6a0";
    ctx.font = "bold 15px Courier New";
    ctx.textAlign = "left";
    ctx.fillText(`${this.p1.name}  ${this.p1.score}`, 268, 43);

    ctx.fillStyle = "#ff4d6d";
    ctx.textAlign = "right";
    ctx.fillText(`${this.p2.score}  ${this.p2.name}`, 692, 43);

    ctx.fillStyle = "#ffd166";
    ctx.textAlign = "center";
    ctx.font = "bold 18px Courier New";
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, 480, 44);

    if (this.goalBannerTimer > 0) {
      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.fillRect(200, 195, 560, 78);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 4;
      ctx.strokeRect(200, 195, 560, 78);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 26px Courier New";
      ctx.fillText(this.goalBannerText, 480, 243);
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
      const rx = i % 2 === 0 ? 72 : 50;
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
    ctx.font = "bold 15px Courier New";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.text, 0, 1);
    ctx.restore();
  },

  drawGoal(ctx, x, y, w, h, isLeft) {
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(x, y, w, h);

    // Rede quadriculada
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1;
    for (let nx = x + 12; nx < x + w; nx += 14) {
      ctx.beginPath(); ctx.moveTo(nx, y); ctx.lineTo(nx, y + h); ctx.stroke();
    }
    for (let ny = y + 14; ny < y + h; ny += 14) {
      ctx.beginPath(); ctx.moveTo(x, ny); ctx.lineTo(x + w, ny); ctx.stroke();
    }

    // Postes brancos
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (isLeft) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
    } else {
      ctx.moveTo(x + w, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + h);
    }
    ctx.stroke();
  },

  drawBigHeadPlayer(ctx, p, characters, ringColor) {
    const ch = characters[p.key];
    const heightRatio = Math.max(0.45, 1 - (this.groundY - p.y) / 260);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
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

    const runSwing = Math.abs(p.vx) > 20 && p.kickTimer <= 0 ? Math.sin(this.animTime * 18) * 0.38 : 0;

    // Perna traseira (articulada no quadril y=-18 até o chão y=0)
    ctx.save();
    ctx.translate(-3, -18);
    ctx.rotate(-runSwing);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-4, 0, 8, 12);
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-4, 10, 14, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Perna dianteira / do chute (articulada no quadril y=-18 até o chão y=0)
    ctx.save();
    ctx.translate(3, -18);
    if (p.kickTimer > 0) {
      const prog = 1 - p.kickTimer / p.kickDur;
      const swing = Math.sin(Math.min(1, prog * 1.3) * Math.PI);
      ctx.rotate(-swing * (p.kickHigh ? 1.65 : 1.2));
      ctx.strokeStyle = p.kickHigh ? "rgba(255, 77, 109, 0.8)" : "rgba(255, 209, 102, 0.8)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(8, 6, 22, -0.35, 0.45);
      ctx.stroke();
    } else {
      ctx.rotate(runSwing);
    }
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(-4, 0, 8, 12);
    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-3, 10, 16, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (ch && ch.loaded) {
      const iw = ch.img.naturalWidth;
      const ih = ch.img.naturalHeight;
      // Tronco (apenas camisa/braços, sem as pernas do sprite original)
      ctx.drawImage(ch.img, 0, ih * 0.52, iw, ih * 0.25, -20, -44, 40, 28);
      // CABEÇONA GIGANTE proporcional (estilo Head Soccer!)
      const headSrcH = ih * 0.56;
      const headH = 64;
      const headW = Math.max(58, Math.min(76, Math.round(headH * (iw / headSrcH))));
      ctx.drawImage(ch.img, 0, 0, iw, headSrcH, -headW / 2, -100, headW, headH);
    } else {
      ctx.fillStyle = "#0077b6";
      ctx.fillRect(-16, -44, 32, 26);
      ctx.fillStyle = "#ffcdb2";
      ctx.beginPath();
      ctx.arc(0, -68, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
};
