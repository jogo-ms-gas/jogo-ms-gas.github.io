// Cena 3: Minigame da Viatura MS Gás com pique de cidade (curvas, cruzamentos, prédios, buracos na rua!)

window.DriveMinigame = {
  routeIdx: 0,
  regionName: "",
  techName: "",
  progress: 0,
  duration: 16,
  carX: 375,
  carY: 435,
  roadScroll: 0,
  roadOffset: 0,
  obstacles: [],
  spawnTimer: 0,
  shakeTimer: 0,
  animTime: 0,

  rantText: "",
  rantTimer: 0,
  nextRantIn: 3.0,

  roadBaseLeft: 230,
  roadWidth: 500,

  ROUTES: [
    {
      roadName: "AV. COSTA E SILVA ➜ UFMS",
      median: true,
      medianColor: "#1b3328",
      sideColor: "#1a2230",
      ipes: ["#facc15", "#facc15"],
      signs: ["MORENÃO 500m", "LAGO DO AMOR ➜", "UFMS / PIONEIROS"],
      buildings: ["POSTO", "MERCADO", "FARMÁCIA", "PADARIA"],
      truckChance: 0.14,
      potholeChance: 0.28,
      rants: [
        "Todo mundo resolveu sair na Costa e Silva agora?!",
        "Olha o tamanho desse buraco na rua!!",
        "Calma aí, tô com a viatura da MS Gás, dá passagem!",
        "Seta não morde não, parceiro!"
      ]
    },
    {
      roadName: "AV. AFONSO PENA ➜ CENTRO",
      median: true,
      medianColor: "#1d3b2b",
      sideColor: "#1b2434",
      ipes: ["#c084fc", "#facc15"],
      signs: ["PQ. NAÇÕES IND.", "OBELISCO ➜", "PR. ARY COELHO"],
      buildings: ["BANCO", "SHOPPING", "LOJAS", "CAFÉ"],
      truckChance: 0.1,
      potholeChance: 0.22,
      rants: [
        "Afonso Pena travada bem na hora da emergência!",
        "Esse semáforo do Centro nunca abre!",
        "Mais um buraco bem na faixa da esquerda!",
        "Olha o trânsito perto do Shopping, meu Deus!"
      ]
    },
    {
      roadName: "RODOVIA BR-262 ➜ INDUBRASIL",
      median: false,
      medianColor: "#facc15",
      sideColor: "#2e241b",
      ipes: ["#4d7c0f", "#15803d"],
      signs: ["BR-262 KM 355", "TERMELÉTRICA ➜", "DIST. INDUBRASIL"],
      buildings: ["GALPÃO", "POSTO", "USINA", "OFICINA"],
      truckChance: 0.45,
      potholeChance: 0.3,
      rants: [
        "Caminhão fechando a BR-262 inteira de novo!",
        "Cratera na pista da 262! Quase quebrei a suspensão!",
        "Carreta andando a 40 por hora na subida!",
        "Segura firme que o Indubrasil tá logo ali!"
      ]
    }
  ],

  init(routeIdx, regionName, techName) {
    this.routeIdx = routeIdx || 0;
    this.regionName = regionName;
    this.techName = techName;
    this.progress = 0;
    this.carX = 370;
    this.carY = 435;
    this.roadScroll = 0;
    this.roadOffset = 0;
    this.obstacles = [];
    this.spawnTimer = 0.5;
    this.shakeTimer = 0;
    this.animTime = 0;

    this.rantText = `Bora pra ${regionName}! Tomara que não tenha tanto buraco...`;
    this.rantTimer = 2.8;
    this.nextRantIn = 3.2;

    window.soundFX.startChaseMusic();
  },

  triggerRant(custom) {
    const r = this.ROUTES[this.routeIdx] || this.ROUTES[0];
    this.rantText = custom || r.rants[Math.floor(Math.random() * r.rants.length)];
    this.rantTimer = 2.8;
  },

  update(dt, keys, onArrive, setHint, joyVec) {
    this.animTime += dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.rantTimer > 0) this.rantTimer -= dt;

    this.nextRantIn -= dt;
    if (this.nextRantIn <= 0) {
      this.nextRantIn = 4.0 + Math.random() * 2.4;
      this.triggerRant();
    }

    const route = this.ROUTES[this.routeIdx] || this.ROUTES[0];

    // Curva suave da avenida na cidade
    this.roadOffset = Math.sin(this.animTime * 0.85) * 42;
    const curRoadLeft = this.roadBaseLeft + this.roadOffset;
    const curCenter = curRoadLeft + this.roadWidth / 2;

    let speedMult = 1;
    if (joyVec && joyVec.active) {
      if (joyVec.y < -0.25) speedMult = 1 + Math.abs(joyVec.y) * 0.35;
      else if (joyVec.y > 0.25) speedMult = 1 - joyVec.y * 0.28;
      this.carX += joyVec.x * 340 * dt;
    } else {
      if (keys["w"] || keys["arrowup"]) speedMult = 1.32;
      if (keys["s"] || keys["arrowdown"]) speedMult = 0.72;
      if (keys["a"] || keys["arrowleft"]) this.carX -= 320 * dt;
      if (keys["d"] || keys["arrowright"]) this.carX += 320 * dt;
    }

    this.carX = Math.max(curRoadLeft + 34, Math.min(curRoadLeft + this.roadWidth - 34, this.carX));

    if (route.median && Math.abs(this.carX - curCenter) < 22) {
      this.carX = this.carX < curCenter ? curCenter - 22 : curCenter + 22;
    }

    const roadSpeed = (this.routeIdx === 2 ? 405 : 370) * speedMult;
    this.roadScroll = (this.roadScroll + roadSpeed * dt) % 240;
    this.progress += (dt * speedMult) / this.duration;

    setHint(`${route.roadName} • ${this.techName} no volante! Desvie dos carros e buracos!`);

    this.spawnTimer -= dt * speedMult;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.44 + Math.random() * 0.4;
      const laneOffsets = [-185, -75, 75, 185];
      const offX = laneOffsets[Math.floor(Math.random() * laneOffsets.length)];
      const roll = Math.random();

      let type = "car";
      if (roll < route.potholeChance) type = "pothole";
      else if (roll < route.potholeChance + 0.22) type = "cone";
      else if (roll < route.potholeChance + 0.22 + route.truckChance) type = "truck";

      this.obstacles.push({
        offX: offX + (Math.random() - 0.5) * 14,
        y: -70,
        w: type === "pothole" ? 36 : type === "cone" ? 28 : type === "truck" ? 48 : 40,
        h: type === "pothole" ? 28 : type === "cone" ? 28 : type === "truck" ? 96 : 66,
        speed: type === "cone" || type === "pothole" ? roadSpeed : offX < 0 ? roadSpeed * 0.56 : roadSpeed * 1.15,
        type,
        color: ["#e63946", "#f4a261", "#457b9d", "#a8dadc"][Math.floor(Math.random() * 4)]
      });
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.y += o.speed * dt;
      const ox = curCenter + o.offX;

      if (
        Math.abs(this.carX - ox) < (36 + o.w) * 0.45 &&
        Math.abs(this.carY - o.y) < (64 + o.h) * 0.45
      ) {
        this.obstacles.splice(i, 1);
        this.shakeTimer = 0.35;
        this.progress = Math.max(0, this.progress - 0.05);
        window.soundFX.hit();
        this.triggerRant(
          o.type === "pothole"
            ? "Pô! Tinha uma cratera no meio da rua!"
            : o.type === "truck"
            ? "Eita! Quase bati nessa carreta!"
            : o.type === "cone"
            ? "Cone largado bem no meio da faixa!"
            : "Ei! Olha por onde anda, motorista!"
        );
        continue;
      }

      if (o.y > 620) this.obstacles.splice(i, 1);
    }

    if (this.progress >= 1) {
      window.soundFX.stopChaseMusic();
      window.soundFX.repair();
      onArrive();
    }
  },

  draw(ctx) {
    const route = this.ROUTES[this.routeIdx] || this.ROUTES[0];
    const curRoadLeft = this.roadBaseLeft + this.roadOffset;
    const curCenter = curRoadLeft + this.roadWidth / 2;

    ctx.save();
    if (this.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    }

    // Laterais (calçada urbana / terra na BR-262)
    ctx.fillStyle = route.sideColor;
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = this.routeIdx === 2 ? "#785a3a" : "#475569";
    ctx.fillRect(curRoadLeft - 24, 0, 24, 540);
    ctx.fillRect(curRoadLeft + this.roadWidth, 0, 24, 540);

    // Pista
    ctx.fillStyle = "#1d2433";
    ctx.fillRect(curRoadLeft, 0, this.roadWidth, 540);

    // Cruzamentos transversais da cidade passando (a cada 240px)
    const crossY = (this.roadScroll * 2) % 480 - 60;
    ctx.fillStyle = "#1d2433";
    ctx.fillRect(0, crossY, 960, 74);
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let cx = curRoadLeft + 16; cx < curRoadLeft + this.roadWidth - 16; cx += 22) {
      ctx.fillRect(cx, crossY + 8, 10, 20);
      ctx.fillRect(cx, crossY + 46, 10, 20);
    }

    // Canteiro central ou faixa dupla
    if (route.median) {
      ctx.fillStyle = route.medianColor;
      ctx.fillRect(curCenter - 8, 0, 16, 540);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.strokeRect(curCenter - 8, -2, 16, 544);
    } else {
      ctx.fillStyle = "#facc15";
      ctx.fillRect(curCenter - 5, 0, 3, 540);
      ctx.fillRect(curCenter + 2, 0, 3, 540);
    }

    // Faixas tracejadas
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    for (let y = -80 + (this.roadScroll % 80); y < 560; y += 80) {
      ctx.fillRect(curCenter - 130, y, 4, 38);
      ctx.fillRect(curCenter + 126, y, 4, 38);
    }

    // Prédios / Lojas nas calçadas laterais dando sensação de cidade
    for (let i = 0; i < 4; i++) {
      const by = ((this.roadScroll * 2 + i * 160) % 640) - 80;
      const bLabel = route.buildings[i % route.buildings.length];
      this.drawSideBuilding(ctx, curRoadLeft - 155, by, 115, 76, bLabel);
      this.drawSideBuilding(ctx, curRoadLeft + this.roadWidth + 40, (by + 70) % 640 - 60, 115, 76, bLabel);
    }

    // Ipês e postes
    for (let y = -80 + (this.roadScroll % 140); y < 580; y += 140) {
      if (route.median) {
        const col = route.ipes[Math.floor(y) % route.ipes.length];
        this.drawIpe(ctx, curCenter, y % 580, col);
      }
      this.drawLamp(ctx, curRoadLeft - 14, (y + 30) % 580);
      this.drawLamp(ctx, curRoadLeft + this.roadWidth + 14, (y + 30) % 580);
    }

    // Placa da avenida/rodovia
    const signIdx = Math.min(route.signs.length - 1, Math.floor(this.progress * route.signs.length));
    this.drawRoadSign(ctx, 845, 110, route.signs[signIdx]);

    // Obstáculos (buracos, cones, carros, caminhões)
    for (const o of this.obstacles) {
      const ox = curCenter + o.offX;
      if (o.type === "pothole") {
        // Buraco no asfalto
        ctx.fillStyle = "#090d14";
        ctx.beginPath();
        ctx.ellipse(ox, o.y, o.w / 2, o.h / 2, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.ellipse(ox - 3, o.y - 2, o.w * 0.25, o.h * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (o.type === "cone") {
        ctx.fillStyle = "#ff9f1c";
        ctx.beginPath();
        ctx.moveTo(ox, o.y - 14);
        ctx.lineTo(ox - 13, o.y + 12);
        ctx.lineTo(ox + 13, o.y + 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.fillRect(ox - 6, o.y - 2, 12, 4);
      } else if (o.type === "truck") {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(ox - o.w / 2 + 5, o.y - o.h / 2 + 5, o.w, o.h);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(ox - o.w / 2, o.y - o.h / 2, o.w, o.h - 24);
        ctx.strokeStyle = "#64748b";
        ctx.strokeRect(ox - o.w / 2, o.y - o.h / 2, o.w, o.h - 24);
        ctx.fillStyle = o.color;
        ctx.fillRect(ox - o.w / 2 + 3, o.y + o.h / 2 - 24, o.w - 6, 24);
        ctx.fillStyle = "#bde0fe";
        ctx.fillRect(ox - o.w / 2 + 7, o.y + o.h / 2 - 12, o.w - 14, 8);
      } else {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(ox - o.w / 2 + 4, o.y - o.h / 2 + 5, o.w, o.h);
        ctx.fillStyle = o.color;
        ctx.fillRect(ox - o.w / 2, o.y - o.h / 2, o.w, o.h);
        ctx.fillStyle = "#bde0fe";
        ctx.fillRect(ox - o.w / 2 + 5, o.y - o.h / 2 + 12, o.w - 10, 14);
      }
    }

    this.drawMSGasVan(ctx, this.carX, this.carY);

    if (this.rantTimer > 0 && this.rantText) {
      ctx.font = "bold 11px Courier New";
      const tw = ctx.measureText(this.rantText).width + 18;
      const bx = Math.max(16, Math.min(944 - tw, this.carX - tw / 2));
      const by = this.carY - 72;
      ctx.fillStyle = "#fff";
      ctx.fillRect(bx, by, tw, 24);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, tw, 24);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.fillText(this.rantText, bx + 9, by + 16);
    }

    // Barra de chegada
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(260, 14, 440, 38);
    ctx.strokeStyle = "#38bdf8";
    ctx.strokeRect(260, 14, 440, 38);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(`${route.roadName} (${Math.min(100, Math.round(this.progress * 100))}%)`, 480, 29);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(280, 36, 400, 9);
    ctx.fillStyle = "#06d6a0";
    ctx.fillRect(280, 36, 400 * Math.min(1, this.progress), 9);

    ctx.restore();
  },

  drawSideBuilding(ctx, x, y, w, h, label) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x + 4, y + 5, w, h);
    ctx.fillStyle = "#2b3a55";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#3a4f73";
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 9px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(label, x + w / 2, y + h / 2 + 3);
  },

  drawRoadSign(ctx, x, y, text) {
    ctx.fillStyle = "#065f46";
    ctx.fillRect(x - 68, y - 16, 136, 32);
    ctx.strokeStyle = "#ecfdf5";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 68, y - 16, 136, 32);
    ctx.fillStyle = "#ecfdf5";
    ctx.font = "bold 10px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y + 4);
  },

  drawIpe(ctx, x, y, flowerColor) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.arc(x + 3, y + 3, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1b4332";
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flowerColor;
    ctx.beginPath();
    ctx.arc(x - 4, y - 3, 6, 0, Math.PI * 2);
    ctx.arc(x + 5, y + 2, 5, 0, Math.PI * 2);
    ctx.fill();
  },

  drawLamp(ctx, x, y) {
    const grad = ctx.createRadialGradient(x, y, 2, x, y, 42);
    grad.addColorStop(0, "rgba(255, 228, 158, 0.3)");
    grad.addColorStop(1, "rgba(255, 228, 158, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  },

  drawMSGasVan(ctx, x, y) {
    const grad = ctx.createLinearGradient(x, y - 34, x, y - 140);
    grad.addColorStop(0, "rgba(255, 243, 176, 0.45)");
    grad.addColorStop(1, "rgba(255, 243, 176, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 34);
    ctx.lineTo(x - 38, y - 140);
    ctx.lineTo(x + 38, y - 140);
    ctx.lineTo(x + 16, y - 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(x - 18, y - 30, 40, 68);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(x - 20, y - 34, 40, 68);
    ctx.fillStyle = "#0077b6";
    ctx.fillRect(x - 20, y - 4, 40, 12);
    ctx.fillStyle = "#06d6a0";
    ctx.fillRect(x - 20, y + 8, 40, 5);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x - 15, y - 24, 30, 14);

    const flash = Math.floor(this.animTime * 12) % 2 === 0;
    ctx.fillStyle = flash ? "#ef4444" : "#3b82f6";
    ctx.fillRect(x - 10, y - 8, 10, 5);
    ctx.fillStyle = flash ? "#3b82f6" : "#ef4444";
    ctx.fillRect(x, y - 8, 10, 5);
  }
};
