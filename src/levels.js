// Mapas amplos (1680x1020) inspirados na geografia real de Campo Grande - MS (estilo retrô bonitinho)
// Terreno urbano contínuo com avenidas reais (retas e diagonais), parques orgânicos, lagos/córregos com pontes e marcos únicos.

window.GAME_LEVELS = [
  {
    id: 1,
    name: "FASE 1: UFMS / PIONEIROS (CAMPO GRANDE)",
    subtitle: "1) Cheque as Estações  2) Feche a Válvula na Av. Costa e Silva  3) Remende!",
    timeLimit: 130,
    worldW: 1680,
    worldH: 1020,
    playerStart: { x: 430, y: 410 },

    // Avenidas reais (asfalto largo; fora delas o técnico está seguro nas calçadas/parques)
    roads: [
      { x1: 80, y1: 520, x2: 1120, y2: 520, w: 92, name: "AV. COSTA E SILVA" },
      { x1: 1120, y1: 520, x2: 1620, y2: 760, w: 88, name: "SAÍDA PIONEIROS" },
      { x1: 520, y1: 60, x2: 520, y2: 960, w: 84, name: "AV. SEN. FILINTO MÜLLER" },
      { x1: 1120, y1: 60, x2: 1120, y2: 960, w: 84, name: "R. RUI BARBOSA / UFMS" },
      { x1: 520, y1: 210, x2: 1120, y2: 210, w: 72, name: "VIA LAGO DO AMOR" }
    ],

    parks: [
      { x: 820, y: 360, rx: 220, ry: 115, color: "#1b3b2b", label: "PARQUE LAGO DO AMOR", trail: true },
      { x: 260, y: 760, rx: 160, ry: 120, color: "#1d3d2f", label: "BOSQUE VILA OLINDA", trail: true }
    ],

    lakes: [
      { x: 850, y: 355, rx: 115, ry: 68, label: "LAGO DO AMOR" }
    ],

    streams: [
      {
        pts: [{ x: 850, y: 355 }, { x: 960, y: 180 }, { x: 1010, y: 20 }],
        w: 24,
        label: "CÓR. BANDEIRA"
      }
    ],

    bridges: [
      { x: 942, y: 210, angle: 0, w: 54, h: 78 }
    ],

    roundabouts: [
      { x: 1120, y: 520, r: 34, label: "ROTATÓRIA COCA-COLA" }
    ],

    landmarks: [
      { type: "oval_stadium", x: 270, y: 260, rx: 125, ry: 90, label: "ESTÁDIO MORENÃO" },
      { type: "office", x: 1360, y: 260, w: 220, h: 140, color: "#332945", roof: "#473a61", label: "CAMPUS UFMS" },
      { type: "industrial", x: 780, y: 780, w: 210, h: 115, tanks: 2, label: "FÁBRICA COCA-COLA" },
      { type: "office", x: 1350, y: 840, w: 170, h: 100, color: "#223047", roof: "#2f4363", label: "BAIRRO PIONEIROS" }
    ],

    trees: [
      { x: 660, y: 300, ipe: "#facc15" }, { x: 695, y: 420, ipe: "#c084fc" },
      { x: 990, y: 425, ipe: "#facc15" }, { x: 430, y: 630, ipe: "#c084fc" },
      { x: 1220, y: 380, ipe: "#facc15" }, { x: 1250, y: 650, ipe: "#facc15" }
    ],

    tramos: [
      {
        id: "A",
        name: "TRAMO A (MORENÃO)",
        color: "#38bdf8",
        station: { x: 445, y: 320, label: "EST. A" },
        valve: { x: 520, y: 320, label: "VALV. A" },
        pipePath: [{ x: 520, y: 160 }, { x: 520, y: 520 }, { x: 220, y: 520 }],
        leakCandidates: [{ x: 520, y: 410 }, { x: 290, y: 520 }]
      },
      {
        id: "B",
        name: "TRAMO B (LAGO DO AMOR)",
        color: "#fb923c",
        station: { x: 790, y: 455, label: "EST. B" },
        valve: { x: 820, y: 520, label: "VALV. B" },
        pipePath: [{ x: 520, y: 520 }, { x: 1120, y: 520 }, { x: 1120, y: 210 }],
        leakCandidates: [{ x: 710, y: 520 }, { x: 980, y: 520 }]
      },
      {
        id: "C",
        name: "TRAMO C (UFMS / PIONEIROS)",
        color: "#c084fc",
        station: { x: 1195, y: 390, label: "EST. C" },
        valve: { x: 1120, y: 340, label: "VALV. C" },
        pipePath: [{ x: 1120, y: 520 }, { x: 1420, y: 665 }, { x: 1120, y: 820 }],
        leakCandidates: [{ x: 1320, y: 615 }, { x: 1120, y: 740 }]
      }
    ],

    npcs: [
      { x: 445, y: 450, name: "Estudante UFMS" },
      { x: 1030, y: 445, name: "Corredor Lago" }
    ],

    cars: [
      { w: 46, h: 22, speed: 175, color: "#e63946", route: [{ x: 100, y: 500 }, { x: 1080, y: 500 }] },
      { w: 46, h: 22, speed: 185, color: "#457b9d", route: [{ x: 1580, y: 735 }, { x: 1140, y: 538 }, { x: 120, y: 538 }] },
      { w: 22, h: 46, speed: 150, color: "#f4a261", route: [{ x: 502, y: 80 }, { x: 502, y: 920 }] },
      { w: 22, h: 46, speed: 160, color: "#a8dadc", route: [{ x: 1138, y: 920 }, { x: 1138, y: 80 }] }
    ],

    hazards: [
      { x: 640, y: 520, r: 16, label: "OBRA" },
      { x: 1120, y: 650, r: 16, label: "FAÍSCA" }
    ]
  },

  {
    id: 2,
    name: "FASE 2: CENTRO / AFONSO PENA (CAMPO GRANDE)",
    subtitle: "Av. Afonso Pena, Obelisco, Praça Ary Coelho e Parque das Nações Indígenas!",
    timeLimit: 125,
    worldW: 1680,
    worldH: 1020,
    playerStart: { x: 350, y: 430 },

    roads: [
      { x1: 60, y1: 520, x2: 1150, y2: 520, w: 102, name: "AV. AFONSO PENA" },
      { x1: 1150, y1: 520, x2: 1620, y2: 340, w: 94, name: "ALTOS DA AFONSO PENA" },
      { x1: 380, y1: 60, x2: 380, y2: 960, w: 76, name: "R. 14 DE JULHO" },
      { x1: 790, y1: 60, x2: 790, y2: 960, w: 78, name: "AV. JOSÉ ANTÔNIO" },
      { x1: 1150, y1: 60, x2: 1150, y2: 960, w: 84, name: "AV. CEARÁ" },
      { x1: 380, y1: 200, x2: 1150, y2: 200, w: 74, name: "AV. MATO GROSSO" }
    ],

    parks: [
      { x: 220, y: 740, rx: 125, ry: 125, color: "#1d3d2f", label: "PRAÇA ARY COELHO", trail: true },
      { x: 1410, y: 690, rx: 215, ry: 185, color: "#183828", label: "PARQUE DAS NAÇÕES INDÍGENAS", trail: true }
    ],

    lakes: [
      { x: 1445, y: 720, rx: 95, ry: 55, label: "LAGO DO PARQUE" }
    ],

    streams: [
      {
        pts: [{ x: 1445, y: 720 }, { x: 1320, y: 540 }, { x: 1290, y: 260 }, { x: 1340, y: 20 }],
        w: 26,
        label: "CÓRREGO PROSA"
      }
    ],

    bridges: [
      { x: 1300, y: 405, angle: -0.35, w: 58, h: 98 }
    ],

    roundabouts: [
      { x: 790, y: 520, r: 28, label: "OBELISCO", obelisk: true }
    ],

    landmarks: [
      { type: "office", x: 185, y: 290, w: 190, h: 125, color: "#223047", roof: "#2f4363", label: "PAÇO MUNICIPAL" },
      { type: "fountain", x: 220, y: 740, r: 34, label: "CHAFARIZ" },
      { type: "office", x: 585, y: 740, w: 200, h: 115, color: "#3d292e", roof: "#573b42", label: "CAMELÓDROMO" },
      { type: "l_building", x: 965, y: 310, w: 210, h: 145, color: "#332945", roof: "#473a61", label: "SHOPPING CG" },
      { type: "office", x: 970, y: 760, w: 180, h: 110, color: "#1e3d38", roof: "#2a5750", label: "SEDE MS GÁS" }
    ],

    trees: [
      { x: 540, y: 520, ipe: "#facc15" }, { x: 640, y: 520, ipe: "#c084fc" },
      { x: 940, y: 520, ipe: "#facc15" }, { x: 1030, y: 520, ipe: "#facc15" },
      { x: 1270, y: 630, ipe: "#c084fc" }, { x: 1520, y: 580, ipe: "#facc15" }
    ],

    tramos: [
      {
        id: "A",
        name: "TRAMO A (ARY COELHO / 14 DE JULHO)",
        color: "#38bdf8",
        station: { x: 315, y: 615, label: "EST. A" },
        valve: { x: 380, y: 660, label: "VALV. A" },
        pipePath: [{ x: 380, y: 240 }, { x: 380, y: 860 }, { x: 180, y: 520 }],
        leakCandidates: [{ x: 380, y: 340 }, { x: 380, y: 780 }]
      },
      {
        id: "B",
        name: "TRAMO B (OBELISCO / AFONSO PENA)",
        color: "#fb923c",
        station: { x: 715, y: 445, label: "EST. B" },
        valve: { x: 650, y: 520, label: "VALV. B" },
        pipePath: [{ x: 420, y: 520 }, { x: 1150, y: 520 }, { x: 790, y: 220 }],
        leakCandidates: [{ x: 520, y: 520 }, { x: 990, y: 520 }]
      },
      {
        id: "C",
        name: "TRAMO C (SHOPPING / PQ. NAÇÕES)",
        color: "#c084fc",
        station: { x: 1215, y: 615, label: "EST. C" },
        valve: { x: 1150, y: 710, label: "VALV. C" },
        pipePath: [{ x: 1150, y: 200 }, { x: 1150, y: 840 }, { x: 1540, y: 370 }],
        leakCandidates: [{ x: 1150, y: 340 }, { x: 1410, y: 420 }]
      }
    ],

    npcs: [
      { x: 295, y: 740, name: "Vendedor" },
      { x: 1220, y: 760, name: "Guarda Parque" }
    ],

    cars: [
      { w: 46, h: 20, speed: 195, color: "#e63946", route: [{ x: 80, y: 496 }, { x: 1130, y: 496 }, { x: 1600, y: 318 }] },
      { w: 46, h: 20, speed: 185, color: "#457b9d", route: [{ x: 1600, y: 365 }, { x: 1160, y: 542 }, { x: 90, y: 542 }] },
      { w: 20, h: 46, speed: 160, color: "#f4a261", route: [{ x: 365, y: 80 }, { x: 365, y: 920 }] },
      { w: 20, h: 46, speed: 170, color: "#a8dadc", route: [{ x: 1168, y: 920 }, { x: 1168, y: 80 }] }
    ],

    hazards: [
      { x: 890, y: 520, r: 15, label: "OBRA" },
      { x: 380, y: 410, r: 15, label: "FAÍSCA" }
    ]
  },

  {
    id: 3,
    name: "FASE 3: INDUBRASIL / BR-262 (CAMPO GRANDE)",
    subtitle: "Rodovia BR-262 em diagonal, Termelétrica, Córrego Imbirussu e Núcleo Industrial!",
    timeLimit: 120,
    worldW: 1680,
    worldH: 1020,
    playerStart: { x: 330, y: 380 },

    roads: [
      { x1: 60, y1: 680, x2: 1620, y2: 300, w: 96, name: "RODOVIA BR-262" },
      { x1: 480, y1: 70, x2: 480, y2: 950, w: 80, name: "AV. DUQUE DE CAXIAS" },
      { x1: 1080, y1: 70, x2: 1080, y2: 950, w: 80, name: "ACESSO INDUBRASIL" },
      { x1: 480, y1: 830, x2: 1080, y2: 830, w: 72, name: "RUA DO TERMINAL" }
    ],

    parks: [
      { x: 1420, y: 760, rx: 190, ry: 140, color: "#1d3528", label: "ÁREA VERDE IMBIRUSSU", trail: false }
    ],

    lakes: [],

    streams: [
      {
        pts: [{ x: 1280, y: 990 }, { x: 1340, y: 780 }, { x: 1420, y: 560 }, { x: 1490, y: 340 }, { x: 1540, y: 40 }],
        w: 32,
        label: "CÓR. IMBIRUSSU"
      }
    ],

    bridges: [
      { x: 1455, y: 315, angle: -0.22, w: 66, h: 98 }
    ],

    roundabouts: [
      { x: 480, y: 580, r: 28, label: "TREVO BR-262" },
      { x: 1080, y: 430, r: 26, label: "TREVO IND." }
    ],

    landmarks: [
      { type: "industrial", x: 240, y: 240, w: 230, h: 135, tanks: 3, label: "TERMELÉTRICA W. ARJONA" },
      { type: "industrial", x: 780, y: 210, w: 230, h: 120, tanks: 2, label: "CARANDÁ PETROQUÍMICA" },
      { type: "office", x: 780, y: 690, w: 210, h: 110, color: "#1e3d38", roof: "#2a5750", label: "ERS-03 INDUBRASIL" },
      { type: "industrial", x: 220, y: 840, w: 220, h: 110, tanks: 2, label: "ERP-01 / DEPÓSITO" }
    ],

    trees: [
      { x: 640, y: 420, ipe: "#facc15" }, { x: 920, y: 370, ipe: "#c084fc" },
      { x: 1220, y: 690, ipe: "#facc15" }, { x: 350, y: 740, ipe: "#facc15" }
    ],

    tramos: [
      {
        id: "A",
        name: "TRAMO A (TERMELÉTRICA)",
        color: "#38bdf8",
        station: { x: 405, y: 380, label: "EST. A" },
        valve: { x: 480, y: 320, label: "VALV. A" },
        pipePath: [{ x: 480, y: 150 }, { x: 480, y: 580 }, { x: 160, y: 655 }],
        leakCandidates: [{ x: 480, y: 440 }, { x: 280, y: 625 }]
      },
      {
        id: "B",
        name: "TRAMO B (CARANDÁ / BR-262)",
        color: "#fb923c",
        station: { x: 780, y: 380, label: "EST. B" },
        valve: { x: 780, y: 505, label: "VALV. B" },
        pipePath: [{ x: 480, y: 580 }, { x: 1080, y: 430 }, { x: 1480, y: 335 }],
        leakCandidates: [{ x: 660, y: 535 }, { x: 920, y: 470 }]
      },
      {
        id: "C",
        name: "TRAMO C (ERS-03 / TERMINAL)",
        color: "#c084fc",
        station: { x: 990, y: 745, label: "EST. C" },
        valve: { x: 1080, y: 670, label: "VALV. C" },
        pipePath: [{ x: 1080, y: 430 }, { x: 1080, y: 830 }, { x: 540, y: 830 }],
        leakCandidates: [{ x: 1080, y: 570 }, { x: 780, y: 830 }]
      }
    ],

    npcs: [
      { x: 405, y: 490, name: "Operador Usina" },
      { x: 995, y: 580, name: "Engenheiro ERS" }
    ],

    cars: [
      { w: 54, h: 24, speed: 220, color: "#e76f51", route: [{ x: 80, y: 655 }, { x: 1580, y: 288 }] },
      { w: 54, h: 24, speed: 210, color: "#2a9d8f", route: [{ x: 1580, y: 325 }, { x: 80, y: 695 }] },
      { w: 22, h: 52, speed: 175, color: "#e9c46a", route: [{ x: 465, y: 90 }, { x: 465, y: 920 }] },
      { w: 22, h: 52, speed: 185, color: "#e63946", route: [{ x: 1098, y: 920 }, { x: 1098, y: 90 }] }
    ],

    hazards: [
      { x: 840, y: 490, r: 16, label: "OBRA" },
      { x: 480, y: 740, r: 16, label: "FAÍSCA" }
    ]
  }
];
