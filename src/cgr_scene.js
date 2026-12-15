// Cena 1: Sala da Gerência / CGR da MS Gás (estilo retrô bonitinho fiel às fotos reais)

window.CGRScene = {
  phase: "GO_COFFEE", // GO_COFFEE -> ALARM_TRIGGERED
  bossKey: "andre",
  px: 190,
  py: 430,
  facing: 1,
  stepPhase: 0,
  moving: false,
  coffeeProgress: 0,
  alarmTimer: 0,
  animTime: 0,

  coffeeSpot: { x: 245, y: 245 },
  pcSpot: { x: 675, y: 375 },

  obstacles: [
    { x: 185, y: 205, w: 118, h: 72 }, // Mesa redonda branca com maletas PRESYS e café
    { x: 355, y: 325, w: 130, h: 62 }, // Mesa estação 1
    { x: 610, y: 320, w: 145, h: 72 }  // Mesa estação 2 (PC Supervisório)
  ],

  init(bossKey) {
    this.bossKey = bossKey || "andre";
    this.phase = "GO_COFFEE";
    this.px = 185;
    this.py = 430;
    this.facing = 1;
    this.stepPhase = 0;
    this.moving = false;
    this.coffeeProgress = 0;
    this.alarmTimer = 0;
    this.animTime = 0;
  },

  collides(x, y) {
    const r = 14;
    for (const o of this.obstacles) {
      const cx = Math.max(o.x, Math.min(x, o.x + o.w));
      const cy = Math.max(o.y, Math.min(y, o.y + o.h));
      if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return true;
    }
    return false;
  },

  update(dt, keys, onOpenComputer, setHint, onAlarmTriggered, joyVec) {
    this.animTime += dt;

    let mx = 0;
    let my = 0;
    if (joyVec && joyVec.active) {
      mx = joyVec.x;
      my = joyVec.y;
    } else {
      if (keys["w"] || keys["arrowup"]) my -= 1;
      if (keys["s"] || keys["arrowdown"]) my += 1;
      if (keys["a"] || keys["arrowleft"]) mx -= 1;
      if (keys["d"] || keys["arrowright"]) mx += 1;
    }

    this.moving = Math.hypot(mx, my) > 0.05;
    if (this.moving) {
      const len = Math.hypot(mx, my);
      if (len > 1) { mx /= len; my /= len; }
      if (Math.abs(mx) > 0.05) this.facing = mx > 0 ? 1 : -1;
      this.stepPhase += dt * 14 * Math.min(1, len);
    }

    const speed = 195;
    const nx = Math.max(58, Math.min(895, this.px + mx * speed * dt));
    if (!this.collides(nx, this.py)) this.px = nx;
    const ny = Math.max(175, Math.min(495, this.py + my * speed * dt));
    if (!this.collides(this.px, ny)) this.py = ny;

    const holding = Boolean(keys[" "] || keys["e"]);

    if (this.phase === "GO_COFFEE") {
      setHint("Vá até a mesa do café e segure [ESPAÇO] para tomar um cafezinho.");
      const d = Math.hypot(this.px - this.coffeeSpot.x, this.py - (this.coffeeSpot.y + 42));
      if (d <= 56 && holding) {
        this.coffeeProgress += dt / 1.05;
        if (this.coffeeProgress >= 1) {
          this.coffeeProgress = 1;
          this.phase = "ALARM_TRIGGERED";
          this.alarmTimer = 0;
          window.soundFX.coffee();
          setTimeout(() => window.soundFX.alarm(), 260);
          setHint("ALARME NA CGR! As 6 TVs estão apitando! Corra para o computador à direita!");
          if (onAlarmTriggered) onAlarmTriggered();
        }
      } else {
        this.coffeeProgress = Math.max(0, this.coffeeProgress - dt * 1.5);
      }
    } else if (this.phase === "ALARM_TRIGGERED") {
      this.alarmTimer += dt;
      if (Math.floor(this.alarmTimer * 2) > Math.floor((this.alarmTimer - dt) * 2)) {
        if (this.alarmTimer < 2.2) window.soundFX.alarm();
      }
      const d = Math.hypot(this.px - this.pcSpot.x, this.py - (this.pcSpot.y + 30));
      if (d <= 68 && holding) {
        onOpenComputer();
      }
    }
  },

  draw(ctx, characters) {
    // Piso cerâmico bege-claro da CGR
    ctx.fillStyle = "#dcd8cf";
    ctx.fillRect(0, 0, 960, 540);
    ctx.strokeStyle = "rgba(120, 113, 108, 0.22)";
    ctx.lineWidth = 1;
    for (let x = 0; x < 960; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 162);
      ctx.lineTo(x, 540);
      ctx.stroke();
    }
    for (let y = 162; y < 540; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(960, y);
      ctx.stroke();
    }

    // Parede superior creme/branca
    ctx.fillStyle = "#eceae4";
    ctx.fillRect(0, 0, 960, 162);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, 158, 960, 6);

    // Divisória de vidro à esquerda (com calendário na parede)
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 164, 38, 376);
    ctx.fillStyle = "rgba(186, 230, 253, 0.4)";
    ctx.fillRect(6, 200, 26, 150);
    ctx.fillStyle = "#fff";
    ctx.fillRect(10, 365, 18, 22);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(10, 365, 18, 6);

    // Porta marrom ao fundo esquerdo
    ctx.fillStyle = "#78350f";
    ctx.fillRect(68, 28, 68, 130);
    ctx.fillStyle = "#92400e";
    ctx.fillRect(74, 34, 56, 124);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(120, 96, 5, 5);

    // Janela à direita com jardim e carro vermelho lá fora (igual à foto!)
    ctx.fillStyle = "#475569";
    ctx.fillRect(790, 34, 130, 98);
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(795, 39, 120, 52);
    ctx.fillStyle = "#4d7c0f";
    ctx.fillRect(795, 91, 120, 36);
    // Carro vermelho estacionado lá fora
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(820, 74, 36, 18);
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(826, 77, 16, 8);
    // Cortinas laterais
    ctx.fillStyle = "#3f3f46";
    ctx.fillRect(788, 34, 14, 102);
    ctx.fillRect(908, 34, 14, 102);

    // Ar-condicionado Split acima à direita
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(830, 8, 76, 18);
    ctx.strokeStyle = "#94a3b8";
    ctx.strokeRect(830, 8, 76, 18);
    ctx.fillStyle = "#334155";
    ctx.fillRect(838, 21, 60, 3);

    // Painel de 6 TVs (2x3) fiel à foto real
    const alarmActive = this.phase === "ALARM_TRIGGERED";
    const flash = alarmActive && Math.floor(this.animTime * 6) % 2 === 0;

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const tx = 278 + col * 154;
        const ty = 12 + row * 66;
        const tw = 148;
        const th = 60;

        ctx.fillStyle = "#0f172a";
        ctx.fillRect(tx - 2, ty - 2, tw + 4, th + 4);
        ctx.fillStyle = flash ? "#7f1d1d" : "#f8fafc";
        ctx.fillRect(tx, ty, tw, th);

        if (row === 0 && col === 0) {
          // TV 1: SCADAFlex barra azul + mapa CG
          ctx.fillStyle = flash ? "#dc2626" : "#0284c7";
          ctx.fillRect(tx, ty, tw, 10);
          ctx.strokeStyle = flash ? "#fca5a5" : "#86efac";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tx + 12, ty + 35);
          ctx.lineTo(tx + 72, ty + 24);
          ctx.lineTo(tx + 130, ty + 42);
          ctx.stroke();
        } else if (row === 0 && col === 1) {
          // TV 2: Programação e Equipes (cards azuis/laranja)
          ctx.fillStyle = "#0284c7";
          ctx.fillRect(tx, ty, tw, 8);
          ctx.fillStyle = "#f97316";
          ctx.fillRect(tx + 8, ty + 14, tw - 16, 8);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(tx + 8, ty + 26, 62, 12);
          ctx.fillRect(tx + 76, ty + 26, 62, 12);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(tx + 8, ty + 42, tw - 16, 10);
        } else if (row === 0 && col === 2) {
          // TV 3: Rede com pontinhos azuis
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(tx + 20, ty + 30);
          ctx.lineTo(tx + 120, ty + 30);
          ctx.moveTo(tx + 70, ty + 10);
          ctx.lineTo(tx + 70, ty + 50);
          ctx.stroke();
          for (let i = 0; i < 8; i++) {
            ctx.fillStyle = flash && i % 2 === 0 ? "#ef4444" : "#2563eb";
            ctx.beginPath();
            ctx.arc(tx + 22 + (i * 15), ty + 16 + ((i * 19) % 30), 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (row === 1 && col === 0) {
          // TV 4: Zoom mapa com etiquetas verdes de pressão
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tx + 10, ty + 45);
          ctx.lineTo(tx + 135, ty + 16);
          ctx.stroke();
          ctx.fillStyle = flash ? "#ef4444" : "#16a34a";
          ctx.fillRect(tx + 14, ty + 14, 52, 9);
          ctx.fillRect(tx + 78, ty + 32, 54, 9);
        } else if (row === 1 && col === 1) {
          // TV 5: 4 Câmeras Fisheye circulares
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(tx, ty, tw, th);
          for (let i = 0; i < 4; i++) {
            const cx = tx + 42 + (i % 2) * 62;
            const cy = ty + 16 + Math.floor(i / 2) * 28;
            ctx.fillStyle = "#64748b";
            ctx.beginPath();
            ctx.arc(cx, cy, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#94a3b8";
            ctx.beginPath();
            ctx.arc(cx, cy, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // TV 6: Painel auxiliar claro
          ctx.fillStyle = flash ? "#991b1b" : "#f1f5f9";
          ctx.fillRect(tx, ty, tw, th);
        }

        if (alarmActive) {
          ctx.fillStyle = flash ? "#fef08a" : "#ef4444";
          ctx.font = "bold 9px Courier New";
          ctx.textAlign = "center";
          ctx.fillText("⚠ ALARME CG!", tx + tw / 2, ty + th - 4);
        }
      }
    }

    // Armário cinza com 3 portas abaixo das TVs (igual à foto!)
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(350, 152, 310, 34);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(350, 152, 310, 34);
    ctx.beginPath();
    ctx.moveTo(453, 152);
    ctx.lineTo(453, 186);
    ctx.moveTo(556, 152);
    ctx.lineTo(556, 186);
    ctx.stroke();

    // Mesa redonda branca com as 2 maletas pretas PRESYS + garrafa de café
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.beginPath();
    ctx.ellipse(244, 248, 60, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.ellipse(244, 240, 58, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Maletas pretas PRESYS
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(210, 218, 28, 22);
    ctx.fillRect(244, 216, 26, 20);
    ctx.fillStyle = "#facc15";
    ctx.font = "bold 6px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("PRESYS", 224, 232);

    // Garrafa/xícara de café
    ctx.fillStyle = "#78350f";
    ctx.fillRect(276, 234, 12, 12);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 10px Courier New";
    ctx.fillText("☕ CAFÉ", 244, 263);

    // Mesas de trabalho com 2 monitores e cadeiras azuis
    this.drawDesk(ctx, 355, 325, 130, 62, false);
    this.drawDesk(ctx, 610, 320, 145, 72, this.phase === "ALARM_TRIGGERED");

    // Colegas NPCs na Sala CGR (Malu e Gomes deixando o ambiente vivo)
    this.drawNpcSprite(ctx, characters.malu, 320, 250, "MALU");
    this.drawNpcSprite(ctx, characters.gomes, 420, 315, "GOMES");

    // Personagem da gerência
    const ch = characters[this.bossKey];
    const bob = this.moving ? Math.abs(Math.sin(this.stepPhase)) * 3 : 0;

    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(this.px, this.py + 14, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const spriteH = 58;
    const aspect = ch && ch.loaded && ch.img.naturalHeight > 0
      ? ch.img.naturalWidth / ch.img.naturalHeight
      : 0.48;
    const spriteW = Math.round(spriteH * aspect);

    ctx.save();
    ctx.translate(this.px, this.py + 12 - bob);
    ctx.scale(this.facing, 1);
    if (ch && ch.loaded) {
      ctx.drawImage(ch.img, -spriteW / 2, -spriteH, spriteW, spriteH);
    }
    ctx.restore();

    ctx.fillStyle = "#101726";
    ctx.fillRect(this.px - 30, this.py - spriteH - 12 - bob, 60, 15);
    ctx.strokeStyle = "#ffd166";
    ctx.strokeRect(this.px - 30, this.py - spriteH - 12 - bob, 60, 15);
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 10px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(ch ? ch.name : "CHEFE", this.px, this.py - spriteH - 1 - bob);

    if (this.phase === "GO_COFFEE") {
      this.drawPrompt(ctx, 244, 194, "TOMAR CAFÉ [SEGURE ESPAÇO]", "#ffd166");
      if (this.coffeeProgress > 0) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(this.px - 35, this.py - 82, 70, 8);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(this.px - 34, this.py - 81, 68 * this.coffeeProgress, 6);
      }
    } else if (this.phase === "ALARM_TRIGGERED") {
      this.drawPrompt(ctx, 682, 296, "ABRIR SUPERVISÓRIO [ESPAÇO]", flash ? "#ef4444" : "#38bdf8");
    }
  },

  drawNpcSprite(ctx, ch, x, y, label) {
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const h = 52;
    const aspect = ch && ch.loaded && ch.img.naturalHeight > 0
      ? ch.img.naturalWidth / ch.img.naturalHeight
      : 0.48;
    const w = Math.round(h * aspect);
    if (ch && ch.loaded) {
      ctx.drawImage(ch.img, x - w / 2, y + 10 - h, w, h);
    }
    ctx.fillStyle = "rgba(16, 23, 38, 0.8)";
    ctx.fillRect(x - 24, y - h - 6, 48, 13);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 9px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y - h + 4);
  },

  drawDesk(ctx, x, y, w, h, highlight) {
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(x + 4, y + 5, w, h);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = highlight ? "#ef4444" : "#64748b";
    ctx.lineWidth = highlight ? 2.5 : 1.5;
    ctx.strokeRect(x, y, w, h);

    // 2 monitores pretos
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x + 16, y + 10, 44, 18);
    ctx.fillRect(x + 70, y + 10, 44, 18);
    ctx.fillStyle = highlight ? "#ef4444" : "#0ea5e9";
    ctx.fillRect(x + 18, y + 12, 40, 14);
    ctx.fillRect(x + 72, y + 12, 40, 14);

    // Teclado + mouse
    ctx.fillStyle = "#334155";
    ctx.fillRect(x + 42, y + 38, 40, 10);

    // Cadeira azul ergonômica
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h + 14, 14, 0, Math.PI * 2);
    ctx.fill();
  },

  drawPrompt(ctx, x, y, text, color) {
    ctx.font = "bold 11px Courier New";
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, y - 16, w, 22);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - w / 2, y - 16, w, 22);
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y - 1);
  }
};
