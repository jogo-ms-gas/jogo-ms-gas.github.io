// Cena 2: Mapa Interativo de Campo Grande - MS (estilo jogo!)
// Fluxo: Clicar na região piscando -> Clicar no técnico para enviar -> Escolher qual técnico controlar!

window.DispatchUI = {
  regions: [
    {
      levelIdx: 0,
      name: "UFMS / PIONEIROS",
      tag: "ERS-01 (UFMS)",
      pressure: "1.7 bar ⬇",
      temp: "13°C CRÍTICA",
      mx: 245,
      my: 215
    },
    {
      levelIdx: 1,
      name: "CENTRO / AFONSO PENA",
      tag: "ERP-01 (CENTRO)",
      pressure: "2.1 bar ⬇",
      temp: "15°C QUEDA",
      mx: 185,
      my: 135
    },
    {
      levelIdx: 2,
      name: "INDUBRASIL / BR-262",
      tag: "ERS-03 (INDUBRASIL)",
      pressure: "1.4 bar ⬇",
      temp: "11°C CRÍTICA",
      mx: 62,
      my: 162
    }
  ],

  techs: [
    { key: "mateus", label: "MATEUS", img: "assets/mateus_sprite.png", quote: "Mateus na escuta! Já tô ligando a viatura!" },
    { key: "sergio", label: "SERGIO", img: "assets/sergio_sprite.png", quote: "Sergio pronto! Gorro firme e pé na estrada!" },
    { key: "ademir", label: "ADEMIR", img: "assets/ademir_sprite.png", quote: "Ademir na área! Só ajeitar o chapéu e partiu!" },
    { key: "joao", label: "JOÃO", img: "assets/joao_sprite.png", quote: "João saindo agora! Detector já tá na mão!" },
    { key: "elvis", label: "ELVIS", img: "assets/elvis_sprite.png", quote: "Elvis indo pra lá! Deixa comigo!" },
    { key: "raul", label: "RAUL", img: "assets/raul_sprite.png", quote: "Raul a caminho! Chapéu preto e ferramenta no jeito!" },
    { key: "gustavo", label: "GUSTAVO", img: "assets/gustavo_sprite.png", quote: "Gustavo na área! Cabeça cheia de ideia pra achar esse gás!" },
    { key: "raissa", label: "RAISSA", img: "assets/raissa_sprite.png", quote: "Raissa indo pra lá! Já tô com o detector na mão!" },
    { key: "gomes", label: "GOMES", img: "assets/gomes_sprite.png", quote: "Gomes na escuta! Partiu resolver essa pressão!" },
    { key: "malu", label: "MALU", img: "assets/malu_sprite.png", quote: "Malu na área! Só terminar o café na caneca e partiu!" },
    { key: "augusto", label: "AUGUSTO", img: "assets/augusto_sprite.png", quote: "Augusto na linha! Bora achar esse vazamento!" },
    { key: "fernando", label: "FERNANDO", img: "assets/fernando_sprite.png", quote: "Fernando na área! De óculos escuro e echarpe roxa no estilo!" },
    { key: "gabira", label: "GABIRA", img: "assets/gabira_sprite.png", quote: "Gabira pronto! Barba firme e chave na mão!" },
    { key: "eduardo", label: "EDUARDO", img: "assets/eduardo_sprite.png", quote: "Eduardo na escuta! Partiu resolver essa rede!" },
    { key: "claudenis", label: "CLAUDENIS", img: "assets/claudenis_sprite.png", quote: "Claudenis chegando! Pode deixar comigo!" }
  ],

  selectedRegionIdx: 0,
  assignments: [null, null, null], // techKey por região
  chosenControlIdx: 0,

  open(onDispatch) {
    this.selectedRegionIdx = 0;
    this.assignments = [null, null, null];
    this.chosenControlIdx = 0;

    const panel = document.getElementById("dispatchOverlay");
    const errEl = document.getElementById("dispatchError");
    const btn = document.getElementById("dispatchBtn");
    errEl.textContent = "";

    this.render();
    panel.classList.remove("hidden");

    btn.onclick = () => {
      if (this.assignments.some((a) => !a)) {
        errEl.textContent = "Mande 1 técnico para cada uma das 3 regiões piscando no mapa!";
        return;
      }
      panel.classList.add("hidden");
      onDispatch(this.assignments.slice(), this.chosenControlIdx);
    };
  },

  render() {
    const mapPinsEl = document.getElementById("cgMapPins");
    const techGridEl = document.getElementById("dispatchTechGrid");
    const summaryEl = document.getElementById("dispatchSummary");
    const errEl = document.getElementById("dispatchError");

    mapPinsEl.innerHTML = "";
    this.regions.forEach((reg, idx) => {
      const assignedKey = this.assignments[idx];
      const assignedTech = this.techs.find((t) => t.key === assignedKey);
      const isSelected = this.selectedRegionIdx === idx;

      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = `map-pin ${assignedKey ? "assigned" : "alert-pulse"} ${isSelected ? "selected" : ""}`;
      pin.style.left = `${(reg.mx / 340) * 100}%`;
      pin.style.top = `${(reg.my / 270) * 100}%`;

      pin.innerHTML = `
        <span class="pin-dot"></span>
        <span class="pin-label">
          <strong>${reg.name}</strong>
          <small>${assignedTech ? `🚐 ${assignedTech.label}` : `${reg.pressure} | ${reg.temp}`}</small>
        </span>
      `;

      pin.onclick = () => {
        this.selectedRegionIdx = idx;
        errEl.textContent = "";
        this.render();
      };
      mapPinsEl.appendChild(pin);
    });

    techGridEl.innerHTML = "";
    this.techs.forEach((tech) => {
      const usedInIdx = this.assignments.indexOf(tech.key);
      const isAssignedHere = usedInIdx === this.selectedRegionIdx;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `tech-mini-card ${isAssignedHere ? "selected" : usedInIdx >= 0 ? "busy" : ""}`;
      card.innerHTML = `
        <img src="${tech.img}" alt="${tech.label}">
        <span>${tech.label}</span>
        ${usedInIdx >= 0 ? `<small class="tech-tag">Região ${usedInIdx + 1}</small>` : "<small class='tech-tag'>Livre</small>"}
      `;

      card.onclick = () => {
        errEl.textContent = tech.quote;
        errEl.style.color = "#06d6a0";
        if (usedInIdx >= 0 && usedInIdx !== this.selectedRegionIdx) {
          this.assignments[usedInIdx] = null;
        }
        this.assignments[this.selectedRegionIdx] = tech.key;
        const nextEmpty = this.assignments.findIndex((a) => !a);
        if (nextEmpty >= 0) this.selectedRegionIdx = nextEmpty;
        this.render();
      };
      techGridEl.appendChild(card);
    });

    // Escolha de qual técnico/região controlar primeiro
    summaryEl.innerHTML = "";
    this.regions.forEach((reg, idx) => {
      const assignedKey = this.assignments[idx];
      const tech = this.techs.find((t) => t.key === assignedKey);
      const isControl = this.chosenControlIdx === idx;

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `control-choice ${isControl ? "active" : ""}`;
      pill.disabled = !tech;
      pill.innerHTML = tech
        ? `${isControl ? "🎮 CONTROLAR:" : "Controlar"} <strong>${tech.label}</strong> (${reg.name.split("/")[0].trim()})`
        : `Região ${idx + 1}: Aguardando técnico...`;

      pill.onclick = () => {
        this.chosenControlIdx = idx;
        this.render();
      };
      summaryEl.appendChild(pill);
    });
  }
};
