// Tasks estilo Among Us voltadas para a área de gás (MS Gás)

window.RegionPuzzles = {
  isOpen: false,

  POOL: [
    "wires", "filter", "sliders", "keypad", "sequence",
    "leak_spray", "odorant", "bolts", "breakers", "telemetry", "valve_wheel",
    "sensor_zero", "pipe_weld", "gauge_match", "battery_swap"
  ],

  pickRandomTypes(count) {
    const shuffled = this.POOL.slice().sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  },

  open(taskType, stationLabel, onSolved) {
    this.isOpen = true;
    const overlay = document.getElementById("puzzleOverlay");
    const titleEl = document.getElementById("puzzleTitle");
    const descEl = document.getElementById("puzzleDesc");
    const bodyEl = document.getElementById("puzzleBody");
    const statusEl = document.getElementById("puzzleStatus");

    statusEl.textContent = "";
    bodyEl.innerHTML = "";
    overlay.classList.remove("hidden");

    const finish = (msg) => {
      statusEl.textContent = msg || "Tarefa concluída!";
      window.soundFX.repair();
      setTimeout(() => {
        this.isOpen = false;
        overlay.classList.add("hidden");
        onSolved();
      }, 450);
    };

    if (taskType === "wires") {
      this.renderWires(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "filter") {
      this.renderFilter(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "sliders") {
      this.renderSliders(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "keypad") {
      this.renderKeypad(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "leak_spray") {
      this.renderLeakSpray(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "odorant") {
      this.renderOdorant(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "bolts") {
      this.renderBolts(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "breakers") {
      this.renderBreakers(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "telemetry") {
      this.renderTelemetry(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "valve_wheel") {
      this.renderValveWheel(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "sensor_zero") {
      this.renderSensorZero(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "pipe_weld") {
      this.renderPipeWeld(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "gauge_match") {
      this.renderGaugeMatch(stationLabel, titleEl, descEl, bodyEl, finish);
    } else if (taskType === "battery_swap") {
      this.renderBatterySwap(stationLabel, titleEl, descEl, bodyEl, finish);
    } else {
      this.renderSequence(stationLabel, titleEl, descEl, bodyEl, statusEl, finish);
    }
  },

  renderWires(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • LIGAR FIOS DO SENSOR`;
    descEl.textContent = "Clique em um fio da ESQUERDA e depois no terminal da mesma cor na DIREITA!";

    const colors = [
      { id: "red", hex: "#ef4444", name: "VERM" },
      { id: "blue", hex: "#38bdf8", name: "AZUL" },
      { id: "yellow", hex: "#facc15", name: "AMAR" },
      { id: "green", hex: "#22c55e", name: "VERD" }
    ];
    const leftOrder = colors.slice().sort(() => Math.random() - 0.5);
    const rightOrder = colors.slice().sort(() => Math.random() - 0.5);

    let selectedLeft = null;
    const connected = new Set();

    const wrap = document.createElement("div");
    wrap.className = "wires-wrap";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 360 180");
    svg.setAttribute("class", "wires-svg");

    const leftCol = document.createElement("div");
    leftCol.className = "wires-col";
    const rightCol = document.createElement("div");
    rightCol.className = "wires-col";

    const drawLines = () => {
      svg.innerHTML = "";
      connected.forEach((cid) => {
        const li = leftOrder.findIndex((c) => c.id === cid);
        const ri = rightOrder.findIndex((c) => c.id === cid);
        const col = colors.find((c) => c.id === cid);
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", "10");
        line.setAttribute("y1", String(22 + li * 45));
        line.setAttribute("x2", "350");
        line.setAttribute("y2", String(22 + ri * 45));
        line.setAttribute("stroke", col.hex);
        line.setAttribute("stroke-width", "6");
        line.setAttribute("stroke-linecap", "round");
        svg.appendChild(line);
      });
    };

    leftOrder.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "wire-node";
      b.style.background = c.hex;
      b.textContent = c.name;
      b.onclick = () => {
        if (connected.has(c.id)) return;
        leftCol.querySelectorAll(".wire-node").forEach((n) => n.classList.remove("sel"));
        b.classList.add("sel");
        selectedLeft = c.id;
        window.soundFX.playTone(500, 0.05, "triangle", 0.06);
      };
      leftCol.appendChild(b);
    });

    rightOrder.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "wire-node";
      b.style.background = c.hex;
      b.textContent = c.name;
      b.onclick = () => {
        if (!selectedLeft) return;
        if (selectedLeft === c.id) {
          connected.add(c.id);
          selectedLeft = null;
          leftCol.querySelectorAll(".wire-node").forEach((n) => n.classList.remove("sel"));
          b.classList.add("done");
          drawLines();
          window.soundFX.playTone(720, 0.09, "sine", 0.08);
          if (connected.size === colors.length) {
            finish("Fiação do sensor energizada!");
          }
        } else {
          window.soundFX.hit();
        }
      };
      rightCol.appendChild(b);
    });

    wrap.appendChild(leftCol);
    wrap.appendChild(svg);
    wrap.appendChild(rightCol);
    bodyEl.appendChild(wrap);
  },

  renderFilter(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • LIMPAR FILTRO DE GÁS`;
    descEl.textContent = "Clique em todas as manchas de ferrugem e sujeira para desobstruir o filtro!";

    const chamber = document.createElement("div");
    chamber.className = "filter-chamber";
    const total = 7;
    let remaining = total;

    for (let i = 0; i < total; i++) {
      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = "rust-spot";
      spot.style.left = `${14 + ((i * 29) % 68)}%`;
      spot.style.top = `${16 + ((i * 37) % 64)}%`;
      spot.textContent = "☁";
      spot.onclick = () => {
        if (spot.classList.contains("cleaned")) return;
        spot.classList.add("cleaned");
        remaining -= 1;
        window.soundFX.playTone(620 + (total - remaining) * 60, 0.07, "triangle", 0.07);
        if (remaining === 0) {
          finish("Filtro limpo! Fluxo de gás liberado!");
        }
      };
      chamber.appendChild(spot);
    }

    bodyEl.appendChild(chamber);
  },

  renderSliders(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • CALIBRAR VÁLVULAS`;
    descEl.textContent = "Deixe os 4 reguladores na faixa VERDE (entre 45 e 55)!";

    const box = document.createElement("div");
    box.className = "sliders-box";
    const vals = [15, 85, 20, 80];

    const checkAll = () => {
      if (vals.every((v) => v >= 45 && v <= 55)) {
        finish("Válvulas calibradas na pressão ideal!");
      }
    };

    vals.forEach((initVal, idx) => {
      const row = document.createElement("div");
      row.className = "slider-row";

      const lbl = document.createElement("span");
      lbl.textContent = `V${idx + 1}`;
      const valSpan = document.createElement("strong");
      valSpan.textContent = String(initVal);

      const input = document.createElement("input");
      input.type = "range";
      input.min = "0";
      input.max = "100";
      input.value = String(initVal);
      input.className = "gas-slider";

      input.oninput = () => {
        const v = Number(input.value);
        vals[idx] = v;
        valSpan.textContent = String(v);
        const ok = v >= 45 && v <= 55;
        valSpan.className = ok ? "ok" : "";
        if (ok) window.soundFX.playTone(700, 0.04, "sine", 0.05);
        checkAll();
      };

      row.appendChild(lbl);
      row.appendChild(input);
      row.appendChild(valSpan);
      box.appendChild(row);
    });

    bodyEl.appendChild(box);
  },

  renderKeypad(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • CÓDIGO SCADAFlex`;
    const code = String(1000 + Math.floor(Math.random() * 8999));
    descEl.textContent = "Digite no teclado o código de acesso anotado na etiqueta amarela!";

    let typed = "";
    const wrap = document.createElement("div");
    wrap.className = "keypad-wrap";

    const note = document.createElement("div");
    note.className = "keypad-note";
    note.innerHTML = `<small>ETIQUETA:</small><strong>${code}</strong>`;

    const padSide = document.createElement("div");
    padSide.className = "keypad-side";

    const screen = document.createElement("div");
    screen.className = "keypad-screen";
    screen.textContent = "----";

    const grid = document.createElement("div");
    grid.className = "keypad-grid";

    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "✓"].forEach((key) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "kp-btn";
      b.textContent = key;
      b.onclick = () => {
        if (key === "C") {
          typed = "";
          screen.textContent = "----";
          return;
        }
        if (key === "✓") {
          if (typed === code) {
            finish("Acesso SCADAFlex liberado!");
          } else {
            typed = "";
            screen.textContent = "ERRO";
            window.soundFX.hit();
          }
          return;
        }
        if (typed.length < 4) {
          typed += key;
          screen.textContent = typed.padEnd(4, "-");
          window.soundFX.playTone(540, 0.05, "square", 0.04);
          if (typed === code) {
            finish("Acesso SCADAFlex liberado!");
          }
        }
      };
      grid.appendChild(b);
    });

    padSide.appendChild(screen);
    padSide.appendChild(grid);
    wrap.appendChild(note);
    wrap.appendChild(padSide);
    bodyEl.appendChild(wrap);
  },

  renderSequence(stationLabel, titleEl, descEl, bodyEl, statusEl, finish) {
    titleEl.textContent = `${stationLabel} • PAINEL DE SEGURANÇA`;
    descEl.textContent = "Observe as luzes piscarem e clique na mesma ordem!";

    const colors = [
      { id: 0, name: "AZUL", cls: "seq-blue", freq: 440 },
      { id: 1, name: "AMARELO", cls: "seq-yellow", freq: 587 },
      { id: 2, name: "VERDE", cls: "seq-green", freq: 740 }
    ];
    const seq = [0, 1, 2, Math.floor(Math.random() * 3)];
    let step = 0;
    let locked = true;

    const row = document.createElement("div");
    row.className = "puzzle-seq-row";
    const btns = colors.map((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `seq-btn ${c.cls}`;
      b.textContent = c.name;
      b.onclick = () => {
        if (locked) return;
        window.soundFX.playTone(c.freq, 0.1, "sine", 0.09);
        if (c.id === seq[step]) {
          step += 1;
          b.classList.add("flash");
          setTimeout(() => b.classList.remove("flash"), 200);
          if (step >= seq.length) {
            locked = true;
            finish("Painel de segurança liberado!");
          }
        } else {
          step = 0;
          window.soundFX.hit();
          statusEl.textContent = "Sequência errada! Observe novamente...";
          playSeq();
        }
      };
      row.appendChild(b);
      return b;
    });

    const playSeq = () => {
      locked = true;
      step = 0;
      seq.forEach((cid, idx) => {
        setTimeout(() => {
          btns[cid].classList.add("flash");
          window.soundFX.playTone(colors[cid].freq, 0.14, "sine", 0.08);
          setTimeout(() => btns[cid].classList.remove("flash"), 280);
          if (idx === seq.length - 1) {
            setTimeout(() => {
              locked = false;
              statusEl.textContent = "Sua vez! Repita a sequência.";
            }, 340);
          }
        }, 420 * (idx + 1));
      });
    };

    bodyEl.appendChild(row);
    playSeq();
  },

  renderLeakSpray(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • TESTE DA ESPUMA NA JUNTA`;
    descEl.textContent = "Clique nos 5 pontos da solda do tubo para aplicar espuma detectora!";

    const pipe = document.createElement("div");
    pipe.className = "spray-pipe";
    let leftCount = 5;

    for (let i = 0; i < 5; i++) {
      const pt = document.createElement("button");
      pt.type = "button";
      pt.className = "spray-spot";
      pt.style.left = `${12 + i * 19}%`;
      pt.textContent = "🔍";
      pt.onclick = () => {
        if (pt.classList.contains("checked")) return;
        pt.classList.add("checked");
        pt.textContent = "🫧";
        leftCount -= 1;
        window.soundFX.playTone(580 + (5 - leftCount) * 70, 0.08, "sine", 0.07);
        if (leftCount === 0) finish("Junta inspecionada com espuma!");
      };
      pipe.appendChild(pt);
    }
    bodyEl.appendChild(pipe);
  },

  renderOdorant(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • DOSAR ODORIZANTE`;
    descEl.textContent = "Clique em INJETAR para deixar o nível dentro da faixa VERDE (65% a 85%)!";

    let level = 15;
    const wrap = document.createElement("div");
    wrap.className = "odorant-wrap";

    const tank = document.createElement("div");
    tank.className = "odorant-tank";
    const zone = document.createElement("div");
    zone.className = "odorant-zone";
    const fill = document.createElement("div");
    fill.className = "odorant-fill";
    fill.style.height = `${level}%`;

    tank.appendChild(fill);
    tank.appendChild(zone);

    const side = document.createElement("div");
    side.className = "odorant-side";
    const pctLbl = document.createElement("div");
    pctLbl.className = "odorant-pct";
    pctLbl.textContent = `${level}%`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "reg-btn";
    btn.textContent = "+ INJETAR 15%";
    btn.onclick = () => {
      level += 15;
      if (level > 100) level = 10;
      fill.style.height = `${level}%`;
      pctLbl.textContent = `${level}%`;
      window.soundFX.playTone(420 + level * 4, 0.08, "triangle", 0.07);
      if (level >= 65 && level <= 85) {
        finish("Nível de odorizante calibrado!");
      }
    };

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "kp-btn";
    resetBtn.textContent = "DRENAR";
    resetBtn.onclick = () => {
      level = 15;
      fill.style.height = `${level}%`;
      pctLbl.textContent = `${level}%`;
    };

    side.appendChild(pctLbl);
    side.appendChild(btn);
    side.appendChild(resetBtn);
    wrap.appendChild(tank);
    wrap.appendChild(side);
    bodyEl.appendChild(wrap);
  },

  renderBolts(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • APERTAR FLANGE EM CRUZ`;
    descEl.textContent = "Aperte os 4 parafusos na ordem correta: 1 ➜ 2 ➜ 3 ➜ 4!";

    const flange = document.createElement("div");
    flange.className = "flange-box";
    const order = [
      { n: 1, x: 50, y: 18 },
      { n: 3, x: 82, y: 50 },
      { n: 2, x: 50, y: 82 },
      { n: 4, x: 18, y: 50 }
    ];
    let nextNum = 1;

    order.forEach((b) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bolt-btn";
      btn.style.left = `${b.x}%`;
      btn.style.top = `${b.y}%`;
      btn.textContent = String(b.n);
      btn.onclick = () => {
        if (b.n === nextNum) {
          btn.classList.add("tight");
          nextNum += 1;
          window.soundFX.playTone(500 + nextNum * 80, 0.08, "square", 0.06);
          if (nextNum > 4) finish("Flange apertada com torque seguro!");
        } else if (!btn.classList.contains("tight")) {
          window.soundFX.hit();
        }
      };
      flange.appendChild(btn);
    });
    bodyEl.appendChild(flange);
  },

  renderBreakers(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • QUADRO ELÉTRICO DA ESTAÇÃO`;
    descEl.textContent = "Ligue todos os 5 disjuntores de telemetria para ON (verde)!";

    const states = [false, true, false, false, true].sort(() => Math.random() - 0.5);
    if (states.every(Boolean)) states[0] = false;

    const row = document.createElement("div");
    row.className = "breakers-row";

    const draw = () => {
      row.innerHTML = "";
      states.forEach((on, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `breaker-btn ${on ? "on" : ""}`;
        b.innerHTML = `<small>CH${idx + 1}</small><strong>${on ? "ON" : "OFF"}</strong>`;
        b.onclick = () => {
          states[idx] = !states[idx];
          window.soundFX.playTone(states[idx] ? 680 : 320, 0.06, "square", 0.05);
          draw();
          if (states.every(Boolean)) finish("Telemetria energizada!");
        };
        row.appendChild(b);
      });
    };
    draw();
    bodyEl.appendChild(row);
  },

  renderTelemetry(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • SINTONIZAR RÁDIO CGR`;
    const targetFreq = 140 + Math.floor(Math.random() * 5) * 10;
    let curFreq = 110;
    descEl.textContent = `Sintonize o rádio exatamente em ${targetFreq} MHz para enviar os dados à CGR!`;

    const box = document.createElement("div");
    box.className = "puzzle-reg-box";

    const render = () => {
      const ok = curFreq === targetFreq;
      box.innerHTML = `
        <div class="reg-readout">
          <span>ALVO: <strong>${targetFreq} MHz</strong></span>
          <span>SINAL: <strong class="${ok ? "ok" : ""}">${curFreq} MHz</strong></span>
        </div>
        <input type="range" min="100" max="200" step="5" value="${curFreq}" class="gas-slider" style="width:100%">
      `;
      const slider = box.querySelector("input");
      slider.oninput = () => {
        curFreq = Number(slider.value);
        box.querySelectorAll("strong")[1].textContent = `${curFreq} MHz`;
        if (curFreq === targetFreq) {
          box.querySelectorAll("strong")[1].className = "ok";
          finish("Sinal sincronizado com a CGR!");
        }
      };
    };
    render();
    bodyEl.appendChild(box);
  },

  renderValveWheel(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • GIRAR VOLANTE DE PURGA`;
    descEl.textContent = "Clique no volante 5 vezes para completar a purga da linha!";

    let turns = 0;
    const wrap = document.createElement("div");
    wrap.className = "wheel-wrap";

    const wheel = document.createElement("button");
    wheel.type = "button";
    wheel.className = "wheel-btn";
    wheel.textContent = "☸";

    const lbl = document.createElement("div");
    lbl.className = "wheel-lbl";
    lbl.textContent = "0 / 5 voltas";

    wheel.onclick = () => {
      turns += 1;
      wheel.style.transform = `rotate(${turns * 72}deg)`;
      lbl.textContent = `${turns} / 5 voltas`;
      window.soundFX.playTone(400 + turns * 70, 0.08, "triangle", 0.07);
      if (turns >= 5) {
        wheel.disabled = true;
        finish("Purga concluída com sucesso!");
      }
    };

    wrap.appendChild(wheel);
    wrap.appendChild(lbl);
    bodyEl.appendChild(wrap);
  },

  renderSensorZero(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • ZERAR SENSOR DE GÁS`;
    descEl.textContent = "Clique em TRAVAR quando a leitura oscilante passar pela faixa VERDE (-5 a +5)!";

    let val = -40;
    let dir = 1;
    const box = document.createElement("div");
    box.className = "puzzle-reg-box";
    box.innerHTML = `
      <div class="reg-readout">
        <span>FAIXA SEGURA: <strong>-5 a +5</strong></span>
        <span>LEITURA: <strong id="szVal">-40</strong></span>
      </div>
      <button type="button" class="primary-btn" id="szBtn">TRAVAR SENSOR</button>
    `;
    bodyEl.appendChild(box);

    const valEl = box.querySelector("#szVal");
    const timer = setInterval(() => {
      if (!this.isOpen) { clearInterval(timer); return; }
      val += dir * 4;
      if (val >= 45) { val = 45; dir = -1; }
      if (val <= -45) { val = -45; dir = 1; }
      valEl.textContent = (val > 0 ? "+" : "") + val;
      valEl.className = Math.abs(val) <= 5 ? "ok" : "";
    }, 45);

    box.querySelector("#szBtn").onclick = () => {
      if (Math.abs(val) <= 5) {
        clearInterval(timer);
        finish("Sensor zerado e calibrado!");
      } else {
        window.soundFX.hit();
      }
    };
  },

  renderPipeWeld(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • SOLDAR JUNTA DO CANO`;
    descEl.textContent = "Clique nos 4 pontos de solda quente (⚡) ao longo da junta para vedar!";

    const pipe = document.createElement("div");
    pipe.className = "spray-pipe";
    let left = 4;

    for (let i = 0; i < 4; i++) {
      const pt = document.createElement("button");
      pt.type = "button";
      pt.className = "spray-spot";
      pt.style.left = `${16 + i * 22}%`;
      pt.textContent = "⚡";
      pt.onclick = () => {
        if (pt.classList.contains("checked")) return;
        pt.classList.add("checked");
        pt.textContent = "🔥";
        left -= 1;
        window.soundFX.playTone(460 + (4 - left) * 90, 0.09, "sawtooth", 0.05);
        if (left === 0) finish("Solda da tubulação reforçada!");
      };
      pipe.appendChild(pt);
    }
    bodyEl.appendChild(pipe);
  },

  renderGaugeMatch(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • IGUALAR MANÔMETROS`;
    descEl.textContent = "Ajuste a SAÍDA para ficar exatamente igual à pressão de ENTRADA!";

    const target = [2.5, 3.0, 3.5, 4.0][Math.floor(Math.random() * 4)];
    let outVal = 1.0;
    const box = document.createElement("div");
    box.className = "puzzle-reg-box";

    const render = () => {
      const ok = outVal === target;
      box.innerHTML = `
        <div class="reg-readout">
          <span>ENTRADA: <strong>${target.toFixed(1)} bar</strong></span>
          <span>SAÍDA: <strong class="${ok ? "ok" : ""}">${outVal.toFixed(1)} bar</strong></span>
        </div>
        <div class="reg-btns">
          <button type="button" class="reg-btn" id="gmMinus">- 0.5</button>
          <button type="button" class="reg-btn" id="gmPlus">+ 0.5</button>
        </div>
      `;
      box.querySelector("#gmMinus").onclick = () => {
        outVal = Math.max(0.5, Math.round((outVal - 0.5) * 10) / 10);
        window.soundFX.playTone(390, 0.06, "triangle", 0.05);
        render();
        if (outVal === target) finish("Manômetros equalizados!");
      };
      box.querySelector("#gmPlus").onclick = () => {
        outVal = Math.min(5.5, Math.round((outVal + 0.5) * 10) / 10);
        window.soundFX.playTone(540, 0.06, "triangle", 0.05);
        render();
        if (outVal === target) finish("Manômetros equalizados!");
      };
    };
    render();
    bodyEl.appendChild(box);
  },

  renderBatterySwap(stationLabel, titleEl, descEl, bodyEl, finish) {
    titleEl.textContent = `${stationLabel} • TROCAR BATERIA DO MEDIDOR`;
    descEl.textContent = "1) Clique na bateria FRACA (vermelha) para remover  2) Clique na NOVA (verde)!";

    let removed = false;
    const wrap = document.createElement("div");
    wrap.className = "breakers-row";

    const oldBat = document.createElement("button");
    oldBat.type = "button";
    oldBat.className = "breaker-btn";
    oldBat.innerHTML = "<small>ATUAL</small><strong>🔋 5%</strong>";

    const newBat = document.createElement("button");
    newBat.type = "button";
    newBat.className = "breaker-btn on";
    newBat.style.opacity = "0.45";
    newBat.innerHTML = "<small>NOVA</small><strong>🔋 100%</strong>";

    oldBat.onclick = () => {
      if (removed) return;
      removed = true;
      oldBat.style.opacity = "0.2";
      oldBat.innerHTML = "<small>VAZIO</small><strong>--</strong>";
      newBat.style.opacity = "1";
      window.soundFX.playTone(420, 0.08, "sine", 0.07);
    };

    newBat.onclick = () => {
      if (!removed) {
        window.soundFX.hit();
        return;
      }
      finish("Bateria nova encaixada!");
    };

    wrap.appendChild(oldBat);
    wrap.appendChild(newBat);
    bodyEl.appendChild(wrap);
  }
};
