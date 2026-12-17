// Modo Arcade 1: Luta 1v1 contra Bot (Arena Pátio MS Gás - Turbinada)

window.FightMode = {
  p1: null,
  p2: null,
  groundY: 438,
  sparks: [],
  dust: [],
  comics: [],
  crowd: [],
  winner: null,
  botThinkTimer: 0,
  animTime: 0,
  hitstop: 0,
  shake: 0,
  p1JumpHeld: false,
  onlineRole: null,
  remoteInput: { mx: 0, jump: false, act1: false, act2: false },
  _remoteJumpHeld: false,
  _lastRemoteTs: 0,
  _finishCb: null,
  _guestFinished: false,

  PUNCH_WORDS: ["POW!", "TAPA!", "TOMA!", "PLAC!", "AI MEU GÁS!", "SOCÃO!"],
  KICK_WORDS: ["BICUDA!", "VOADORA!", "CHUTÃO!", "NA LATA!", "KABUM!", "PÉ NA PORTA!"],

  init(p1Key, p2Key, characters, onlineRole = null) {
    this.sparks = [];
    this.dust = [];
    this.comics = [];
    this.winner = null;
    this.botThinkTimer = 0.2;
    this.animTime = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.p1JumpHeld = false;
    this.onlineRole = onlineRole;
    this.remoteInput = { mx: 0, jump: false, act1: false, act2: false };
    this._remoteJumpHeld = false;
    this._lastRemoteTs = 0;
    this._finishCb = null;
    this._guestFinished = false;

    const allKeys = Object.keys(characters).filter((k) => k !== p1Key && k !== p2Key);
    this.crowd = [165, 290, 670, 795].map((x, idx) => ({
      x,
      key: allKeys[idx % Math.max(1, allKeys.length)] || p1Key,
      phase: idx * 1.4,
      cheer: 0
    }));

    this.p1 = this.makeFighter(p1Key, characters[p1Key]?.name || "P1", 230, 1);
    this.p2 = this.makeFighter(p2Key, characters[p2Key]?.name || "BOT", 730, -1);
  },

  makeFighter(key, name, x, facing) {
    return {
      key,
      name,
      x,
      y: this.groundY,
      vx: 0,
      vy: 0,
      facing,
      hp: 100,
      maxHp: 100,
      attackType: null, // "punch" | "kick" | "flykick"
      attackTimer: 0,
      attackDuration: 0.25,
      cooldown: 0,
      hitStun: 0,
      hasHit: false,
      squashX: 1,
      squashY: 1,
      wasAir: false
    };
  },

  triggerAction(fighter, type) {
    if (this.winner || fighter.cooldown > 0 || fighter.hitStun > 0) return false;
    const inAir = fighter.y < this.groundY - 8;
    const realType = type === "kick" && inAir ? "flykick" : type;
    fighter.attackType = realType;
    fighter.attackDuration = realType === "punch" ? 0.24 : 0.34;
    fighter.attackTimer = fighter.attackDuration;
    fighter.cooldown = realType === "punch" ? 0.3 : 0.54;
    fighter.hasHit = false;

    if (realType === "flykick") {
      fighter.vx = fighter.facing * 430;
      fighter.vy = Math.min(fighter.vy, -140);
      fighter.squashX = 1.2;
      fighter.squashY = 0.85;
    } else if (realType === "kick") {
      fighter.vx = fighter.facing * 140;
      fighter.squashX = 1.15;
      fighter.squashY = 0.88;
    } else {
      fighter.vx = fighter.facing * 90;
      fighter.squashX = 1.12;
      fighter.squashY = 0.92;
    }

    window.soundFX.playTone(realType === "punch" ? 360 : 210, 0.08, "triangle", 0.08);
    return true;
  },

  jump(fighter) {
    if (this.winner || fighter.hitStun > 0) return false;
    if (fighter.y >= this.groundY - 2) {
      fighter.vy = -620;
      fighter.squashX = 0.82;
      fighter.squashY = 1.22;
      this.spawnDust(fighter.x, this.groundY, 6);
      window.soundFX.playTone(460, 0.06, "sine", 0.06);
      return true;
    }
    return false;
  },

  spawnDust(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      this.dust.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y - 4,
        vx: (Math.random() - 0.5) * 110,
        vy: -20 - Math.random() * 55,
        r: 4 + Math.random() * 5,
        life: 0.32 + Math.random() * 0.16
      });
    }
  },

  spawnComicBox(x, y, text, color, bg) {
    this.comics.push({
      x: Math.max(95, Math.min(865, x)),
      y: Math.max(95, Math.min(370, y)),
      text,
      color,
      bg,
      rot: (Math.random() - 0.5) * 0.28,
      life: 0.72,
      maxLife: 0.72
    });
  },

  update(dt, keys, joyVec, extraInput, onFinish) {
    this._finishCb = onFinish;
    this.animTime += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);

    // Atualiza efeitos mesmo durante hitstop
    this.updateParticles(dt);

    // Leitura de input local (serve para P1 ou Guest P2)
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
      const act1 = Boolean(keys[" "] || keys["j"] || keys["z"] || extraInput.act1 || extraInput.act1Buf > 0);
      const act2 = Boolean(keys["e"] || keys["k"] || keys["f"] || keys["x"] || extraInput.act2 || extraInput.act2Buf > 0);
      const jump = Boolean(wantsJump || extraInput.jump || extraInput.jumpBuf > 0);
      extraInput.jump = false; extraInput.act1 = false; extraInput.act2 = false;
      if (act1) extraInput.act1Buf = 0;
      if (act2) extraInput.act2Buf = 0;
      if (jump) extraInput.jumpBuf = 0;

      // Predição local imediata de P2 (0ms de delay no próprio boneco!)
      if (this.p2.hitStun <= 0 && this.p2.attackType !== "flykick") {
        this.p2.vx = mx * 315;
      }
      if (jump && !this._guestJumpHeld) this.jump(this.p2);
      this._guestJumpHeld = jump;
      if (act1) this.triggerAction(this.p2, "punch");
      if (act2) this.triggerAction(this.p2, "kick");

      // Física local de P2 + suavização de P1
      this.p2.vy += 1550 * dt;
      this.p2.x = Math.max(58, Math.min(902, this.p2.x + this.p2.vx * dt));
      this.p2.y += this.p2.vy * dt;
      if (this.p2.y >= this.groundY) { this.p2.y = this.groundY; this.p2.vy = 0; }
      if (this.p2.cooldown > 0) this.p2.cooldown -= dt;
      if (this.p2.attackTimer > 0) {
        this.p2.attackTimer -= dt;
        if (this.p2.attackTimer <= 0) this.p2.attackType = null;
      }
      if (typeof this.p1._tx === "number") this.p1.x += (this.p1._tx - this.p1.x) * Math.min(1, dt * 36);
      if (typeof this.p1._ty === "number") this.p1.y += (this.p1._ty - this.p1.y) * Math.min(1, dt * 36);

      if (window.NetLobby) window.NetLobby.sendGuestInput({ mx, jump, act1, act2 });
      return;
    }

    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }

    if (this.winner) {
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
      if (this.triggerAction(this.p1, "punch")) {
        extraInput.act1 = false;
        extraInput.act1Buf = 0;
      }
    }
    extraInput.act1 = false;

    if (keys["e"] || keys["k"] || keys["f"] || keys["x"] || extraInput.act2 || extraInput.act2Buf > 0) {
      if (this.triggerAction(this.p1, "kick")) {
        extraInput.act2 = false;
        extraInput.act2Buf = 0;
      }
    }
    extraInput.act2 = false;

    if (this.p1.hitStun <= 0 && this.p1.attackType !== "flykick") {
      this.p1.vx = mx * 315;
    }

    // IA do Bot ou Input Remoto (P2)
    if (this.onlineRole === "host") {
      const r = this.remoteInput;
      if (r.jump && !this._remoteJumpHeld) this.jump(this.p2);
      this._remoteJumpHeld = Boolean(r.jump);
      if (r.act1) { this.triggerAction(this.p2, "punch"); r.act1 = false; }
      if (r.act2) { this.triggerAction(this.p2, "kick"); r.act2 = false; }
      if (this.p2.hitStun <= 0 && this.p2.attackType !== "flykick") {
        this.p2.vx = (r.mx || 0) * 315;
      }
    } else {
      this.updateBot(dt);
    }

    // Física e ataques
    this.updateFighter(this.p1, this.p2, dt);
    this.updateFighter(this.p2, this.p1, dt);
    this.resolveBodyCollision();

    if (this.p1.hp <= 0 || this.p2.hp <= 0) {
      this.winner = this.p1.hp > 0 ? this.p1 : this.p2;
      this.spawnComicBox(480, 190, "NOCAUTE!!", "#0f172a", "#ffd166");
      this.shake = 14;
      if (this.winner === this.p1) window.soundFX.victory();
      else window.soundFX.gameOver();
      setTimeout(() => onFinish(this.winner === this.p1, this.p1.name, this.p2.name), 1500);
    }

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
    const pack = (f) => ({
      x: Math.round(f.x), y: Math.round(f.y), facing: f.facing, hp: f.hp,
      at: f.attackType, atm: Number(f.attackTimer.toFixed(2)), ad: f.attackDuration,
      hs: Number(f.hitStun.toFixed(2)), sx: Number(f.squashX.toFixed(2)), sy: Number(f.squashY.toFixed(2))
    });
    return {
      p1: pack(this.p1),
      p2: pack(this.p2),
      w: this.winner ? (this.winner === this.p1 ? 1 : 2) : 0,
      sh: Math.round(this.shake)
    };
  },

  applyNetState(s) {
    if (!s || !this.p1 || !this.p2) return;
    const apply = (f, d, isLocalGuest) => {
      if (!d) return;
      if (!isLocalGuest && typeof f._tx !== "number") { f.x = d.x; f.y = d.y; }
      f._tx = d.x; f._ty = d.y; f.facing = d.facing; f.hp = d.hp;
      if (isLocalGuest) {
        const dx = d.x - f.x;
        if (Math.abs(dx) > 120) f.x += dx * 0.38;
        else if (Math.abs(dx) > 35) f.x += dx * 0.08;
        // Nunca puxa Y de volta no meio do pulo (evita câmera lenta/voltar no ar), exceto se tomou hit
        if (d.hs > 0 || (f.y >= this.groundY - 2 && d.y >= this.groundY - 2)) {
          f.y = d.y;
        }
        f.hitStun = d.hs || 0;
      } else {
        f.attackType = d.at || null; f.attackTimer = d.atm || 0; f.attackDuration = d.ad || 0.25;
        f.hitStun = d.hs || 0; f.squashX = d.sx || 1; f.squashY = d.sy || 1;
      }
    };
    apply(this.p1, s.p1, false);
    apply(this.p2, s.p2, true);
    if (s.sh && s.sh > this.shake) this.shake = s.sh;
    if (s.w && !this._guestFinished) {
      this._guestFinished = true;
      this.winner = s.w === 1 ? this.p1 : this.p2;
      if (this.winner === this.p2) window.soundFX.victory();
      else window.soundFX.gameOver();
      if (this._finishCb) {
        setTimeout(() => this._finishCb(this.winner === this.p1, this.p1.name, this.p2.name), 1500);
      }
    }
  },

  updateBot(dt) {
    const b = this.p2;
    const target = this.p1;
    if (b.hitStun > 0 || b.attackType === "flykick") return;

    const dx = target.x - b.x;
    const dist = Math.abs(dx);
    b.facing = dx >= 0 ? 1 : -1;

    this.botThinkTimer -= dt;
    if (dist > 105) {
      b.vx = b.facing * 235;
      if (dist > 160 && dist < 240 && this.botThinkTimer <= 0 && Math.random() < 0.35) {
        this.botThinkTimer = 0.65;
        this.jump(b);
        setTimeout(() => {
          if (!this.winner && b.y < this.groundY - 20) this.triggerAction(b, "kick");
        }, 120);
      }
    } else if (dist < 46 && b.cooldown > 0.15) {
      // Recua um pouco depois de bater
      b.vx = -b.facing * 170;
    } else {
      b.vx = 0;
      if (this.botThinkTimer <= 0) {
        this.botThinkTimer = 0.36 + Math.random() * 0.4;
        const r = Math.random();
        if (r < 0.48) this.triggerAction(b, "punch");
        else if (r < 0.82) this.triggerAction(b, "kick");
        else this.jump(b);
      }
    }
  },

  updateFighter(f, opp, dt) {
    if (f.cooldown > 0) f.cooldown -= dt;
    if (f.hitStun > 0) f.hitStun -= dt;

    f.squashX += (1 - f.squashX) * Math.min(1, dt * 12);
    f.squashY += (1 - f.squashY) * Math.min(1, dt * 12);

    const airBefore = f.y < this.groundY - 2;
    f.vy += 1550 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (f.y >= this.groundY) {
      f.y = this.groundY;
      f.vy = 0;
      if (airBefore) {
        f.squashX = 1.24;
        f.squashY = 0.78;
        this.spawnDust(f.x, this.groundY, 7);
      }
    }
    f.x = Math.max(58, Math.min(902, f.x));

    if (f.hitStun <= 0 && !f.attackType) {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    if (f.attackTimer > 0) {
      f.attackTimer -= dt;
      const hitWindow = f.attackDuration * 0.72;
      if (!f.hasHit && f.attackTimer <= hitWindow) {
        const reach = f.attackType === "punch" ? 78 : f.attackType === "flykick" ? 96 : 92;
        const hitX = f.x + f.facing * (reach * 0.58);
        if (Math.abs(hitX - opp.x) < 52 && Math.abs(f.y - opp.y) < 82) {
          f.hasHit = true;
          const isKick = f.attackType !== "punch";
          const dmg = f.attackType === "flykick" ? 20 : isKick ? 16 : 10;
          opp.hp = Math.max(0, opp.hp - dmg);
          opp.hitStun = isKick ? 0.3 : 0.2;
          opp.vx = f.facing * (isKick ? 340 : 190);
          opp.vy = isKick ? -250 : -130;
          opp.squashX = 0.76;
          opp.squashY = 1.26;
          this.hitstop = isKick ? 0.065 : 0.04;
          this.shake = isKick ? 11 : 6;

          this.crowd.forEach((c) => (c.cheer = 0.8));
          window.soundFX.hit();

          const words = isKick ? this.KICK_WORDS : this.PUNCH_WORDS;
          const word = words[Math.floor(Math.random() * words.length)];
          this.spawnComicBox(
            (f.x + opp.x) / 2,
            opp.y - 96,
            word,
            "#0f172a",
            isKick ? "#ff4d6d" : "#ffd166"
          );

          for (let i = 0; i < 14; i++) {
            this.sparks.push({
              x: (f.x + opp.x) / 2,
              y: opp.y - 54,
              vx: (Math.random() - 0.5) * 420,
              vy: (Math.random() - 0.5) * 340 - 60,
              size: 4 + Math.random() * 5,
              life: 0.34,
              color: i % 2 === 0 ? "#ffd166" : "#ff4d6d"
            });
          }
        }
      }
      if (f.attackTimer <= 0) f.attackType = null;
    }
  },

  resolveBodyCollision() {
    const minDist = 48;
    const dx = this.p2.x - this.p1.x;
    if (Math.abs(dx) < minDist && Math.abs(this.p1.y - this.p2.y) < 82) {
      const push = (minDist - Math.abs(dx)) * 0.5;
      const dir = dx >= 0 ? 1 : -1;
      this.p1.x = Math.max(58, this.p1.x - dir * push);
      this.p2.x = Math.min(902, this.p2.x + dir * push);
    }
  },

  updateParticles(dt) {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 450 * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.dust.length - 1; i >= 0; i--) {
      const d = this.dust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt;
      if (d.life <= 0) this.dust.splice(i, 1);
    }
    for (let i = this.comics.length - 1; i >= 0; i--) {
      const c = this.comics[i];
      c.y -= 28 * dt;
      c.life -= dt;
      if (c.life <= 0) this.comics.splice(i, 1);
    }
    this.crowd.forEach((c) => {
      if (c.cheer > 0) c.cheer = Math.max(0, c.cheer - dt);
    });
  },

  draw(ctx, characters) {
    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // Céu noturno com gradiente
    const sky = ctx.createLinearGradient(0, 0, 0, this.groundY);
    sky.addColorStop(0, "#060b18");
    sky.addColorStop(0.65, "#112240");
    sky.addColorStop(1, "#1e3a5f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, this.groundY);

    // Lua e estrelas
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(820, 74, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    for (let i = 0; i < 24; i++) {
      ctx.fillRect((i * 173) % 950, (i * 89) % 160, 2, 2);
    }

    // Feixes de refletores da arena
    ctx.fillStyle = "rgba(255, 240, 170, 0.06)";
    ctx.beginPath();
    ctx.moveTo(150, 0); ctx.lineTo(60, this.groundY); ctx.lineTo(310, this.groundY); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(810, 0); ctx.lineTo(650, this.groundY); ctx.lineTo(900, this.groundY); ctx.closePath(); ctx.fill();

    // Tanques esféricos e tubulação da MS Gás ao fundo
    [130, 830].forEach((tx) => {
      ctx.fillStyle = "#334155";
      ctx.fillRect(tx - 40, 250, 14, 150);
      ctx.fillRect(tx + 26, 250, 14, 150);
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(tx, 238, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(tx, 238, 46, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });

    // Tubulação amarela de gás conectando o pátio
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 315, 960, 12);
    ctx.fillStyle = "#ca8a04";
    ctx.fillRect(0, 323, 960, 4);

    // Prédio central Arena MS Gás
    ctx.fillStyle = "#162033";
    ctx.fillRect(230, 130, 500, 270);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.strokeRect(230, 130, 500, 270);

    // Letreiro luminoso
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(320, 150, 320, 42);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.strokeRect(320, 150, 320, 42);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("ARENA MS GÁS • COMBATE", 480, 177);

    // Grade de proteção do pátio
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 372, 960, 66);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    for (let gx = 20; gx < 960; gx += 28) {
      ctx.beginPath(); ctx.moveTo(gx, 372); ctx.lineTo(gx, 438); ctx.stroke();
    }

    // Torcida de colegas MS Gás pulando ao fundo
    for (const c of this.crowd) {
      const ch = characters[c.key];
      const hop = Math.abs(Math.sin(this.animTime * (c.cheer > 0 ? 14 : 5) + c.phase)) * (c.cheer > 0 ? 14 : 5);
      if (ch && ch.loaded) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.drawImage(ch.img, c.x - 17, 366 - hop, 34, 68);
        ctx.restore();
      }
    }

    // Chão asfaltado com faixa zebrada
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, this.groundY, 960, 540 - this.groundY);
    for (let sx = 0; sx < 960; sx += 40) {
      ctx.fillStyle = (sx / 40) % 2 === 0 ? "#ffd166" : "#111827";
      ctx.fillRect(sx, this.groundY, 40, 7);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(480, this.groundY + 12);
    ctx.lineTo(480, 535);
    ctx.stroke();

    // Poeira no chão
    for (const d of this.dust) {
      ctx.fillStyle = `rgba(203, 213, 225, ${Math.min(0.6, d.life * 1.5)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lutadores
    this.drawFighter(ctx, this.p1, characters, "#06d6a0");
    this.drawFighter(ctx, this.p2, characters, "#ff4d6d");

    // Faíscas
    for (const s of this.sparks) {
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }

    // Caixas explosivas de HQ engraçadas!
    for (const c of this.comics) {
      this.drawComicBurst(ctx, c);
    }

    // Barras de HP no topo
    this.drawHPBar(ctx, 38, 20, 340, this.p1, false);
    this.drawHPBar(ctx, 582, 20, 340, this.p2, true);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 24px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("VS", 480, 42);

    if (this.winner) {
      ctx.fillStyle = "rgba(0,0,0,0.72)";
      ctx.fillRect(220, 200, 520, 86);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 4;
      ctx.strokeRect(220, 200, 520, 86);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 28px Courier New";
      ctx.fillText(`🏆 K.O.! ${this.winner.name} VENCEU!`, 480, 252);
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

    // Polígono explosivo de HQ
    ctx.fillStyle = c.bg;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    const spikes = 12;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes;
      const rx = i % 2 === 0 ? 74 : 52;
      const ry = i % 2 === 0 ? 34 : 22;
      const px = Math.cos(ang) * rx;
      const py = Math.sin(ang) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.color;
    ctx.font = "bold 16px Courier New";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.text, 0, 1);
    ctx.restore();
  },

  drawHPBar(ctx, x, y, w, f, alignRight) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x, y, w, 24);
    const fillW = Math.max(0, (w - 4) * (f.hp / f.maxHp));
    ctx.fillStyle = f.hp > 35 ? "#06d6a0" : "#ff4d6d";
    if (alignRight) ctx.fillRect(x + w - 2 - fillW, y + 2, fillW, 20);
    else ctx.fillRect(x + 2, y + 2, fillW, 20);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, 24);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px Courier New";
    ctx.textAlign = alignRight ? "right" : "left";
    ctx.fillText(`${f.name} (${f.hp}%)`, alignRight ? x + w : x, y + 42);
  },

  drawFighter(ctx, f, characters, ringColor) {
    const ch = characters[f.key];
    const spriteH = 108;
    const aspect = ch && ch.loaded && ch.img.naturalHeight > 0
      ? ch.img.naturalWidth / ch.img.naturalHeight
      : 0.48;
    const spriteW = Math.round(spriteH * aspect);

    // Sombra no chão proporcional à altura
    const heightRatio = Math.max(0.45, 1 - (this.groundY - f.y) / 260);
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.beginPath();
    ctx.ellipse(f.x, this.groundY + 6, 30 * heightRatio, 8 * heightRatio, 0, 0, Math.PI * 2);
    ctx.fill();

    // Anel identificador P1 / BOT
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(f.x, this.groundY + 6, 32 * heightRatio, 9 * heightRatio, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing * f.squashX, f.squashY);

    if (f.hitStun > 0) ctx.rotate(-0.24);
    else if (f.attackType === "flykick") ctx.rotate(-0.42);
    else if (f.attackType === "kick") ctx.rotate(-0.18);
    else if (f.attackType === "punch") ctx.rotate(0.12);

    const idleBob = f.y >= this.groundY - 1 && !f.attackType ? Math.sin(this.animTime * 8 + f.x * 0.05) * 2.5 : 0;

    if (ch && ch.loaded) {
      ctx.drawImage(ch.img, -spriteW / 2, -spriteH + idleBob, spriteW, spriteH);
    }

    // ANIMAÇÃO ENGRAÇADA DE SOCO (Luva gigante!)
    if (f.attackType === "punch") {
      const prog = 1 - f.attackTimer / f.attackDuration;
      const ext = Math.sin(Math.min(1, prog * 1.4) * Math.PI) * 38;
      // Rastro de vento
      ctx.strokeStyle = "rgba(255, 209, 102, 0.7)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(8, -58);
      ctx.lineTo(18 + ext, -58);
      ctx.stroke();

      // Braço + Luva de boxe gigante
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(6, -62, 16 + ext, 9);
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(24 + ext, -58, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fca5a5";
      ctx.beginPath();
      ctx.arc(21 + ext, -63, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // ANIMAÇÃO ENGRAÇADA DE CHUTE / VOADORA (Pernão + Botina gigante!)
    if (f.attackType === "kick" || f.attackType === "flykick") {
      const prog = 1 - f.attackTimer / f.attackDuration;
      const ext = Math.sin(Math.min(1, prog * 1.3) * Math.PI) * 42;
      const legY = f.attackType === "flykick" ? -28 : -36;

      // Arco de velocidade
      ctx.strokeStyle = "rgba(255, 77, 109, 0.75)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(10, legY, 34 + ext * 0.4, -0.5, 0.45);
      ctx.stroke();

      // Perna esticada + Botina gigante
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(4, legY - 6, 22 + ext, 11);
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(24 + ext, legY - 12, 24, 18, 5);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
};
