// Modo Arcade 1: Luta 1v1 contra Bot (Arena Pátio MS Gás)

window.FightMode = {
  p1: null,
  p2: null,
  groundY: 430,
  sparks: [],
  winner: null,
  botThinkTimer: 0,
  animTime: 0,

  init(p1Key, p2Key, characters) {
    this.sparks = [];
    this.winner = null;
    this.botThinkTimer = 0;
    this.animTime = 0;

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
      attackType: null, // "punch" | "kick"
      attackTimer: 0,
      cooldown: 0,
      hitStun: 0,
      hasHit: false
    };
  },

  triggerAction(fighter, type) {
    if (this.winner || fighter.cooldown > 0 || fighter.hitStun > 0) return;
    fighter.attackType = type;
    fighter.attackTimer = type === "punch" ? 0.22 : 0.34;
    fighter.cooldown = type === "punch" ? 0.35 : 0.62;
    fighter.hasHit = false;
    window.soundFX.playTone(type === "punch" ? 320 : 220, 0.08, "triangle", 0.07);
  },

  jump(fighter) {
    if (this.winner || fighter.hitStun > 0) return;
    if (fighter.y >= this.groundY - 1) {
      fighter.vy = -560;
      window.soundFX.playTone(440, 0.06, "sine", 0.05);
    }
  },

  update(dt, keys, joyVec, extraInput, onFinish) {
    this.animTime += dt;
    if (this.winner) return;

    // Input do Jogador 1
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
      this.triggerAction(this.p1, "punch");
      extraInput.act1 = false;
    }
    if (keys["e"] || keys["k"] || extraInput.act2) {
      this.triggerAction(this.p1, "kick");
      extraInput.act2 = false;
    }
    if (extraInput.jump) {
      this.jump(this.p1);
      extraInput.jump = false;
    }

    this.p1.vx = this.p1.hitStun > 0 ? this.p1.vx : mx * 280;

    // IA do Bot (P2)
    this.updateBot(dt);

    // Física e ataques
    this.updateFighter(this.p1, this.p2, dt);
    this.updateFighter(this.p2, this.p1, dt);

    // Atualiza faíscas
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    if (this.p1.hp <= 0 || this.p2.hp <= 0) {
      this.winner = this.p1.hp > 0 ? this.p1 : this.p2;
      if (this.winner === this.p1) window.soundFX.victory();
      else window.soundFX.gameOver();
      setTimeout(() => onFinish(this.winner === this.p1, this.p1.name, this.p2.name), 1300);
    }
  },

  updateBot(dt) {
    const b = this.p2;
    const target = this.p1;
    if (b.hitStun > 0) return;

    const dx = target.x - b.x;
    const dist = Math.abs(dx);
    b.facing = dx >= 0 ? 1 : -1;

    this.botThinkTimer -= dt;
    if (dist > 78) {
      b.vx = b.facing * 205;
    } else {
      b.vx = 0;
      if (this.botThinkTimer <= 0) {
        this.botThinkTimer = 0.45 + Math.random() * 0.45;
        if (Math.random() < 0.72) {
          this.triggerAction(b, Math.random() < 0.6 ? "punch" : "kick");
        } else if (Math.random() < 0.35) {
          this.jump(b);
        }
      }
    }
  },

  updateFighter(f, opp, dt) {
    if (f.cooldown > 0) f.cooldown -= dt;
    if (f.hitStun > 0) f.hitStun -= dt;

    f.vy += 1350 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (f.y >= this.groundY) {
      f.y = this.groundY;
      f.vy = 0;
    }
    f.x = Math.max(55, Math.min(905, f.x));

    if (f.hitStun <= 0 && !f.attackType) {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    if (f.attackTimer > 0) {
      f.attackTimer -= dt;
      if (!f.hasHit && f.attackTimer < 0.18) {
        const reach = f.attackType === "punch" ? 72 : 90;
        const hitX = f.x + f.facing * (reach * 0.55);
        if (Math.abs(hitX - opp.x) < 46 && Math.abs(f.y - opp.y) < 75) {
          f.hasHit = true;
          const dmg = f.attackType === "punch" ? 10 : 18;
          opp.hp = Math.max(0, opp.hp - dmg);
          opp.hitStun = 0.24;
          opp.vx = f.facing * (f.attackType === "punch" ? 160 : 270);
          opp.vy = -170;
          window.soundFX.hit();
          for (let i = 0; i < 8; i++) {
            this.sparks.push({
              x: (f.x + opp.x) / 2,
              y: opp.y - 45,
              vx: (Math.random() - 0.5) * 260,
              vy: (Math.random() - 0.5) * 220,
              life: 0.28,
              color: f.attackType === "punch" ? "#ffd166" : "#ff4d6d"
            });
          }
        }
      }
      if (f.attackTimer <= 0) f.attackType = null;
    }
  },

  draw(ctx, characters) {
    // Céu noturno de Campo Grande + Pátio da MS Gás
    const sky = ctx.createLinearGradient(0, 0, 0, this.groundY);
    sky.addColorStop(0, "#0b132b");
    sky.addColorStop(1, "#1c2541");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, this.groundY);

    // Prédio da MS Gás ao fundo
    ctx.fillStyle = "#162033";
    ctx.fillRect(140, 145, 680, 285);
    ctx.fillStyle = "#0077b6";
    ctx.fillRect(380, 165, 200, 34);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("ARENA MS GÁS", 480, 187);

    // Chão asfaltado
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, this.groundY, 960, 540 - this.groundY);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(0, this.groundY, 960, 4);

    // Desenha os 2 lutadores
    this.drawFighter(ctx, this.p1, characters);
    this.drawFighter(ctx, this.p2, characters);

    // Faíscas
    for (const s of this.sparks) {
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - 3, s.y - 3, 6, 6);
    }

    // Barras de HP no topo
    this.drawHPBar(ctx, 40, 22, 340, this.p1, false);
    this.drawHPBar(ctx, 580, 22, 340, this.p2, true);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 22px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("VS", 480, 44);

    if (this.winner) {
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(260, 200, 440, 80);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3;
      ctx.strokeRect(260, 200, 440, 80);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 28px Courier New";
      ctx.fillText(`K.O.! ${this.winner.name} VENCEU!`, 480, 248);
    }
  },

  drawHPBar(ctx, x, y, w, f, alignRight) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x, y, w, 22);
    const fillW = Math.max(0, (w - 4) * (f.hp / f.maxHp));
    ctx.fillStyle = f.hp > 35 ? "#06d6a0" : "#ff4d6d";
    if (alignRight) ctx.fillRect(x + w - 2 - fillW, y + 2, fillW, 18);
    else ctx.fillRect(x + 2, y + 2, fillW, 18);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, 22);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px Courier New";
    ctx.textAlign = alignRight ? "right" : "left";
    ctx.fillText(`${f.name} (${f.hp}%)`, alignRight ? x + w : x, y + 40);
  },

  drawFighter(ctx, f, characters) {
    const ch = characters[f.key];
    const spriteH = 104;
    const aspect = ch && ch.loaded && ch.img.naturalHeight > 0
      ? ch.img.naturalWidth / ch.img.naturalHeight
      : 0.48;
    const spriteW = Math.round(spriteH * aspect);

    // Sombra no chão
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(f.x, this.groundY + 6, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.hitStun > 0) ctx.rotate(-f.facing * 0.16);
    if (f.attackType === "kick") ctx.translate(f.facing * 18, -8);
    else if (f.attackType === "punch") ctx.translate(f.facing * 12, 0);
    ctx.scale(f.facing, 1);

    if (ch && ch.loaded) {
      ctx.drawImage(ch.img, -spriteW / 2, -spriteH, spriteW, spriteH);
    }

    // Efeito visual do soco/chute
    if (f.attackType) {
      ctx.fillStyle = f.attackType === "punch" ? "rgba(255, 209, 102, 0.85)" : "rgba(255, 77, 109, 0.85)";
      ctx.beginPath();
      ctx.arc(spriteW * 0.65, f.attackType === "punch" ? -spriteH * 0.45 : -24, f.attackType === "punch" ? 16 : 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
};
