// Modo Arcade 2: Futebol Cabeçudo (Head Soccer 1v1 contra Bot)

window.SoccerMode = {
  p1: null,
  p2: null,
  ball: null,
  groundY: 440,
  goalW: 72,
  goalH: 155,
  timeLeft: 60,
  goalBannerTimer: 0,
  goalBannerText: "",
  finished: false,

  init(p1Key, p2Key, characters) {
    this.timeLeft = 60;
    this.goalBannerTimer = 0;
    this.goalBannerText = "";
    this.finished = false;

    this.p1 = { key: p1Key, name: characters[p1Key]?.name || "P1", x: 240, y: this.groundY, vx: 0, vy: 0, facing: 1, score: 0, kickTimer: 0 };
    this.p2 = { key: p2Key, name: characters[p2Key]?.name || "BOT", x: 720, y: this.groundY, vx: 0, vy: 0, facing: -1, score: 0, kickTimer: 0 };
    this.resetBall();
  },

  resetBall() {
    this.p1.x = 240; this.p1.y = this.groundY; this.p1.vy = 0;
    this.p2.x = 720; this.p2.y = this.groundY; this.p2.vy = 0;
    this.ball = {
      x: 480,
      y: 220,
      vx: (Math.random() < 0.5 ? -1 : 1) * 90,
      vy: 0,
      r: 20,
      rot: 0
    };
  },

  jump(p) {
    if (p.y >= this.groundY - 1) {
      p.vy = -560;
      window.soundFX.playTone(460, 0.05, "sine", 0.05);
    }
  },

  kick(p, high = false) {
    if (p.kickTimer > 0) return;
    p.kickTimer = 0.25;
    const dx = this.ball.x - p.x;
    const dy = this.ball.y - (p.y - 34);
    const dist = Math.hypot(dx, dy);
    if (dist < 76) {
      const dir = p === this.p1 ? 1 : -1;
      this.ball.vx = dir * (high ? 430 : 540);
      this.ball.vy = high ? -560 : -340;
      window.soundFX.playTone(high ? 580 : 380, 0.08, "triangle", 0.09);
    }
  },

  update(dt, keys, joyVec, extraInput, onFinish) {
    if (this.finished) return;

    if (this.goalBannerTimer > 0) {
      this.goalBannerTimer -= dt;
      return;
    }

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.finished = true;
      if (this.p1.score >= this.p2.score) window.soundFX.victory();
      else window.soundFX.gameOver();
      setTimeout(() => onFinish(this.p1.score > this.p2.score, this.p1.score === this.p2.score, this.p1, this.p2), 1100);
      return;
    }

    // Controles do Jogador 1
    let mx = 0;
    if (joyVec && joyVec.active) {
      mx = joyVec.x;
      if (joyVec.y < -0.55) this.jump(this.p1);
    } else {
      if (keys["a"] || keys["arrowleft"]) mx -= 1;
      if (keys["d"] || keys["arrowright"]) mx += 1;
      if (keys["w"] || keys["arrowup"]) this.jump(this.p1);
    }

    if (keys[" "] || keys["j"] || extraInput.act1) {
      this.kick(this.p1, false);
      extraInput.act1 = false;
    }
    if (keys["e"] || keys["k"] || extraInput.act2) {
      this.kick(this.p1, true);
      extraInput.act2 = false;
    }
    if (extraInput.jump) {
      this.jump(this.p1);
      extraInput.jump = false;
    }
    this.p1.vx = mx * 290;

    // IA do Bot (P2)
    this.updateBot();

    this.updatePlayer(this.p1, dt);
    this.updatePlayer(this.p2, dt);
    this.updateBall(dt);
  },

  updateBot() {
    const b = this.p2;
    const targetX = this.ball.x > 460 ? this.ball.x + 28 : Math.min(820, this.ball.x + 140);
    const dx = targetX - b.x;
    b.vx = Math.abs(dx) > 12 ? Math.sign(dx) * 235 : 0;

    if (this.ball.y < this.groundY - 70 && Math.abs(this.ball.x - b.x) < 75) {
      this.jump(b);
    }
    if (Math.hypot(this.ball.x - b.x, this.ball.y - (b.y - 34)) < 68 && Math.random() < 0.2) {
      this.kick(b, Math.random() < 0.35);
    }
  },

  updatePlayer(p, dt) {
    if (p.kickTimer > 0) p.kickTimer -= dt;
    p.vy += 1350 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y >= this.groundY) {
      p.y = this.groundY;
      p.vy = 0;
    }
    p.x = Math.max(this.goalW + 25, Math.min(960 - this.goalW - 25, p.x));
  },

  updateBall(dt) {
    const b = this.ball;
    b.vy += 980 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += (b.vx * dt) / b.r;

    // Chão
    if (b.y + b.r >= this.groundY) {
      b.y = this.groundY - b.r;
      b.vy = -b.vy * 0.76;
      b.vx *= 0.96;
    }
    // Teto
    if (b.y - b.r <= 20) {
      b.y = 20 + b.r;
      b.vy = Math.abs(b.vy) * 0.7;
    }

    // Colisão com a cabeça gigante dos 2 jogadores
    [this.p1, this.p2].forEach((p) => {
      const headX = p.x;
      const headY = p.y - 54;
      const headR = 32;
      const dx = b.x - headX;
      const dy = b.y - headY;
      const dist = Math.hypot(dx, dy);
      if (dist < headR + b.r && dist > 0.01) {
        const nx = dx / dist;
        const ny = dy / dist;
        b.x = headX + nx * (headR + b.r + 1);
        b.y = headY + ny * (headR + b.r + 1);
        b.vx = nx * 360 + p.vx * 0.65;
        b.vy = Math.min(-180, ny * 380 + p.vy * 0.45);
        window.soundFX.playTone(500, 0.05, "sine", 0.06);
      }
    });

    // Travessão e Gol!
    const crossbarY = this.groundY - this.goalH;

    // Gol Esquerdo (Ponto do Bot)
    if (b.x - b.r < this.goalW) {
      if (b.y > crossbarY) {
        this.p2.score += 1;
        this.triggerGoal(`⚽ GOL DE ${this.p2.name}!`);
        return;
      }
      b.x = this.goalW + b.r;
      b.vx = Math.abs(b.vx) * 0.8;
    }

    // Gol Direito (Ponto do Jogador)
    if (b.x + b.r > 960 - this.goalW) {
      if (b.y > crossbarY) {
        this.p1.score += 1;
        this.triggerGoal(`⚽ GOOOL DE ${this.p1.name}!`);
        return;
      }
      b.x = 960 - this.goalW - b.r;
      b.vx = -Math.abs(b.vx) * 0.8;
    }
  },

  triggerGoal(text) {
    this.goalBannerText = text;
    this.goalBannerTimer = 1.4;
    window.soundFX.repair();
    this.resetBall();
  },

  draw(ctx, characters) {
    // Céu noturno + refletores do campinho
    ctx.fillStyle = "#0b132b";
    ctx.fillRect(0, 0, 960, this.groundY);

    // Gramado listrado
    for (let x = 0; x < 960; x += 64) {
      ctx.fillStyle = (x / 64) % 2 === 0 ? "#15803d" : "#166534";
      ctx.fillRect(x, this.groundY, 64, 540 - this.groundY);
    }
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, this.groundY, 960, 3);

    // Traves (esquerda e direita)
    this.drawGoal(ctx, 0, this.groundY - this.goalH, this.goalW, this.goalH, true);
    this.drawGoal(ctx, 960 - this.goalW, this.groundY - this.goalH, this.goalW, this.goalH, false);

    // Jogadores Cabeçudos
    this.drawBigHeadPlayer(ctx, this.p1, characters);
    this.drawBigHeadPlayer(ctx, this.p2, characters);

    // Bola de futebol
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
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Placar no topo
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(280, 14, 400, 48);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.strokeRect(280, 14, 400, 48);

    ctx.fillStyle = "#06d6a0";
    ctx.font = "bold 14px Courier New";
    ctx.textAlign = "left";
    ctx.fillText(`${this.p1.name} ${this.p1.score}`, 296, 42);

    ctx.fillStyle = "#ff4d6d";
    ctx.textAlign = "right";
    ctx.fillText(`${this.p2.score} ${this.p2.name}`, 664, 42);

    ctx.fillStyle = "#ffd166";
    ctx.textAlign = "center";
    ctx.font = "bold 16px Courier New";
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, 480, 43);

    if (this.goalBannerTimer > 0) {
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(220, 195, 520, 74);
      ctx.strokeStyle = "#06d6a0";
      ctx.lineWidth = 3;
      ctx.strokeRect(220, 195, 520, 74);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 28px Courier New";
      ctx.fillText(this.goalBannerText, 480, 242);
    }
  },

  drawGoal(ctx, x, y, w, h, isLeft) {
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 5;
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

  drawBigHeadPlayer(ctx, p, characters) {
    const ch = characters[p.key];
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(p.x, this.groundY + 5, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.facing, 1);

    // Chuteira (animada ao chutar)
    ctx.fillStyle = "#ffd166";
    const kickOff = p.kickTimer > 0 ? 18 : 0;
    ctx.fillRect(-10 + kickOff, -14, 24, 12);

    if (ch && ch.loaded) {
      const iw = ch.img.naturalWidth;
      const ih = ch.img.naturalHeight;
      // Corpinho compacto
      ctx.drawImage(ch.img, 0, ih * 0.5, iw, ih * 0.5, -18, -42, 36, 36);
      // CABEÇONA GIGANTE (estilo Head Soccer!)
      const headW = 66;
      const headH = 66;
      ctx.drawImage(ch.img, 0, 0, iw, ih * 0.58, -headW / 2, -92, headW, headH);
    } else {
      ctx.fillStyle = "#0077b6";
      ctx.fillRect(-16, -40, 32, 34);
      ctx.fillStyle = "#ffcdb2";
      ctx.beginPath();
      ctx.arc(0, -64, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
};
