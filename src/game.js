(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  let viewScale = 1;
  let dpr = 1;

  function resizeCanvasToWrapper() {
    const wrap = canvas.parentElement;
    if (!wrap || wrap.clientHeight <= 0 || wrap.clientWidth <= 0) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const cssW = wrap.clientWidth;
    const cssH = wrap.clientHeight;
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const isPortrait = cssH > cssW;
    viewScale = isPortrait
      ? Math.max(0.65, Math.min(1.0, cssW / 560))
      : Math.max(0.75, Math.min(1.1, Math.min(cssW / 900, cssH / 460)));
  }
  window.addEventListener("resize", resizeCanvasToWrapper);
  window.addEventListener("orientationchange", () => setTimeout(resizeCanvasToWrapper, 120));
  if (typeof ResizeObserver !== "undefined" && canvas.parentElement) {
    new ResizeObserver(resizeCanvasToWrapper).observe(canvas.parentElement);
  }
  resizeCanvasToWrapper();

  // HUD
  const heartsEl = document.getElementById("hearts");
  const stageTitleEl = document.getElementById("stageTitle");
  const progressFillEl = document.getElementById("progressFill");
  const stopEls = document.querySelectorAll(".stop");
  const ppmBarEl = document.getElementById("ppmBar");
  const ppmValueEl = document.getElementById("ppmValue");
  const timerValueEl = document.getElementById("timerValue");
  const muteBtn = document.getElementById("muteBtn");
  const touchToggleBtn = document.getElementById("touchToggleBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const statusHintEl = document.getElementById("statusHint");
  const zoneBadgeEl = document.getElementById("zoneBadge");

  const touchControlsEl = document.getElementById("touchControls");
  const joyZoneEl = document.getElementById("joyZone");
  const joyBaseEl = document.getElementById("joyBase");
  const joyStickEl = document.getElementById("joyStick");
  const touchActionBtn = document.getElementById("touchActionBtn");
  const touchJumpBtn = document.getElementById("touchJumpBtn");
  const touchAct2Btn = document.getElementById("touchAct2Btn");

  const step1El = document.getElementById("step1");
  const step2El = document.getElementById("step2");
  const step3El = document.getElementById("step3");

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayDesc = document.getElementById("overlayDesc");
  const overlayBtn = document.getElementById("overlayBtn");
  const menuModeStep = document.getElementById("menuModeStep");
  const menuCharStep = document.getElementById("menuCharStep");
  const modeCards = document.querySelectorAll(".mode-card");
  const backToModeBtn = document.getElementById("backToModeBtn");
  const selectedModeLabel = document.getElementById("selectedModeLabel");
  const botPickerEl = document.getElementById("botPicker");
  const pickP1SlotBtn = document.getElementById("pickP1SlotBtn");
  const pickP2SlotBtn = document.getElementById("pickP2SlotBtn");
  const pickTargetHint = document.getElementById("pickTargetHint");
  const randomRivalBtn = document.getElementById("randomRivalBtn");
  const playSelectedModeBtn = document.getElementById("playSelectedModeBtn");
  const controlsGridEl = document.getElementById("controlsGrid");
  const stageClearRowEl = document.getElementById("stageClearRow");
  const vsP1Img = document.getElementById("vsP1Img");
  const vsP1Name = document.getElementById("vsP1Name");
  const vsP2Img = document.getElementById("vsP2Img");
  const vsP2Name = document.getElementById("vsP2Name");
  const charSelectorEl = document.getElementById("charSelector");
  const charCards = document.querySelectorAll(".char-card");

  // Celular do técnico
  const phoneToast = document.getElementById("phoneToast");
  const phoneBossImg = document.getElementById("phoneBossImg");
  const phoneSender = document.getElementById("phoneSender");
  const phoneMsg = document.getElementById("phoneMsg");
  let phoneHideTimer = null;

  // Banner de chegada, Diálogo RPG e Manômetro
  const regionBanner = document.getElementById("regionBanner");
  const regionBannerTitle = document.getElementById("regionBannerTitle");
  const regionBannerTech = document.getElementById("regionBannerTech");
  let bannerTimer = null;

  const dialogueBox = document.getElementById("dialogueBox");
  const dialogueImg = document.getElementById("dialogueImg");
  const dialogueName = document.getElementById("dialogueName");
  const dialogueText = document.getElementById("dialogueText");
  let dialogueQueue = [];
  let dialogueActive = false;
  let dialogueFullText = "";
  let dialogueCharIdx = 0;
  let dialoguePitch = 340;
  let dialogueTimer = null;

  let touchEnabled = (("ontouchstart" in window) || navigator.maxTouchPoints > 0) && window.innerWidth <= 1180;

  const gaugeOverlay = document.getElementById("gaugeOverlay");
  const gaugeNeedle = document.getElementById("gaugeNeedle");
  const gaugeHitsEl = document.getElementById("gaugeHits");
  const gaugeBtn = document.getElementById("gaugeBtn");
  let gaugeActive = false;
  let gaugePos = 50;
  let gaugeDir = 1;
  let gaugeHits = 0;

  // Sprites dos 9 personagens
  const CHARACTERS = {
    andre: { name: "ANDRÉ", src: "assets/andre_sprite.png", img: new Image(), loaded: false, isBoss: true },
    valdir: { name: "VALDIR", src: "assets/valdir_sprite.png", img: new Image(), loaded: false, isBoss: true },
    felipe: { name: "FELIPE", src: "assets/felipe_sprite.png", img: new Image(), loaded: false, isBoss: true },
    mateus: { name: "MATEUS", src: "assets/mateus_sprite.png", img: new Image(), loaded: false },
    sergio: { name: "SERGIO", src: "assets/sergio_sprite.png", img: new Image(), loaded: false },
    ademir: { name: "ADEMIR", src: "assets/ademir_sprite.png", img: new Image(), loaded: false },
    joao: { name: "JOÃO", src: "assets/joao_sprite.png", img: new Image(), loaded: false },
    elvis: { name: "ELVIS", src: "assets/elvis_sprite.png", img: new Image(), loaded: false },
    raul: { name: "RAUL", src: "assets/raul_sprite.png", img: new Image(), loaded: false },
    gustavo: { name: "GUSTAVO", src: "assets/gustavo_sprite.png", img: new Image(), loaded: false },
    raissa: { name: "RAISSA", src: "assets/raissa_sprite.png", img: new Image(), loaded: false },
    gomes: { name: "GOMES", src: "assets/gomes_sprite.png", img: new Image(), loaded: false },
    malu: { name: "MALU", src: "assets/malu_sprite.png", img: new Image(), loaded: false },
    augusto: { name: "AUGUSTO", src: "assets/augusto_sprite.png", img: new Image(), loaded: false },
    fernando: { name: "FERNANDO", src: "assets/fernando_sprite.png", img: new Image(), loaded: false },
    gabira: { name: "GABIRA", src: "assets/gabira_sprite.png", img: new Image(), loaded: false },
    eduardo: { name: "EDUARDO", src: "assets/eduardo_sprite.png", img: new Image(), loaded: false },
    claudenis: { name: "CLAUDENIS", src: "assets/claudenis_sprite.png", img: new Image(), loaded: false },
    gilmar: { name: "GILMAR", src: "assets/gilmar_sprite.png", img: new Image(), loaded: false },
    joao_praia: { name: "JOÃO PRAIA", src: "assets/joao_praia_sprite.png", img: new Image(), loaded: false }
  };

  Object.values(CHARACTERS).forEach((ch) => {
    ch.img.onload = () => {
      ch.loaded = true;
    };
    ch.img.src = ch.src;
  });

  let selectedCharKey = "andre";
  let bossKey = "andre";
  let storyMode = true;
  let dispatchQueue = [];
  let dispatchQueuePos = 0;
  let realLeakRegionIdx = 0;
  let dispatchedTechs = ["mateus", "sergio", "ademir"];

  let selectedMode = "STORY"; // STORY | QUICK | FIGHT | SOCCER
  let selectedBotKey = "random";
  let activePickSlot = "p1"; // "p1" | "p2"

  const MODE_META = {
    STORY: { label: "🏢 MODO HISTÓRIA (SALA CGR)", play: "▶ INICIAR MODO HISTÓRIA!", needsRival: false },
    QUICK: { label: "🚐 IR DIRETO A CAMPO", play: "▶ IR PARA CAMPO GRANDE!", needsRival: false },
    FIGHT: { label: "🥊 LUTA 1v1 (ARENA MS GÁS)", play: "▶ JOGAR LUTA 1v1!", needsRival: true },
    SOCCER: { label: "⚽ FUTEBOL CABEÇUDO", play: "▶ JOGAR FUTEBOL!", needsRival: true },
    FOOTVOLLEY: { label: "🏐 FUTEVÔLEI NA AREIA", play: "▶ JOGAR FUTEVÔLEI!", needsRival: true }
  };

  function openModeStep() {
    menuModeStep.classList.remove("hidden");
    menuCharStep.classList.add("hidden");
    stageClearRowEl.style.display = "none";
    controlsGridEl.style.display = "";
  }

  function openCharStep(mode) {
    selectedMode = mode;
    const meta = MODE_META[mode] || MODE_META.STORY;
    selectedModeLabel.textContent = meta.label;
    playSelectedModeBtn.textContent = meta.play;
    botPickerEl.classList.toggle("hidden", !meta.needsRival);
    activePickSlot = "p1";
    menuModeStep.classList.add("hidden");
    menuCharStep.classList.remove("hidden");
    stageClearRowEl.style.display = "none";
    updateBotPickerUI();
  }

  function updateBotPickerUI() {
    const p1 = CHARACTERS[selectedCharKey];
    if (p1 && vsP1Img && vsP1Name) {
      vsP1Img.src = p1.src;
      vsP1Name.textContent = p1.name;
    }
    if (vsP2Img && vsP2Name) {
      if (selectedBotKey === "random" || !CHARACTERS[selectedBotKey]) {
        vsP2Img.src = "assets/valdir_sprite.png";
        vsP2Name.textContent = "🎲 ALEATÓRIO";
      } else {
        vsP2Img.src = CHARACTERS[selectedBotKey].src;
        vsP2Name.textContent = CHARACTERS[selectedBotKey].name;
      }
    }
    if (pickP1SlotBtn && pickP2SlotBtn) {
      pickP1SlotBtn.classList.toggle("active", activePickSlot === "p1");
      pickP2SlotBtn.classList.toggle("active", activePickSlot === "p2");
    }
    if (pickTargetHint) {
      pickTargetHint.innerHTML = activePickSlot === "p1"
        ? "Selecionando <strong>VOCÊ (P1)</strong> — clique em um personagem abaixo:"
        : "Selecionando <strong>RIVAL (BOT)</strong> — clique em um personagem abaixo:";
    }
    const showRivalBorder = MODE_META[selectedMode]?.needsRival;
    charCards.forEach((c) => {
      c.classList.toggle("selected", c.dataset.char === selectedCharKey);
      c.classList.toggle("rival-selected", Boolean(showRivalBorder && c.dataset.char === selectedBotKey));
    });
  }

  charCards.forEach((card) => {
    card.addEventListener("click", () => {
      const key = card.dataset.char;
      if (MODE_META[selectedMode]?.needsRival && activePickSlot === "p2") {
        selectedBotKey = key;
      } else {
        selectedCharKey = key;
        player.name = CHARACTERS[selectedCharKey].name;
        if (MODE_META[selectedMode]?.needsRival && activePickSlot === "p1") {
          activePickSlot = "p2";
        }
      }
      updateBotPickerUI();
    });
  });

  updateBotPickerUI();

  // Textura de terreno urbano (calçada/solo de Campo Grande)
  const groundPattern = (() => {
    const off = document.createElement("canvas");
    off.width = 64;
    off.height = 64;
    const octx = off.getContext("2d");
    octx.fillStyle = "#2b3545";
    octx.fillRect(0, 0, 64, 64);
    octx.strokeStyle = "rgba(255,255,255,0.035)";
    octx.strokeRect(0, 0, 32, 32);
    octx.strokeRect(32, 32, 32, 32);
    return ctx.createPattern(off, "repeat");
  })();

  const STATE = {
    MENU: "MENU",
    CGR: "CGR",
    DISPATCH: "DISPATCH",
    DRIVE: "DRIVE",
    PLAYING: "PLAYING",
    FIGHT: "FIGHT",
    SOCCER: "SOCCER",
    FOOTVOLLEY: "FOOTVOLLEY",
    STAGE_CLEAR: "STAGE_CLEAR",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY"
  };

  const MAX_HEARTS = 5;
  const DETECT_MAX_DIST = 620;
  const INTERACT_RADIUS = 40;
  const NPC_RADIUS = 68;

  let gameState = STATE.MENU;
  let currentLevelIdx = 0;
  let hearts = MAX_HEARTS;
  let totalRunTime = 0;
  let timeLeft = 130;
  let invulnTimer = 0;
  let beepTimer = 0;
  let scanTickTimer = 0;
  let animTime = 0;
  let lastTimestamp = 0;

  let camX = 0;
  let camY = 0;

  let activeLevel = null;
  let tramos = [];
  let regionTasks = [];
  let leakTramo = null;
  let leakPoint = { x: 0, y: 0 };
  let cars = [];
  let particles = [];

  let activeTarget = null;
  let interactProgress = 0;

  const player = {
    x: 430,
    y: 410,
    r: 13,
    speed: 215,
    facing: 1,
    moving: false,
    stepPhase: 0,
    onSidewalk: true,
    name: "ANDRÉ"
  };

  const keys = {};

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }

    if (k === "m") {
      toggleMute();
    } else if (k === "f") {
      toggleFullscreen();
    } else if (dialogueActive && (k === " " || k === "enter")) {
      advanceDialogue();
    } else if (gaugeActive && k === " ") {
      tryGaugeHit();
    } else if (k === "r" && gameState !== STATE.MENU) {
      if (storyMode) startStoryMode();
      else startQuickMode();
    } else if (k === "enter" && (gameState === STATE.MENU || gameState === STATE.STAGE_CLEAR || gameState === STATE.GAME_OVER || gameState === STATE.VICTORY)) {
      handleOverlayAction();
    }
  });

  dialogueBox.addEventListener("click", advanceDialogue);
  gaugeBtn.addEventListener("click", tryGaugeHit);

  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  muteBtn.addEventListener("click", (e) => { toggleMute(); e.currentTarget.blur(); });
  touchToggleBtn.addEventListener("click", (e) => {
    touchEnabled = !touchEnabled;
    updateTouchVisibility();
    e.currentTarget.blur();
  });
  fullscreenBtn.addEventListener("click", (e) => { toggleFullscreen(); e.currentTarget.blur(); });

  window.addEventListener("touchstart", () => {
    if (!touchEnabled) {
      touchEnabled = true;
      updateTouchVisibility();
    }
  }, { passive: true });

  function updateTouchVisibility() {
    const isArcade = gameState === STATE.FIGHT || gameState === STATE.SOCCER || gameState === STATE.FOOTVOLLEY;
    const inPlayable = gameState === STATE.CGR || gameState === STATE.DRIVE || gameState === STATE.PLAYING || isArcade;
    touchControlsEl.classList.toggle("hidden", !(touchEnabled && inPlayable));

    touchJumpBtn.classList.toggle("hidden", !isArcade);
    touchAct2Btn.classList.toggle("hidden", !isArcade);

    if (window.NetLobby && window.NetLobby.roomCode && (gameState === STATE.FIGHT || gameState === STATE.SOCCER || gameState === STATE.FOOTVOLLEY || coopRole)) {
      zoneBadgeEl.textContent = window.NetLobby.getTransportLabel();
    }

    if (gameState === STATE.FIGHT) {
      touchActionBtn.innerHTML = "SOCO<br><small>ESPAÇO</small>";
      touchAct2Btn.textContent = "CHUTE";
    } else if (gameState === STATE.SOCCER) {
      touchActionBtn.innerHTML = "CHUTE<br><small>GOL!</small>";
      touchAct2Btn.textContent = "ALTO";
    } else if (gameState === STATE.FOOTVOLLEY) {
      touchActionBtn.innerHTML = "TOQUE<br><small>ALTO</small>";
      touchAct2Btn.textContent = "ATAQUE";
    } else {
      touchActionBtn.innerHTML = "AGIR<br><small>ESPAÇO</small>";
    }
  }

  // Joystick Flutuante Analógico 360° (Touch nativo + fallback Mouse)
  let joyTouchId = null;
  let joyMouseDown = false;
  let joyCenterX = 0;
  let joyCenterY = 0;
  const joyVec = { active: false, x: 0, y: 0 };

  function startJoyAt(clientX, clientY) {
    const zoneRect = joyZoneEl.getBoundingClientRect();
    const baseSize = joyBaseEl.offsetWidth || 108;
    joyCenterX = clientX;
    joyCenterY = clientY;
    joyBaseEl.style.bottom = "auto";
    joyBaseEl.style.left = `${clientX - zoneRect.left - baseSize / 2}px`;
    joyBaseEl.style.top = `${clientY - zoneRect.top - baseSize / 2}px`;
    joyBaseEl.classList.add("active");
    moveJoyTo(clientX, clientY);
  }

  function moveJoyTo(clientX, clientY) {
    const maxR = (joyBaseEl.offsetWidth || 108) * 0.42;
    let dx = clientX - joyCenterX;
    let dy = clientY - joyCenterY;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyStickEl.style.transform = `translate(${dx}px, ${dy}px)`;

    const norm = Math.min(1, dist / maxR);
    if (norm < 0.08) {
      joyVec.active = false;
      joyVec.x = 0;
      joyVec.y = 0;
    } else {
      joyVec.active = true;
      joyVec.x = dx / maxR;
      joyVec.y = dy / maxR;
    }
  }

  function resetJoy() {
    joyTouchId = null;
    joyMouseDown = false;
    joyVec.active = false;
    joyVec.x = 0;
    joyVec.y = 0;
    joyBaseEl.classList.remove("active");
    joyBaseEl.style.left = "22px";
    joyBaseEl.style.bottom = "22px";
    joyBaseEl.style.top = "auto";
    joyStickEl.style.transform = "translate(0px, 0px)";
  }

  joyZoneEl.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if (joyTouchId !== null) return;
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    startJoyAt(t.clientX, t.clientY);
  }, { passive: false });

  joyZoneEl.addEventListener("touchmove", (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        moveJoyTo(t.clientX, t.clientY);
        break;
      }
    }
  }, { passive: false });

  joyZoneEl.addEventListener("touchend", (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        resetJoy();
        break;
      }
    }
  }, { passive: false });
  joyZoneEl.addEventListener("touchcancel", resetJoy, { passive: false });

  // Fallback Mouse (para testar com 📱 no PC)
  joyZoneEl.addEventListener("mousedown", (e) => {
    joyMouseDown = true;
    startJoyAt(e.clientX, e.clientY);
  });
  window.addEventListener("mousemove", (e) => {
    if (joyMouseDown) moveJoyTo(e.clientX, e.clientY);
  });
  window.addEventListener("mouseup", () => {
    if (joyMouseDown) resetJoy();
  });

  const arcadeExtraInput = { act1: false, act2: false, jump: false, act1Buf: 0, act2Buf: 0, jumpBuf: 0 };

  // Botão AGIR / SOCO / CHUTE (Touch nativo + Mouse)
  function pressAction(e) {
    if (e) e.preventDefault();
    window.soundFX.ensureContext();
    touchActionBtn.classList.add("pressed");
    if (dialogueActive) {
      advanceDialogue();
      return;
    }
    if (gaugeActive) {
      tryGaugeHit();
      return;
    }
    if (gameState === STATE.FIGHT || gameState === STATE.SOCCER || gameState === STATE.FOOTVOLLEY) {
      arcadeExtraInput.act1 = true;
      arcadeExtraInput.act1Buf = 0.14;
    }
    keys[" "] = true;
  }

  function releaseAction(e) {
    if (e) e.preventDefault();
    touchActionBtn.classList.remove("pressed");
    keys[" "] = false;
  }

  touchActionBtn.addEventListener("touchstart", pressAction, { passive: false });
  touchActionBtn.addEventListener("touchend", releaseAction, { passive: false });
  touchActionBtn.addEventListener("touchcancel", releaseAction, { passive: false });
  touchActionBtn.addEventListener("mousedown", pressAction);
  touchActionBtn.addEventListener("mouseup", releaseAction);

  const bindSubBtn = (btn, field, bufField) => {
    const down = (e) => {
      if (e) e.preventDefault();
      window.soundFX.ensureContext();
      btn.classList.add("pressed");
      arcadeExtraInput[field] = true;
      arcadeExtraInput[bufField] = 0.14;
    };
    const up = (e) => {
      if (e) e.preventDefault();
      btn.classList.remove("pressed");
    };
    btn.addEventListener("touchstart", down, { passive: false });
    btn.addEventListener("touchend", up, { passive: false });
    btn.addEventListener("touchcancel", up, { passive: false });
    btn.addEventListener("mousedown", down);
    btn.addEventListener("mouseup", up);
  };
  bindSubBtn(touchJumpBtn, "jump", "jumpBuf");
  bindSubBtn(touchAct2Btn, "act2", "act2Buf");
  overlayBtn.addEventListener("click", (e) => { e.currentTarget.blur(); handleOverlayAction(); });
  modeCards.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.dataset.mode) return;
      window.soundFX.ensureContext();
      openCharStep(btn.dataset.mode);
    });
  });
  backToModeBtn.addEventListener("click", () => openModeStep());
  pickP1SlotBtn.addEventListener("click", () => {
    activePickSlot = "p1";
    updateBotPickerUI();
  });
  pickP2SlotBtn.addEventListener("click", () => {
    activePickSlot = "p2";
    updateBotPickerUI();
  });
  randomRivalBtn.addEventListener("click", () => {
    selectedBotKey = "random";
    activePickSlot = "p2";
    updateBotPickerUI();
  });
  playSelectedModeBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    window.soundFX.ensureContext();
    if (selectedMode === "STORY") startStoryMode();
    else if (selectedMode === "QUICK") startQuickMode();
    else if (selectedMode === "FIGHT") startArcadeMode("FIGHT");
    else if (selectedMode === "SOCCER") startArcadeMode("SOCCER");
    else if (selectedMode === "FOOTVOLLEY") startArcadeMode("FOOTVOLLEY");
  });

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function toggleMute() {
    const muted = window.soundFX.toggleMute();
    muteBtn.textContent = muted ? "🔇" : "🔊";
  }

  function showPhoneMessage(msg, durationMs = 6000) {
    if (!storyMode) return;
    const boss = CHARACTERS[bossKey] || CHARACTERS.andre;
    phoneBossImg.src = boss.src;
    phoneSender.textContent = `${boss.name} (GERÊNCIA)`;
    phoneMsg.textContent = msg;
    phoneToast.classList.remove("hidden");
    window.soundFX.phonePing();

    if (phoneHideTimer) clearTimeout(phoneHideTimer);
    phoneHideTimer = setTimeout(() => {
      phoneToast.classList.add("hidden");
    }, durationMs);
  }

  function hidePhone() {
    phoneToast.classList.add("hidden");
    if (phoneHideTimer) clearTimeout(phoneHideTimer);
  }

  function showDialogueQueue(items) {
    resetJoy();
    releaseAction();
    dialogueQueue = items.slice();
    dialogueActive = true;
    advanceDialogue();
  }

  function advanceDialogue() {
    if (!dialogueActive) return;

    // Se ainda está digitando a fala atual, completa na hora no primeiro clique/Espaço
    if (dialogueTimer && dialogueCharIdx < dialogueFullText.length) {
      clearInterval(dialogueTimer);
      dialogueTimer = null;
      dialogueCharIdx = dialogueFullText.length;
      dialogueText.textContent = dialogueFullText;
      return;
    }

    const next = dialogueQueue.shift();
    if (!next) {
      dialogueActive = false;
      dialogueBox.classList.add("hidden");
      return;
    }

    const ch = CHARACTERS[next.charKey] || CHARACTERS.andre;
    dialogueImg.src = ch.src;
    dialogueName.textContent = next.title || ch.name;
    dialogueFullText = next.text;
    dialogueCharIdx = 0;
    dialoguePitch = next.pitch || 340;
    dialogueText.textContent = "";
    dialogueBox.classList.remove("hidden");

    if (dialogueTimer) clearInterval(dialogueTimer);
    dialogueTimer = setInterval(() => {
      dialogueCharIdx += 1;
      dialogueText.textContent = dialogueFullText.slice(0, dialogueCharIdx);
      if (dialogueCharIdx % 2 === 1 && dialogueFullText[dialogueCharIdx - 1] !== " ") {
        window.soundFX.voiceBlip(dialoguePitch);
      }
      if (dialogueCharIdx >= dialogueFullText.length) {
        clearInterval(dialogueTimer);
        dialogueTimer = null;
      }
    }, 26);
  }

  function showRegionBanner(title, techName) {
    regionBannerTitle.textContent = title;
    regionBannerTech.textContent = `Técnico em campo: ${techName}`;
    regionBanner.classList.remove("hidden");
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      regionBanner.classList.add("hidden");
    }, 3400);
  }

  function openGaugeMinigame() {
    resetJoy();
    releaseAction();
    gaugeActive = true;
    gaugePos = 10;
    gaugeDir = 1;
    gaugeHits = 0;
    gaugeHitsEl.textContent = "0";
    gaugeOverlay.classList.remove("hidden");
  }

  function closeGaugeMinigame() {
    gaugeActive = false;
    gaugeOverlay.classList.add("hidden");
  }

  function tryGaugeHit() {
    if (!gaugeActive) return;
    if (gaugePos >= 38 && gaugePos <= 62) {
      gaugeHits += 1;
      gaugeHitsEl.textContent = String(gaugeHits);
      window.soundFX.playTone(780, 0.12, "triangle", 0.1);
      if (gaugeHits >= 2) {
        closeGaugeMinigame();
        completeStage();
      }
    } else {
      window.soundFX.hit();
    }
  }

  function handleOverlayAction() {
    window.soundFX.ensureContext();
    if (gameState === STATE.MENU || gameState === STATE.GAME_OVER || gameState === STATE.VICTORY) {
      startStoryMode();
    } else if (gameState === STATE.STAGE_CLEAR) {
      if (storyMode) {
        dispatchQueuePos += 1;
        startDriveToLevel(dispatchQueue[dispatchQueuePos]);
      } else {
        loadLevel(currentLevelIdx + 1);
        gameState = STATE.PLAYING;
        overlay.classList.add("hidden");
      }
    }
  }

  function startStoryMode() {
    storyMode = true;
    hearts = MAX_HEARTS;
    totalRunTime = 0;
    currentLevelIdx = 0;
    realLeakRegionIdx = Math.floor(Math.random() * 3);
    bossKey = CHARACTERS[selectedCharKey].isBoss ? selectedCharKey : "andre";
    hidePhone();
    closeGaugeMinigame();
    window.soundFX.stopChaseMusic();

    window.CGRScene.init(bossKey);
    gameState = STATE.CGR;
    overlay.classList.add("hidden");
    updateTouchVisibility();
    stageTitleEl.textContent = "ATO 1: SALA DA GERÊNCIA (CGR MS GÁS)";
    zoneBadgeEl.textContent = "SALA CGR";
    zoneBadgeEl.className = "zone-badge safe";

    showDialogueQueue([
      {
        charKey: "malu",
        title: "MALU (CGR)",
        pitch: 510,
        text: "Bom dia! Passei um cafezinho fresco ali na mesa da CGR, tá um cheiro bom!"
      },
      {
        charKey: "gomes",
        title: "GOMES (OPERAÇÃO)",
        pitch: 270,
        text: "Por aqui nas 6 TVs tá tudo estável em Campo Grande... por enquanto!"
      },
      {
        charKey: bossKey,
        title: `${CHARACTERS[bossKey].name} (GERÊNCIA)`,
        pitch: 320,
        text: "Beleza! Vou lá pegar uma xícara desse café antes de revisar as estações."
      }
    ]);
  }

  function resolveBotKey() {
    if (selectedBotKey !== "random" && CHARACTERS[selectedBotKey]) return selectedBotKey;
    const pool = Object.keys(CHARACTERS).filter((k) => k !== selectedCharKey);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  let coopRole = null; // null | "host" | "guest"
  const coopPartner = { x: 0, y: 0, facing: 1, moving: false, stepPhase: 0, key: "valdir", name: "P2" };
  const coopGuestInput = { mx: 0, my: 0, act1: false, ts: 0 };

  function startArcadeMode(mode, onlineRoom = null) {
    storyMode = false;
    coopRole = null;
    hidePhone();
    closeGaugeMinigame();
    window.soundFX.stopChaseMusic();

    const p1Key = onlineRoom ? onlineRoom.host.key : selectedCharKey;
    const p2Key = onlineRoom ? onlineRoom.guest.key : resolveBotKey();
    const netRole = onlineRoom ? window.NetLobby.role : null;

    if (mode === "COOP_FIELD") {
      selectedCharKey = p1Key;
      player.name = CHARACTERS[p1Key]?.name || "P1";
      hearts = MAX_HEARTS;
      totalRunTime = 0;
      loadLevel(0);
      coopRole = netRole;
      coopPartner.key = p2Key;
      coopPartner.name = CHARACTERS[p2Key]?.name || "P2";
      coopPartner.x = player.x + 36;
      coopPartner.y = player.y;
      coopPartner.facing = 1;
      coopPartner.moving = false;
      gameState = STATE.PLAYING;
      stageTitleEl.textContent = `🚐 COOP CAMPO GRANDE: ${player.name} & ${coopPartner.name}`;
      statusHintEl.textContent = "Achem o vazamento juntos! P1 e P2 no mesmo mapa!";
    } else if (mode === "FIGHT") {
      window.FightMode.init(p1Key, p2Key, CHARACTERS, netRole);
      gameState = STATE.FIGHT;
      stageTitleEl.textContent = `🥊 LUTA 1v1: ${CHARACTERS[p1Key]?.name || "P1"} vs ${CHARACTERS[p2Key]?.name || "P2"}`;
      zoneBadgeEl.textContent = netRole ? "ONLINE LUTA" : "ARENA LUTA";
      statusHintEl.textContent = "A/D Mover • W Pular • ESPAÇO Soco • E Chute!";
    } else if (mode === "SOCCER") {
      window.SoccerMode.init(p1Key, p2Key, CHARACTERS, netRole);
      gameState = STATE.SOCCER;
      stageTitleEl.textContent = `⚽ FUTEBOL CABEÇUDO: ${CHARACTERS[p1Key]?.name || "P1"} vs ${CHARACTERS[p2Key]?.name || "P2"}`;
      zoneBadgeEl.textContent = netRole ? "ONLINE FUTEBOL" : "CAMPINHO MS GÁS";
      statusHintEl.textContent = "A/D Mover • W Pular • ESPAÇO Chutar • E Chute Alto!";
    } else {
      window.FootvolleyMode.init(p1Key, p2Key, CHARACTERS, netRole);
      gameState = STATE.FOOTVOLLEY;
      stageTitleEl.textContent = `🏐 FUTEVÔLEI: ${CHARACTERS[p1Key]?.name || "P1"} vs ${CHARACTERS[p2Key]?.name || "P2"}`;
      zoneBadgeEl.textContent = netRole ? "ONLINE FUTEVÔLEI" : "QUADRA DE AREIA";
      statusHintEl.textContent = "A/D Mover • W Pular • ESPAÇO Levantada • E Ataque/Bicicleta!";
    }
    overlay.classList.add("hidden");
    const onlineOv = document.getElementById("onlineOverlay");
    if (onlineOv) onlineOv.classList.add("hidden");
    updateTouchVisibility();
  }

  // ===== LOBBY DE SALAS ONLINE (1v1) =====
  (() => {
    const onlineOverlay = document.getElementById("onlineOverlay");
    const openOnlineLobbyBtn = document.getElementById("openOnlineLobbyBtn");
    const closeOnlineBtn = document.getElementById("closeOnlineBtn");
    const onlineTabs = document.querySelectorAll(".online-tab");
    const onlineCharGrid = document.getElementById("onlineCharGrid");
    const onlineSelectedCharName = document.getElementById("onlineSelectedCharName");
    const onlineJoinPane = document.getElementById("onlineJoinPane");
    const onlineCreatePane = document.getElementById("onlineCreatePane");
    const onlineWaitPane = document.getElementById("onlineWaitPane");
    const joinCodeInput = document.getElementById("joinCodeInput");
    const joinPassInput = document.getElementById("joinPassInput");
    const joinByCodeBtn = document.getElementById("joinByCodeBtn");
    const refreshRoomsBtn = document.getElementById("refreshRoomsBtn");
    const onlineRoomsList = document.getElementById("onlineRoomsList");
    const createRoomName = document.getElementById("createRoomName");
    const createRoomMode = document.getElementById("createRoomMode");
    const createRoomVis = document.getElementById("createRoomVis");
    const createRoomPass = document.getElementById("createRoomPass");
    const createRoomBtn = document.getElementById("createRoomBtn");
    const waitRoomName = document.getElementById("waitRoomName");
    const waitRoomCode = document.getElementById("waitRoomCode");
    const waitRoomMeta = document.getElementById("waitRoomMeta");
    const waitP1Img = document.getElementById("waitP1Img");
    const waitP1Name = document.getElementById("waitP1Name");
    const waitP2Img = document.getElementById("waitP2Img");
    const waitP2Name = document.getElementById("waitP2Name");
    const startOnlineMatchBtn = document.getElementById("startOnlineMatchBtn");
    const leaveRoomBtn = document.getElementById("leaveRoomBtn");
    const onlineError = document.getElementById("onlineError");

    if (!onlineOverlay || !window.NetLobby) return;

    let onlineCharKey = selectedCharKey;
    function renderOnlineCharGrid() {
      if (!onlineCharGrid) return;
      onlineCharGrid.innerHTML = "";
      Object.entries(CHARACTERS).forEach(([k, ch]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `online-char-card${k === onlineCharKey ? " selected" : ""}`;
        btn.innerHTML = `<img src="${ch.src}" alt="${ch.name}"><span>${ch.name}</span>`;
        btn.addEventListener("click", () => {
          onlineCharKey = k;
          if (onlineSelectedCharName) onlineSelectedCharName.textContent = ch.name;
          onlineCharGrid.querySelectorAll(".online-char-card").forEach((c) => c.classList.remove("selected"));
          btn.classList.add("selected");
        });
        onlineCharGrid.appendChild(btn);
      });
      if (onlineSelectedCharName && CHARACTERS[onlineCharKey]) {
        onlineSelectedCharName.textContent = CHARACTERS[onlineCharKey].name;
      }
    }
    renderOnlineCharGrid();

    const MODE_NAMES = {
      FIGHT: "🥊 Luta 1v1",
      SOCCER: "⚽ Futebol",
      FOOTVOLLEY: "🏐 Futevôlei",
      COOP_FIELD: "🚐 Campo Grande (Coop 2P)"
    };
    let pollTimer = null;

    function showTab(tab) {
      onlineError.textContent = "";
      onlineTabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
      onlineJoinPane.classList.toggle("hidden", tab !== "join");
      onlineCreatePane.classList.toggle("hidden", tab !== "create");
      onlineWaitPane.classList.add("hidden");
      document.getElementById("onlineTabs").classList.remove("hidden");
      document.querySelector(".online-char-row").classList.remove("hidden");
    }

    function renderWaitRoom(room) {
      if (!room) {
        onlineError.textContent = "A sala foi encerrada pelo criador.";
        showTab("join");
        loadRooms();
        return;
      }
      onlineError.textContent = "";
      onlineJoinPane.classList.add("hidden");
      onlineCreatePane.classList.add("hidden");
      onlineWaitPane.classList.remove("hidden");
      document.getElementById("onlineTabs").classList.add("hidden");
      document.querySelector(".online-char-row").classList.add("hidden");

      waitRoomName.textContent = room.name;
      waitRoomCode.textContent = `CÓDIGO: ${room.code}`;
      const visText = room.isPublic ? "🌐 Pública" : "🔒 Privada";
      const passText = room.hasPassword ? " • 🔑 Com senha" : " • Sem senha";
      const count = room.guest ? "2/2" : "1/2";
      waitRoomMeta.textContent = `${MODE_NAMES[room.mode] || room.mode} • ${visText}${passText} • ${count}`;

      const p1 = CHARACTERS[room.host.key];
      waitP1Img.src = p1 ? p1.src : "assets/andre_sprite.png";
      waitP1Name.textContent = room.host.name;

      if (room.guest) {
        const p2 = CHARACTERS[room.guest.key];
        waitP2Img.src = p2 ? p2.src : "assets/valdir_sprite.png";
        waitP2Name.textContent = room.guest.name;
      } else {
        waitP2Img.src = "assets/valdir_sprite.png";
        waitP2Name.textContent = "Aguardando jogador...";
      }

      const canStart = window.NetLobby.role === "host" && Boolean(room.guest);
      startOnlineMatchBtn.classList.toggle("hidden", !canStart);
      const waitModeRow = document.getElementById("waitModeRow");
      const waitModeSelect = document.getElementById("waitModeSelect");
      if (waitModeRow && waitModeSelect) {
        waitModeRow.classList.toggle("hidden", window.NetLobby.role !== "host");
        waitModeSelect.value = room.mode;
      }
    }

    const waitModeSelectEl = document.getElementById("waitModeSelect");
    if (waitModeSelectEl) {
      waitModeSelectEl.addEventListener("change", async () => {
        if (window.NetLobby.role === "host") {
          await window.NetLobby.changeRoomMode(waitModeSelectEl.value);
          if (window.NetLobby.roomData) renderWaitRoom(window.NetLobby.roomData);
        }
      });
    }

    window.returnOnlineToWaitRoom = async (resultMsg = "") => {
      resetJoy();
      releaseAction();
      coopRole = null;
      gameState = STATE.MENU;
      updateTouchVisibility();
      const banner = document.getElementById("waitResultBanner");
      if (banner) banner.textContent = resultMsg;
      if (window.NetLobby.role === "host") {
        await window.NetLobby.returnToLobby();
      }
      if (window.NetLobby.roomData) {
        onlineOverlay.classList.remove("hidden");
        overlay.classList.add("hidden");
        renderWaitRoom(window.NetLobby.roomData);
      } else {
        showOverlay("SALA ENCERRADA", "A sala não está mais ativa.", "VOLTAR AO MENU", true);
      }
    };

    async function loadRooms() {
      try {
        const rooms = await window.NetLobby.listPublicRooms();
        onlineRoomsList.innerHTML = "";
        if (!rooms.length) {
          onlineRoomsList.innerHTML = '<div class="online-empty">Nenhuma sala pública aberta agora. Crie uma!</div>';
          return;
        }
        rooms.forEach((r) => {
          const row = document.createElement("div");
          row.className = "room-row";
          const full = Boolean(r.guest);
          const lock = r.hasPassword ? "🔒 " : "";
          row.innerHTML = `
            <div>
              <strong>${lock}${r.name} (#${r.code})</strong>
              <small>${MODE_NAMES[r.mode] || r.mode} • Host: ${r.host?.name || "?"} • ${full ? "2/2 CHEIA" : "1/2 ABERTA"}</small>
            </div>
            <button class="primary-btn" type="button" ${full ? "disabled" : ""}>${full ? "CHEIA" : "ENTRAR"}</button>
          `;
          row.querySelector("button").addEventListener("click", async () => {
            let pass = "";
            if (r.hasPassword) {
              pass = window.prompt(`Digite a senha da sala "${r.name}":`) || "";
            }
            try {
              const key = onlineCharKey;
              const joined = await window.NetLobby.joinRoom({
                code: r.code,
                password: pass,
                guestKey: key,
                guestName: CHARACTERS[key].name
              });
              renderWaitRoom(joined);
            } catch (err) {
              onlineError.textContent = err.message;
            }
          });
          onlineRoomsList.appendChild(row);
        });
      } catch (_) {
        onlineRoomsList.innerHTML = '<div class="online-empty">Erro ao buscar salas. Tente atualizar.</div>';
      }
    }

    window.NetLobby.onRoomUpdate = (room) => {
      if (!room) {
        if (gameState === STATE.FIGHT || gameState === STATE.SOCCER || gameState === STATE.FOOTVOLLEY || coopRole) {
          coopRole = null;
          gameState = STATE.MENU;
          showOverlay("SALA ENCERRADA", "O criador da sala saiu da partida.", "VOLTAR AO MENU", true);
        } else {
          renderWaitRoom(null);
        }
        return;
      }
      const inLobbyOrEnd = gameState === STATE.MENU || gameState === STATE.VICTORY || gameState === STATE.GAME_OVER;
      if (room.status === "playing" && room.guest && inLobbyOrEnd) {
        startOnlineMatchBtn.disabled = false;
        const banner = document.getElementById("waitResultBanner");
        if (banner) banner.textContent = "";
        startArcadeMode(room.mode, room);
        return;
      }
      if (room.status === "waiting" && (gameState === STATE.FIGHT || gameState === STATE.SOCCER || gameState === STATE.FOOTVOLLEY || coopRole)) {
        if (window.returnOnlineToWaitRoom) window.returnOnlineToWaitRoom();
        return;
      }
      if (!onlineOverlay.classList.contains("hidden")) {
        renderWaitRoom(room);
      }
    };

    window.NetLobby.onInputPacket = (inp) => {
      if (gameState === STATE.FIGHT) window.FightMode.setRemoteInput(inp);
      else if (gameState === STATE.SOCCER) window.SoccerMode.setRemoteInput(inp);
      else if (gameState === STATE.FOOTVOLLEY) window.FootvolleyMode.setRemoteInput(inp);
      else if (gameState === STATE.PLAYING && coopRole === "host" && inp) {
        coopGuestInput.mx = inp.mx || 0;
        coopGuestInput.my = inp.my || 0;
        coopGuestInput.act1 = Boolean(inp.act1);
      }
    };

    window.NetLobby.onStatePacket = (st) => {
      if (gameState === STATE.FIGHT) window.FightMode.applyNetState(st);
      else if (gameState === STATE.SOCCER) window.SoccerMode.applyNetState(st);
      else if (gameState === STATE.FOOTVOLLEY) window.FootvolleyMode.applyNetState(st);
      else if (gameState === STATE.PLAYING && coopRole === "guest" && st) {
        if (st.p1) {
          player.x = st.p1.x; player.y = st.p1.y; player.facing = st.p1.f; player.moving = Boolean(st.p1.m);
        }
        if (st.p2) {
          coopPartner.x = st.p2.x; coopPartner.y = st.p2.y; coopPartner.facing = st.p2.f; coopPartner.moving = Boolean(st.p2.m);
        }
        if (typeof st.t === "number") timeLeft = st.t;
        if (typeof st.h === "number") hearts = st.h;
        if (st.vc && leakTramo) leakTramo.valveClosed = true;
        if (st.fin) {
          coopRole = null;
          gameState = STATE.VICTORY;
          showOverlay("VAZAMENTO REPARADO EM EQUIPE!", "Vocês resolveram a emergência juntos em Campo Grande!", "VOLTAR AO MENU", true);
        }
      }
    };

    openOnlineLobbyBtn.addEventListener("click", () => {
      window.soundFX.ensureContext();
      onlineCharKey = selectedCharKey;
      renderOnlineCharGrid();
      overlay.classList.add("hidden");
      onlineOverlay.classList.remove("hidden");
      showTab("join");
      loadRooms();
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (!onlineOverlay.classList.contains("hidden") && !onlineJoinPane.classList.contains("hidden")) {
          loadRooms();
        }
      }, 4000);
    });

    closeOnlineBtn.addEventListener("click", async () => {
      if (pollTimer) clearInterval(pollTimer);
      await window.NetLobby.leaveRoom();
      onlineOverlay.classList.add("hidden");
      overlay.classList.remove("hidden");
    });

    onlineTabs.forEach((t) => {
      t.addEventListener("click", () => {
        showTab(t.dataset.tab);
        if (t.dataset.tab === "join") loadRooms();
      });
    });

    refreshRoomsBtn.addEventListener("click", loadRooms);
    const quickGoCreateBtn = document.getElementById("quickGoCreateBtn");
    if (quickGoCreateBtn) quickGoCreateBtn.addEventListener("click", () => showTab("create"));

    createRoomBtn.addEventListener("click", async () => {
      onlineError.textContent = "";
      try {
        const key = onlineCharKey;
        const room = await window.NetLobby.createRoom({
          name: createRoomName.value,
          mode: createRoomMode.value,
          isPublic: createRoomVis.value === "public",
          password: createRoomPass.value,
          hostKey: key,
          hostName: CHARACTERS[key].name
        });
        renderWaitRoom(room);
      } catch (err) {
        onlineError.textContent = err.message;
      }
    });

    joinByCodeBtn.addEventListener("click", async () => {
      onlineError.textContent = "";
      try {
        const key = onlineCharKey;
        const room = await window.NetLobby.joinRoom({
          code: joinCodeInput.value,
          password: joinPassInput.value,
          guestKey: key,
          guestName: CHARACTERS[key].name
        });
        renderWaitRoom(room);
      } catch (err) {
        onlineError.textContent = err.message;
      }
    });

    startOnlineMatchBtn.addEventListener("click", async () => {
      startOnlineMatchBtn.disabled = true;
      const chosenMode = waitModeSelectEl ? waitModeSelectEl.value : window.NetLobby.roomData?.mode;
      await window.NetLobby.startMatch(chosenMode);
      if (window.NetLobby.roomData && window.NetLobby.roomData.guest) {
        startArcadeMode(chosenMode || window.NetLobby.roomData.mode, window.NetLobby.roomData);
      }
    });

    leaveRoomBtn.addEventListener("click", async () => {
      await window.NetLobby.leaveRoom();
      showTab("join");
      loadRooms();
    });
  })();

  function startQuickMode() {
    storyMode = false;
    hearts = MAX_HEARTS;
    totalRunTime = 0;
    hidePhone();
    closeGaugeMinigame();
    window.soundFX.stopChaseMusic();
    player.name = CHARACTERS[selectedCharKey].name;
    loadLevel(0);
    gameState = STATE.PLAYING;
    overlay.classList.add("hidden");
    updateTouchVisibility();
  }

  function openDispatchComputer() {
    resetJoy();
    releaseAction();
    gameState = STATE.DISPATCH;
    updateTouchVisibility();
    stageTitleEl.textContent = "ATO 2: MAPA INTERATIVO DE CAMPO GRANDE - MS";
    window.DispatchUI.open((chosenTechs, chosenControlIdx) => {
      dispatchedTechs = chosenTechs;
      dispatchQueue = [chosenControlIdx, ...[0, 1, 2].filter((i) => i !== chosenControlIdx)];
      dispatchQueuePos = 0;
      startDriveToLevel(dispatchQueue[0]);
    });
  }

  function startDriveToLevel(idx) {
    currentLevelIdx = idx;
    selectedCharKey = dispatchedTechs[idx] || "mateus";
    player.name = CHARACTERS[selectedCharKey].name;
    const region = window.DispatchUI.regions[idx];
    hidePhone();

    window.DriveMinigame.init(idx, region.name, player.name);
    gameState = STATE.DRIVE;
    overlay.classList.add("hidden");
    updateTouchVisibility();
    stageTitleEl.textContent = `A CAMINHO: ${region.name}`;
    zoneBadgeEl.textContent = "VIATURA MS GÁS";
    zoneBadgeEl.className = "zone-badge danger";
  }

  function loadLevel(idx) {
    currentLevelIdx = idx;
    activeLevel = window.GAME_LEVELS[idx];
    timeLeft = activeLevel.timeLimit;
    invulnTimer = 0;
    beepTimer = 0;
    scanTickTimer = 0;
    particles = [];
    activeTarget = null;
    interactProgress = 0;

    player.x = activeLevel.playerStart.x;
    player.y = activeLevel.playerStart.y;
    player.onSidewalk = !isPointOnRoad(player.x, player.y);

    // Inicializa carros nas rotas
    cars = activeLevel.cars.map((c) => ({
      ...c,
      x: c.route[0].x,
      y: c.route[0].y,
      wpIdx: 1,
      angle: Math.atan2(c.route[1].y - c.route[0].y, c.route[1].x - c.route[0].x)
    }));

    const leakTramoIdx = Math.floor(Math.random() * activeLevel.tramos.length);
    tramos = activeLevel.tramos.map((t, i) => ({
      ...t,
      hasLeak: i === leakTramoIdx,
      stationChecked: false,
      valveClosed: false,
      pressure: i === leakTramoIdx ? "1.8 bar ⬇" : "4.5 bar",
      temp: i === leakTramoIdx ? "14°C FRIA!" : "26°C OK"
    }));

    leakTramo = tramos[leakTramoIdx];
    const cands = leakTramo.leakCandidates;
    const chosen = cands[Math.floor(Math.random() * cands.length)];
    leakPoint = { x: chosen.x, y: chosen.y };

    // Sorteia quantidade (2 a 4) e tipos de Tasks estilo Among Us para esta região
    const taskCount = 2 + Math.floor(Math.random() * 3);
    const taskTypes = window.RegionPuzzles.pickRandomTypes(taskCount);
    const stationOrder = tramos.slice().sort(() => Math.random() - 0.5);

    regionTasks = [];
    for (let i = 0; i < taskCount; i++) {
      if (i < stationOrder.length) {
        const t = stationOrder[i];
        regionTasks.push({
          id: `task-${i}`,
          x: t.station.x,
          y: t.station.y,
          label: t.station.label,
          taskType: taskTypes[i],
          done: false,
          tramoRef: t
        });
      } else {
        const npc0 = activeLevel.npcs[0] || activeLevel.playerStart;
        regionTasks.push({
          id: `task-${i}`,
          x: npc0.x + 30,
          y: npc0.y,
          label: "CAIXA GÁS",
          taskType: taskTypes[i],
          done: false,
          tramoRef: null
        });
      }
    }

    updateCamera();
    updateHUD(0);
    statusHintEl.textContent = activeLevel.subtitle;

    showRegionBanner(activeLevel.name.split(":")[1]?.trim() || activeLevel.name, player.name);

    if (storyMode) {
      showPhoneMessage(
        `Fala ${player.name}! Chegou em ${activeLevel.name.split(":")[1].trim()}? Corre pra uma Estação na calçada pra ver onde caiu a pressão!`
      );
    }
  }

  function updateCamera() {
    if (!activeLevel) return;
    const totalScale = viewScale * dpr;
    const viewW = canvas.width / totalScale;
    const viewH = canvas.height / totalScale;
    camX = Math.max(0, Math.min(Math.max(0, activeLevel.worldW - viewW), player.x - viewW / 2));
    camY = Math.max(0, Math.min(Math.max(0, activeLevel.worldH - viewH), player.y - viewH / 2));
  }

  function showOverlay(title, desc, btnText, showChars = false) {
    resetJoy();
    releaseAction();
    overlayTitle.textContent = title;
    overlayDesc.textContent = desc;
    overlayBtn.textContent = btnText;
    if (showChars) {
      if (window.NetLobby && window.NetLobby.roomCode) {
        window.NetLobby.leaveRoom();
      }
      openModeStep();
    } else {
      menuModeStep.classList.add("hidden");
      menuCharStep.classList.add("hidden");
      controlsGridEl.style.display = "none";
      stageClearRowEl.style.display = "flex";
    }
    overlay.classList.remove("hidden");
    updateTouchVisibility();
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  }

  function isPointOnRoad(x, y) {
    if (!activeLevel) return false;
    for (const r of activeLevel.roads) {
      if (distToSegment(x, y, r.x1, r.y1, r.x2, r.y2) <= r.w / 2 - 4) {
        return true;
      }
    }
    return false;
  }

  function getCardinalHint(fromX, fromY, toX, toY) {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const dist = Math.hypot(dx, dy);
    if (dist < 110) return "O cheiro tá fortíssimo aqui perto!";
    const vertical = Math.abs(dy) > 65 ? (dy < 0 ? "Norte" : "Sul") : "";
    const horizontal = Math.abs(dx) > 65 ? (dx > 0 ? "Leste" : "Oeste") : "";
    if (vertical && horizontal) return `Senti cheiro forte pro lado ${vertical}-${horizontal}!`;
    return `O cheiro de gás vem do ${vertical || horizontal}!`;
  }

  function circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  function collidesWithWorld(x, y, r) {
    // Landmarks (estádio oval, chafariz, shopping em L, prédios)
    for (const lm of activeLevel.landmarks || []) {
      if (lm.type === "oval_stadium") {
        const nx = (x - lm.x) / (lm.rx + r * 0.6);
        const ny = (y - lm.y) / (lm.ry + r * 0.6);
        if (nx * nx + ny * ny < 1) return true;
      } else if (lm.type === "fountain") {
        if (Math.hypot(x - lm.x, y - lm.y) < lm.r + r) return true;
      } else if (lm.type === "l_building") {
        // Parte horizontal e parte vertical do L
        if (circleRectCollide(x, y, r, lm.x - lm.w / 2, lm.y - lm.h / 2, lm.w, lm.h * 0.48)) return true;
        if (circleRectCollide(x, y, r, lm.x - lm.w / 2, lm.y - lm.h / 2, lm.w * 0.45, lm.h)) return true;
      } else {
        if (circleRectCollide(x, y, r, lm.x - lm.w / 2, lm.y - lm.h / 2, lm.w, lm.h)) return true;
      }
    }

    // Rotatórias
    for (const rb of activeLevel.roundabouts || []) {
      if (Math.hypot(x - rb.x, y - rb.y) < r + rb.r - 4) return true;
    }

    // Lagos e córregos (exceto em cima de pontes)
    const onBridge = (activeLevel.bridges || []).some(
      (br) => Math.abs(x - br.x) <= br.w / 2 + 6 && Math.abs(y - br.y) <= br.h / 2 + 6
    );
    if (!onBridge) {
      for (const lk of activeLevel.lakes || []) {
        const nx = (x - lk.x) / (lk.rx + r * 0.4);
        const ny = (y - lk.y) / (lk.ry + r * 0.4);
        if (nx * nx + ny * ny < 1) return true;
      }
      for (const st of activeLevel.streams || []) {
        for (let i = 0; i < st.pts.length - 1; i++) {
          const p1 = st.pts[i];
          const p2 = st.pts[i + 1];
          if (distToSegment(x, y, p1.x, p1.y, p2.x, p2.y) < st.w / 2 + r * 0.4) {
            return true;
          }
        }
      }
    }

    return false;
  }

  function movePlayer(dt) {
    let mx = 0;
    let my = 0;
    if (joyVec.active) {
      mx = joyVec.x;
      my = joyVec.y;
    } else {
      if (keys["w"] || keys["arrowup"]) my -= 1;
      if (keys["s"] || keys["arrowdown"]) my += 1;
      if (keys["a"] || keys["arrowleft"]) mx -= 1;
      if (keys["d"] || keys["arrowright"]) mx += 1;
    }

    const len = Math.hypot(mx, my);
    player.moving = len > 0.05;

    if (player.moving) {
      if (len > 1) {
        mx /= len;
        my /= len;
      }
      if (Math.abs(mx) > 0.05) player.facing = mx > 0 ? 1 : -1;
      player.stepPhase += dt * 15 * Math.min(1, len);
    }

    const nextX = Math.max(24, Math.min(activeLevel.worldW - 24, player.x + mx * player.speed * dt));
    if (!collidesWithWorld(nextX, player.y, player.r)) {
      player.x = nextX;
    }

    const nextY = Math.max(24, Math.min(activeLevel.worldH - 24, player.y + my * player.speed * dt));
    if (!collidesWithWorld(player.x, nextY, player.r)) {
      player.y = nextY;
    }

    player.onSidewalk = !isPointOnRoad(player.x, player.y);
    updateCamera();
  }

  function findNearestTarget() {
    for (const tk of regionTasks) {
      if (!tk.done) {
        const d = Math.hypot(player.x - tk.x, player.y - tk.y);
        if (d <= INTERACT_RADIUS) {
          return {
            type: "task",
            obj: tk,
            x: tk.x,
            y: tk.y,
            label: `TASK ${tk.label} [SEGURE ESPAÇO]`,
            duration: 0.55,
            color: "#38bdf8"
          };
        }
      }
    }

    const allTasksDone = regionTasks.every((tk) => tk.done);

    if (allTasksDone) {
      for (const t of tramos) {
        if (!t.valveClosed) {
          const d = Math.hypot(player.x - t.valve.x, player.y - t.valve.y);
          if (d <= INTERACT_RADIUS) {
            return {
              type: "valve",
              obj: t,
              x: t.valve.x,
              y: t.valve.y,
              label: `FECHAR ${t.valve.label} (${t.id}) [SEGURE ESPAÇO]`,
              duration: 1.15,
              color: "#ffd166"
            };
          }
        }
      }

      const distLeak = Math.hypot(player.x - leakPoint.x, player.y - leakPoint.y);
      if (distLeak <= INTERACT_RADIUS) {
        return {
          type: "leak",
          obj: leakTramo,
          x: leakPoint.x,
          y: leakPoint.y,
          label: leakTramo.valveClosed
            ? "REMENDAR VAZAMENTO! [SEGURE ESPAÇO]"
            : `ALTA PRESSÃO! Feche ${leakTramo.valve.label} antes!`,
          duration: 1.5,
          color: leakTramo.valveClosed ? "#06d6a0" : "#ff4d6d",
          blocked: !leakTramo.valveClosed
        };
      }
    }

    return null;
  }

  function updateInteractions(dt) {
    const holding = Boolean(keys[" "] || keys["e"]);
    const target = findNearestTarget();

    if (!target) {
      activeTarget = null;
      interactProgress = 0;
      return;
    }

    if (!activeTarget || activeTarget.type !== target.type || activeTarget.obj !== target.obj) {
      activeTarget = target;
      interactProgress = 0;
    } else {
      activeTarget = target;
    }

    if (holding) {
      if (target.blocked) {
        statusHintEl.textContent = `Perigo! Feche a ${leakTramo.valve.label} na rua antes de remendar!`;
        return;
      }

      interactProgress += dt / target.duration;
      scanTickTimer -= dt;
      if (scanTickTimer <= 0) {
        window.soundFX.playTone(target.type === "leak" ? 760 : 540, 0.05, "triangle", 0.05);
        scanTickTimer = 0.18;
      }

      if (interactProgress >= 1) {
        interactProgress = 0;
        if (target.type === "task") {
          const tk = target.obj;
          resetJoy();
          releaseAction();
          window.RegionPuzzles.open(tk.taskType, tk.label, () => {
            tk.done = true;
            if (tk.tramoRef) tk.tramoRef.stationChecked = true;

            const doneCount = regionTasks.filter((x) => x.done).length;
            const totalCount = regionTasks.length;

            if (doneCount < totalCount) {
              statusHintEl.textContent = `Task concluída (${doneCount}/${totalCount})! Vá para a próxima estação/caixa marcada!`;
              return;
            }

            // Todas as tasks da região concluídas!
            if (storyMode && currentLevelIdx !== realLeakRegionIdx) {
              hidePhone();
              gameState = STATE.STAGE_CLEAR;
              showOverlay(
                "DIAGNÓSTICO CONCLUÍDO — ALARME FALSO!",
                `${player.name} completou as ${totalCount} tasks em ${activeLevel.name.split(":")[1].trim()} e normalizou a rede! Não há vazamento real aqui — o problema está com outro técnico!`,
                "IR PARA PRÓXIMO TÉCNICO",
                false
              );
              return;
            }

            // É a região do vazamento real! Revela o tramo com vazamento
            leakTramo.stationChecked = true;
            window.soundFX.alarm();
            statusHintEl.textContent = `VAZAMENTO CONFIRMADO no ${leakTramo.name}! Feche a ${leakTramo.valve.label} na pista!`;
            showPhoneMessage(`Diagnóstico fechado, ${player.name}! O vazamento real é no ${leakTramo.name}! Corre pra pista e fecha a ${leakTramo.valve.label}!`);
          });
        } else if (target.type === "valve") {
          target.obj.valveClosed = true;
          window.soundFX.playTone(480, 0.14, "square", 0.07);
          statusHintEl.textContent = target.obj.hasLeak
            ? `${target.obj.valve.label} FECHADA! Tramo isolado. Siga o cheiro (PPM) e remende!`
            : `${target.obj.valve.label} fechada, mas o vazamento não é nesse tramo!`;
          if (target.obj.hasLeak) {
            showPhoneMessage(`Tramo isolado! Agora segue o cheiro no detector e remenda o duto rápido!`);
          }
        } else if (target.type === "leak") {
          openGaugeMinigame();
        }
      }
    } else {
      interactProgress = Math.max(0, interactProgress - dt * 2);
    }
  }

  function completeStage() {
    window.soundFX.repair();
    hidePhone();
    const isRealLeakSolved = !storyMode ? currentLevelIdx >= window.GAME_LEVELS.length - 1 : currentLevelIdx === realLeakRegionIdx;
    const hasMore = storyMode
      ? !isRealLeakSolved && dispatchQueuePos < dispatchQueue.length - 1
      : currentLevelIdx < window.GAME_LEVELS.length - 1;

    if (hasMore) {
      gameState = STATE.STAGE_CLEAR;
      showOverlay(
        "VAZAMENTO REMENDADO!",
        `Boa, ${player.name}! O ${leakTramo.name} foi isolado e reparado! Próxima viatura pronta!`,
        storyMode ? "DIRIGIR PARA PRÓXIMA REGIÃO" : "PRÓXIMA FASE",
        false
      );
    } else {
      gameState = STATE.VICTORY;
      window.soundFX.victory();
      const rank = hearts >= 4 ? "S (EXCELÊNCIA MS GÁS)" : hearts >= 2 ? "A (OPERAÇÃO SEGURA)" : "B (NO LIMITE!)";
      const mins = Math.floor(totalRunTime / 60);
      const secs = Math.floor(totalRunTime % 60);
      const bossName = (CHARACTERS[bossKey] || CHARACTERS.andre).name;
      showOverlay(
        "BOLETIM DE OCORRÊNCIA CONCLUÍDA!",
        `Nota: ${rank} • Tempo: ${mins}m ${secs}s • Vidas: ${hearts}/${MAX_HEARTS}. ${bossName}: "Rede de Campo Grande 100% normalizada! Hoje o café é por conta da gerência!"`,
        "JOGAR NOVAMENTE",
        true
      );
    }
  }

  function updateCarsAndHazards(dt) {
    for (const c of cars) {
      const target = c.route[c.wpIdx];
      const dx = target.x - c.x;
      const dy = target.y - c.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 6) {
        c.wpIdx += 1;
        if (c.wpIdx >= c.route.length) {
          c.x = c.route[0].x;
          c.y = c.route[0].y;
          c.wpIdx = 1;
        }
      } else {
        c.angle = Math.atan2(dy, dx);
        c.x += (dx / dist) * c.speed * dt;
        c.y += (dy / dist) * c.speed * dt;
      }

      if (invulnTimer <= 0 && Math.hypot(player.x - c.x, player.y - c.y) < player.r + 18) {
        applyDamage("Atropelado na avenida! Volte para a calçada quando vier carro!");
      }
    }

    for (const h of activeLevel.hazards) {
      const dist = Math.hypot(player.x - h.x, player.y - h.y);
      if (invulnTimer <= 0 && dist < player.r + h.r - 3) {
        applyDamage(`Área de risco (${h.label})!`);
      }
    }
  }

  function applyDamage(reason) {
    hearts -= 1;
    invulnTimer = 1.5;
    interactProgress = 0;
    window.soundFX.hit();
    statusHintEl.textContent = reason;

    if (hearts <= 0) {
      hearts = 0;
      hidePhone();
      gameState = STATE.GAME_OVER;
      window.soundFX.gameOver();
      showOverlay(
        "FIM DE JOGO!",
        `${player.name} perdeu todas as vidas na pista antes de remendar o vazamento!`,
        "TENTAR NOVAMENTE",
        true
      );
    }
  }

  function update(dt) {
    animTime += dt;

    if (dialogueActive || window.RegionPuzzles.isOpen) return;

    if (gaugeActive) {
      gaugePos += gaugeDir * 115 * dt;
      if (gaugePos >= 96) {
        gaugePos = 96;
        gaugeDir = -1;
      } else if (gaugePos <= 4) {
        gaugePos = 4;
        gaugeDir = 1;
      }
      gaugeNeedle.style.left = `${gaugePos}%`;
      return;
    }

    if (gameState === STATE.CGR) {
      window.CGRScene.update(
        dt,
        keys,
        openDispatchComputer,
        (msg) => {
          statusHintEl.textContent = msg;
        },
        () => {
          showDialogueQueue([
            {
              charKey: bossKey,
              title: `${CHARACTERS[bossKey].name} (GERÊNCIA)`,
              text: "EITA! As 6 TVs estão apitando! Queda de pressão em Campo Grande! Preciso correr pro computador do Supervisório!"
            }
          ]);
        },
        joyVec
      );
      return;
    }

    if (gameState === STATE.DRIVE) {
      totalRunTime += dt;
      window.DriveMinigame.update(
        dt,
        keys,
        () => {
          loadLevel(currentLevelIdx);
          gameState = STATE.PLAYING;
          updateTouchVisibility();
        },
        (msg) => {
          statusHintEl.textContent = msg;
        },
        joyVec
      );
      return;
    }

    if (window.NetLobby && window.NetLobby.roomCode && (gameState === STATE.FIGHT || gameState === STATE.SOCCER || gameState === STATE.FOOTVOLLEY || coopRole)) {
      zoneBadgeEl.textContent = window.NetLobby.getTransportLabel();
    }

    if (gameState === STATE.FIGHT) {
      if (arcadeExtraInput.jumpBuf > 0) arcadeExtraInput.jumpBuf = Math.max(0, arcadeExtraInput.jumpBuf - dt);
      if (arcadeExtraInput.act1Buf > 0) arcadeExtraInput.act1Buf = Math.max(0, arcadeExtraInput.act1Buf - dt);
      if (arcadeExtraInput.act2Buf > 0) arcadeExtraInput.act2Buf = Math.max(0, arcadeExtraInput.act2Buf - dt);
      window.FightMode.update(dt, keys, joyVec, arcadeExtraInput, (won, p1Name, p2Name) => {
        const msg = won ? `🏆 ${p1Name} nocauteou ${p2Name}!` : `🏆 ${p2Name} venceu a luta!`;
        if (window.NetLobby && window.NetLobby.roomCode && window.returnOnlineToWaitRoom) {
          window.returnOnlineToWaitRoom(msg);
          return;
        }
        gameState = STATE.VICTORY;
        showOverlay(
          won ? `VITÓRIA DE ${p1Name}!` : `${p2Name} VENCEU!`,
          won ? `${p1Name} nocauteou ${p2Name} na Arena MS Gás!` : `${p2Name} levou a melhor dessa vez! Bora revanche?`,
          "MODO HISTÓRIA (CGR)",
          true
        );
      });
      return;
    }

    if (gameState === STATE.SOCCER) {
      if (arcadeExtraInput.jumpBuf > 0) arcadeExtraInput.jumpBuf = Math.max(0, arcadeExtraInput.jumpBuf - dt);
      if (arcadeExtraInput.act1Buf > 0) arcadeExtraInput.act1Buf = Math.max(0, arcadeExtraInput.act1Buf - dt);
      if (arcadeExtraInput.act2Buf > 0) arcadeExtraInput.act2Buf = Math.max(0, arcadeExtraInput.act2Buf - dt);
      window.SoccerMode.update(dt, keys, joyVec, arcadeExtraInput, (won, drawMatch, p1, p2) => {
        const msg = `⚽ Placar final: ${p1.name} ${p1.score} x ${p2.score} ${p2.name}`;
        if (window.NetLobby && window.NetLobby.roomCode && window.returnOnlineToWaitRoom) {
          window.returnOnlineToWaitRoom(msg);
          return;
        }
        gameState = STATE.VICTORY;
        showOverlay(
          drawMatch ? "EMPATE NO CAMPINHO!" : won ? `GOLEADA DE ${p1.name}!` : `${p2.name} VENCEU NO PLACAR!`,
          `Placar final: ${p1.name} ${p1.score} x ${p2.score} ${p2.name}`,
          "MODO HISTÓRIA (CGR)",
          true
        );
      });
      return;
    }

    if (gameState === STATE.FOOTVOLLEY) {
      if (arcadeExtraInput.jumpBuf > 0) arcadeExtraInput.jumpBuf = Math.max(0, arcadeExtraInput.jumpBuf - dt);
      if (arcadeExtraInput.act1Buf > 0) arcadeExtraInput.act1Buf = Math.max(0, arcadeExtraInput.act1Buf - dt);
      if (arcadeExtraInput.act2Buf > 0) arcadeExtraInput.act2Buf = Math.max(0, arcadeExtraInput.act2Buf - dt);
      window.FootvolleyMode.update(dt, keys, joyVec, arcadeExtraInput, (won, p1, p2) => {
        const msg = `🏐 Placar final: ${p1.name} ${p1.score} x ${p2.score} ${p2.name}`;
        if (window.NetLobby && window.NetLobby.roomCode && window.returnOnlineToWaitRoom) {
          window.returnOnlineToWaitRoom(msg);
          return;
        }
        gameState = STATE.VICTORY;
        showOverlay(
          won ? `🏆 ${p1.name} CAMPEÃO DA AREIA!` : `${p2.name} VENCEU NO FUTEVÔLEI!`,
          `Placar final: ${p1.name} ${p1.score} x ${p2.score} ${p2.name}`,
          "MODO HISTÓRIA (CGR)",
          true
        );
      });
      return;
    }

    if (gameState !== STATE.PLAYING) return;

    totalRunTime += dt;

    if (invulnTimer > 0) invulnTimer -= dt;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      hidePhone();
      gameState = STATE.GAME_OVER;
      window.soundFX.gameOver();
      showOverlay(
        "TEMPO ESGOTADO!",
        "A pressão da rede caiu demais antes do reparo. Tente ser mais rápido!",
        "REINICIAR MISSÃO",
        true
      );
      updateHUD(0);
      return;
    }

    if (coopRole === "guest") {
      let mx = 0, my = 0;
      if (keys["a"] || keys["arrowleft"]) mx -= 1;
      if (keys["d"] || keys["arrowright"]) mx += 1;
      if (keys["w"] || keys["arrowup"]) my -= 1;
      if (keys["s"] || keys["arrowdown"]) my += 1;
      if (joyVec && joyVec.active) { mx = joyVec.x; my = joyVec.y; }
      const act1 = Boolean(keys[" "] || keys["e"]);
      window.NetLobby.sendGuestInput({ mx, my, act1, act2: false });
      if (coopPartner.moving) coopPartner.stepPhase += dt * 12;
      camX = Math.max(0, Math.min(Math.max(0, activeLevel.worldW - viewW), coopPartner.x - viewW / 2));
      camY = Math.max(0, Math.min(Math.max(0, activeLevel.worldH - viewH), coopPartner.y - viewH / 2));
      const gDist = Math.hypot(coopPartner.x - leakPoint.x, coopPartner.y - leakPoint.y);
      updateHUD(Math.max(0, Math.min(1, 1 - gDist / DETECT_MAX_DIST)));
      return;
    }

    movePlayer(dt);
    if (coopRole === "host") {
      const sp = 185 * dt;
      coopPartner.moving = Math.abs(coopGuestInput.mx) > 0.1 || Math.abs(coopGuestInput.my) > 0.1;
      if (coopPartner.moving) {
        coopPartner.x = Math.max(20, Math.min(activeLevel.worldW - 20, coopPartner.x + coopGuestInput.mx * sp));
        coopPartner.y = Math.max(20, Math.min(activeLevel.worldH - 20, coopPartner.y + coopGuestInput.my * sp));
        if (Math.abs(coopGuestInput.mx) > 0.15) coopPartner.facing = coopGuestInput.mx > 0 ? 1 : -1;
        coopPartner.stepPhase += dt * 12;
      }
      window.NetLobby.sendState({
        p1: { x: Math.round(player.x), y: Math.round(player.y), f: player.facing, m: player.moving ? 1 : 0 },
        p2: { x: Math.round(coopPartner.x), y: Math.round(coopPartner.y), f: coopPartner.facing, m: coopPartner.moving ? 1 : 0 },
        t: Math.ceil(timeLeft),
        h: hearts,
        vc: leakTramo && leakTramo.valveClosed ? 1 : 0
      });
    }
    updateInteractions(dt);
    updateCarsAndHazards(dt);

    const dist = Math.hypot(player.x - leakPoint.x, player.y - leakPoint.y);
    const proximity = Math.max(0, Math.min(1, 1 - dist / DETECT_MAX_DIST));

    if (proximity > 0.12) {
      beepTimer -= dt;
      if (beepTimer <= 0) {
        window.soundFX.beep(proximity);
        beepTimer = 0.92 - proximity * 0.78;
      }
    }

    if ((leakTramo.valveClosed || proximity >= 0.72) && Math.random() < 0.45) {
      particles.push({
        x: leakPoint.x + (Math.random() - 0.5) * 14,
        y: leakPoint.y + (Math.random() - 0.5) * 14,
        vy: -24 - Math.random() * 20,
        r: 4 + Math.random() * 6,
        alpha: 0.78
      });
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.r += dt * 7;
      p.alpha -= dt * 0.7;
      if (p.alpha <= 0) particles.splice(i, 1);
    }

    updateHUD(proximity);
  }

  function updateHUD(proximity) {
    heartsEl.innerHTML = "";
    for (let i = 0; i < MAX_HEARTS; i++) {
      const span = document.createElement("span");
      span.textContent = "❤️";
      if (i >= hearts) span.className = "heart-lost";
      heartsEl.appendChild(span);
    }

    if (activeLevel) {
      stageTitleEl.textContent = activeLevel.name;
      const pct = (currentLevelIdx / (window.GAME_LEVELS.length - 1)) * 100;
      progressFillEl.style.width = `${pct}%`;

      stopEls.forEach((el, idx) => {
        el.classList.remove("active", "done");
        if (idx < currentLevelIdx) el.classList.add("done");
        else if (idx === currentLevelIdx) el.classList.add("active");
      });
    }

    const doneTasks = regionTasks.filter((tk) => tk.done).length;
    const totalTasks = regionTasks.length || 1;
    const step1Done = doneTasks >= totalTasks;
    const step2Done = Boolean(leakTramo && leakTramo.valveClosed);

    step1El.textContent = `1. Tasks da Região (${doneTasks}/${totalTasks})`;
    step1El.className = step1Done ? "step-pill done" : "step-pill active";
    step2El.className = step2Done ? "step-pill done" : step1Done ? "step-pill active" : "step-pill";
    step3El.className = step2Done ? "step-pill active" : "step-pill";

    const ppmPct = Math.round(proximity * 100);
    ppmBarEl.style.width = `${ppmPct}%`;
    ppmValueEl.textContent = `${ppmPct}%`;
    if (ppmPct > 80) ppmBarEl.style.backgroundColor = "#ff4d6d";
    else if (ppmPct > 45) ppmBarEl.style.backgroundColor = "#ffd166";
    else ppmBarEl.style.backgroundColor = "#06d6a0";

    const secs = Math.ceil(timeLeft);
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    timerValueEl.textContent = `${mm}:${ss}`;
    timerValueEl.classList.toggle("danger", secs <= 15);

    if (zoneBadgeEl) {
      if (player.onSidewalk) {
        zoneBadgeEl.textContent = "CALÇADA / PARQUE (SEGURO)";
        zoneBadgeEl.className = "zone-badge safe";
      } else {
        zoneBadgeEl.textContent = "MEIO DA AVENIDA (ATENÇÃO!)";
        zoneBadgeEl.className = "zone-badge danger";
      }
    }
  }

  function draw() {
    resizeCanvasToWrapper();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (gameState === STATE.CGR || gameState === STATE.DISPATCH) {
      ctx.fillStyle = "#161f30";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const s = Math.min(canvas.width / 960, canvas.height / 540);
      ctx.save();
      ctx.translate((canvas.width - 960 * s) / 2, (canvas.height - 540 * s) / 2);
      ctx.scale(s, s);
      window.CGRScene.draw(ctx, CHARACTERS);
      ctx.restore();
      return;
    }

    if (gameState === STATE.DRIVE) {
      ctx.fillStyle = "#111c19";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const s = Math.min(canvas.width / 960, canvas.height / 540);
      ctx.save();
      ctx.translate((canvas.width - 960 * s) / 2, (canvas.height - 540 * s) / 2);
      ctx.scale(s, s);
      window.DriveMinigame.draw(ctx);
      ctx.restore();
      return;
    }

    if (window.NetLobby && window.NetLobby.roomCode && (gameState === STATE.FIGHT || gameState === STATE.SOCCER || gameState === STATE.FOOTVOLLEY || coopRole)) {
      zoneBadgeEl.textContent = window.NetLobby.getTransportLabel();
    }

    if (gameState === STATE.FIGHT) {
      ctx.fillStyle = "#0b132b";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const s = Math.min(canvas.width / 960, canvas.height / 540);
      ctx.save();
      ctx.translate((canvas.width - 960 * s) / 2, (canvas.height - 540 * s) / 2);
      ctx.scale(s, s);
      window.FightMode.draw(ctx, CHARACTERS);
      ctx.restore();
      return;
    }

    if (gameState === STATE.SOCCER) {
      ctx.fillStyle = "#0b132b";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const s = Math.min(canvas.width / 960, canvas.height / 540);
      ctx.save();
      ctx.translate((canvas.width - 960 * s) / 2, (canvas.height - 540 * s) / 2);
      ctx.scale(s, s);
      window.SoccerMode.draw(ctx, CHARACTERS);
      ctx.restore();
      return;
    }

    if (gameState === STATE.FOOTVOLLEY) {
      ctx.fillStyle = "#0369a1";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const s = Math.min(canvas.width / 960, canvas.height / 540);
      ctx.save();
      ctx.translate((canvas.width - 960 * s) / 2, (canvas.height - 540 * s) / 2);
      ctx.scale(s, s);
      window.FootvolleyMode.draw(ctx, CHARACTERS);
      ctx.restore();
      return;
    }

    if (!activeLevel) return;

    ctx.save();
    ctx.scale(viewScale * dpr, viewScale * dpr);
    ctx.translate(-camX, -camY);

    // 1. Terreno urbano contínuo
    ctx.fillStyle = groundPattern;
    ctx.fillRect(0, 0, activeLevel.worldW, activeLevel.worldH);

    // 2. Parques orgânicos (Lago do Amor, Praça Ary Coelho, Parque das Nações)
    for (const pk of activeLevel.parks || []) drawPark(pk);

    // 3. Avenidas (meio-fio + asfalto + faixa amarela + nome da via)
    drawRoads();

    // 4. Lagos e Córregos sinuosos + Pontes
    drawWaterAndBridges();

    // 5. Rotatórias (Coca-Cola, Obelisco, Trevo 262)
    drawRoundabouts();

    // 6. Tubulação dos tramos e Válvulas
    for (const t of tramos) drawTramoPipe(t);
    for (const t of tramos) drawValve(t);

    if (leakTramo.valveClosed || Math.hypot(player.x - leakPoint.x, player.y - leakPoint.y) < 120) {
      drawLeakSpot();
    }

    // 7. Marcos reais de Campo Grande (Morenão oval, Shopping em L, Chafariz, Tanques, Sedes)
    for (const lm of activeLevel.landmarks || []) drawLandmark(lm);

    // 8. Ipês floridos
    for (const tr of activeLevel.trees || []) drawIpeTree(tr);

    // 9. Estações e Caixas de Tasks
    for (const t of tramos) drawStation(t);
    for (const tk of regionTasks) {
      if (!tk.done) {
        const pulseY = tk.y - 24 + Math.sin(animTime * 6) * 3;
        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 12px Courier New";
        ctx.textAlign = "center";
        ctx.fillText("▼", tk.x, pulseY);
      }
      if (!tk.tramoRef) {
        ctx.fillStyle = tk.done ? "#06d6a0" : "#0077b6";
        ctx.fillRect(tk.x - 10, tk.y - 10, 20, 20);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tk.x - 10, tk.y - 10, 20, 20);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 8px Courier New";
        ctx.textAlign = "center";
        ctx.fillText("AUX", tk.x, tk.y + 3);
      }
    }

    // 10. Zonas de risco
    for (const h of activeLevel.hazards) drawHazard(h);

    // 11. Partículas de gás
    for (const p of particles) {
      ctx.fillStyle = `rgba(114, 239, 221, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 12. Moradores (NPCs)
    for (const npc of activeLevel.npcs) {
      drawNPC(npc);
      const d = Math.hypot(player.x - npc.x, player.y - npc.y);
      if (d <= NPC_RADIUS) {
        const hint = getCardinalHint(npc.x, npc.y, leakPoint.x, leakPoint.y);
        drawSpeechBubble(npc.x, npc.y - 30, hint, "#ffffff", "#101726");
      }
    }

    // 13. Carros com faróis alinhados às rotas
    for (const c of cars) drawCar(c);

    // 14. Jogador (e parceiro Coop se online)
    drawPlayer();
    if (coopRole) drawCoopPartner();

    // 15. Prompt de interação
    if (activeTarget && gameState === STATE.PLAYING) {
      drawSpeechBubble(activeTarget.x, activeTarget.y - 34, activeTarget.label, activeTarget.color, "#09131d");
      if (interactProgress > 0) {
        const barW = 76;
        const barH = 8;
        const bx = player.x - barW / 2;
        const by = player.y - 78;
        ctx.fillStyle = "#0f1726";
        ctx.fillRect(bx, by, barW, barH);
        ctx.fillStyle = activeTarget.color;
        ctx.fillRect(bx + 1, by + 1, (barW - 2) * Math.min(1, interactProgress), barH - 2);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, barW, barH);
      }
    }

    ctx.restore();

    // 16. Minimapa no canto inferior esquerdo
    drawMinimap();
  }

  function drawPark(pk) {
    ctx.save();
    ctx.fillStyle = pk.color;
    ctx.beginPath();
    ctx.ellipse(pk.x, pk.y, pk.rx, pk.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2d6a4f";
    ctx.lineWidth = 3;
    ctx.stroke();

    if (pk.trail) {
      ctx.strokeStyle = "rgba(214, 204, 180, 0.25)";
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.ellipse(pk.x, pk.y, pk.rx * 0.72, pk.ry * 0.68, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "rgba(134, 239, 172, 0.75)";
    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(pk.label, pk.x, pk.y - pk.ry + 18);
    ctx.restore();
  }

  function drawRoads() {
    ctx.save();
    ctx.lineCap = "round";
    // Meio-fio
    for (const r of activeLevel.roads) {
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = r.w + 10;
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.lineTo(r.x2, r.y2);
      ctx.stroke();
    }
    // Asfalto
    for (const r of activeLevel.roads) {
      ctx.strokeStyle = "#19202d";
      ctx.lineWidth = r.w;
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.lineTo(r.x2, r.y2);
      ctx.stroke();
    }
    // Faixa central amarela
    ctx.strokeStyle = "rgba(255, 209, 102, 0.38)";
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 16]);
    for (const r of activeLevel.roads) {
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.lineTo(r.x2, r.y2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Nome das avenidas
    ctx.fillStyle = "rgba(226, 232, 240, 0.35)";
    ctx.font = "bold 10px Courier New";
    ctx.textAlign = "center";
    for (const r of activeLevel.roads) {
      const mx = (r.x1 + r.x2) / 2;
      const my = (r.y1 + r.y2) / 2;
      ctx.fillText(r.name, mx, my - r.w / 2 - 8);
    }
    ctx.restore();
  }

  function drawWaterAndBridges() {
    // Córregos sinuosos
    for (const st of activeLevel.streams || []) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#0c4a6e";
      ctx.lineWidth = st.w;
      ctx.beginPath();
      st.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Lagos orgânicos
    for (const lk of activeLevel.lakes || []) {
      ctx.save();
      ctx.fillStyle = "#0c4a6e";
      ctx.beginPath();
      ctx.ellipse(lk.x, lk.y, lk.rx, lk.ry, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#bae6fd";
      ctx.font = "bold 10px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(lk.label, lk.x, lk.y + 4);
      ctx.restore();
    }

    // Pontes
    for (const br of activeLevel.bridges || []) {
      ctx.save();
      ctx.translate(br.x, br.y);
      ctx.rotate(br.angle || 0);
      ctx.fillStyle = "#475569";
      ctx.fillRect(-br.w / 2, -br.h / 2, br.w, br.h);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(-br.w / 2, -br.h / 2, br.w, br.h);
      ctx.restore();
    }
  }

  function drawRoundabouts() {
    for (const rb of activeLevel.roundabouts || []) {
      ctx.fillStyle = "#1e3d2f";
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, rb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (rb.obelisk) {
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(rb.x, rb.y - 20);
        ctx.lineTo(rb.x - 7, rb.y + 10);
        ctx.lineTo(rb.x + 7, rb.y + 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 9px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(rb.label, rb.x, rb.y + rb.r + 12);
    }
  }

  function drawLandmark(lm) {
    ctx.save();
    if (lm.type === "oval_stadium") {
      // Estádio Morenão oval
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(lm.x + 6, lm.y + 8, lm.rx, lm.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.ellipse(lm.x, lm.y, lm.rx, lm.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.ellipse(lm.x, lm.y, lm.rx * 0.65, lm.ry * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(lm.x - lm.rx * 0.45, lm.y - lm.ry * 0.38, lm.rx * 0.9, lm.ry * 0.76);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(lm.label, lm.x, lm.y + lm.ry + 14);
    } else if (lm.type === "fountain") {
      // Chafariz da Praça Ary Coelho
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.arc(lm.x, lm.y, lm.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(lm.x, lm.y, lm.r - 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath();
      ctx.arc(lm.x, lm.y, 8 + Math.sin(animTime * 6) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 9px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(lm.label, lm.x, lm.y + lm.r + 12);
    } else if (lm.type === "l_building") {
      // Shopping Campo Grande em L + estacionamento
      const lx = lm.x - lm.w / 2;
      const ly = lm.y - lm.h / 2;
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(lx + lm.w * 0.45, ly + lm.h * 0.48, lm.w * 0.55, lm.h * 0.52);
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      for (let vx = lx + lm.w * 0.52; vx < lx + lm.w - 8; vx += 18) {
        ctx.strokeRect(vx, ly + lm.h * 0.58, 12, 22);
      }

      ctx.fillStyle = lm.color;
      ctx.fillRect(lx, ly, lm.w, lm.h * 0.48);
      ctx.fillRect(lx, ly, lm.w * 0.45, lm.h);
      ctx.fillStyle = lm.roof;
      ctx.fillRect(lx + 6, ly + 6, lm.w - 12, lm.h * 0.48 - 12);
      ctx.fillRect(lx + 6, ly + 6, lm.w * 0.45 - 12, lm.h - 12);

      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 10px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(lm.label, lm.x, ly + 26);
    } else if (lm.type === "industrial") {
      const lx = lm.x - lm.w / 2;
      const ly = lm.y - lm.h / 2;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(lx + 5, ly + 6, lm.w, lm.h);
      ctx.fillStyle = "#334155";
      ctx.fillRect(lx, ly, lm.w * 0.65, lm.h);
      ctx.strokeStyle = "#64748b";
      for (let sx = lx + 12; sx < lx + lm.w * 0.62; sx += 16) {
        ctx.beginPath();
        ctx.moveTo(sx, ly + 6);
        ctx.lineTo(sx, ly + lm.h - 6);
        ctx.stroke();
      }
      // Tanques cilíndricos
      for (let t = 0; t < (lm.tanks || 2); t++) {
        const tx = lx + lm.w * 0.82;
        const ty = ly + 26 + t * 38;
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.arc(tx, ty, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 9px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(lm.label, lm.x, ly + lm.h + 13);
    } else {
      // Prédio institucional único
      const lx = lm.x - lm.w / 2;
      const ly = lm.y - lm.h / 2;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(lx + 5, ly + 6, lm.w, lm.h);
      ctx.fillStyle = lm.color;
      ctx.fillRect(lx, ly, lm.w, lm.h);
      ctx.fillStyle = lm.roof;
      ctx.fillRect(lx + 8, ly + 8, lm.w - 16, lm.h - 16);
      ctx.fillStyle = "rgba(16, 23, 38, 0.85)";
      ctx.fillRect(lm.x - 58, lm.y - 8, 116, 16);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 10px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(lm.label, lm.x, lm.y + 3);
    }
    ctx.restore();
  }

  function drawIpeTree(tr) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.arc(tr.x + 3, tr.y + 4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1b4332";
    ctx.beginPath();
    ctx.arc(tr.x, tr.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tr.ipe || "#facc15";
    ctx.beginPath();
    ctx.arc(tr.x - 4, tr.y - 3, 5, 0, Math.PI * 2);
    ctx.arc(tr.x + 4, tr.y + 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTramoPipe(t) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (t.stationChecked) {
      ctx.strokeStyle = t.valveClosed ? "#475569" : t.hasLeak ? "#ff4d6d" : t.color;
      ctx.globalAlpha = t.hasLeak && !t.valveClosed ? 0.6 + Math.sin(animTime * 8) * 0.25 : 0.5;
      ctx.lineWidth = 6;
    } else {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 4;
    }
    ctx.beginPath();
    t.pipePath.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();
    ctx.restore();
  }

  function drawStation(t) {
    const s = t.station;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(s.x - 12, s.y - 10, 24, 22);
    ctx.fillStyle = t.stationChecked ? (t.hasLeak ? "#ff4d6d" : "#06d6a0") : "#0077b6";
    ctx.fillRect(s.x - 13, s.y - 12, 26, 22);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(s.x - 13, s.y - 12, 26, 22);
    ctx.fillStyle = "#0b132b";
    ctx.fillRect(s.x - 9, s.y - 9, 18, 8);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 8px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(s.label, s.x, s.y + 7);

    if (t.stationChecked) {
      const info = `${t.pressure} | ${t.temp}`;
      drawSpeechBubble(s.x, s.y - 22, info, t.hasLeak ? "#ff4d6d" : "#101726", t.hasLeak ? "#ffffff" : "#06d6a0");
    }
  }

  function drawValve(t) {
    const v = t.valve;
    ctx.fillStyle = "#0e131d";
    ctx.beginPath();
    ctx.arc(v.x, v.y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = t.valveClosed ? "#06d6a0" : t.stationChecked && t.hasLeak ? "#ff4d6d" : "#ffd166";
    ctx.beginPath();
    ctx.arc(v.x, v.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#101726";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(v.x - 7, v.y);
    ctx.lineTo(v.x + 7, v.y);
    ctx.moveTo(v.x, v.y - 7);
    ctx.lineTo(v.x, v.y + 7);
    ctx.stroke();

    ctx.fillStyle = t.valveClosed ? "#06d6a0" : "#ffd166";
    ctx.font = "bold 9px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(t.valveClosed ? `${v.label} (OFF)` : v.label, v.x, v.y + 23);
  }

  function drawLeakSpot() {
    ctx.strokeStyle = leakTramo.valveClosed ? "#06d6a0" : "#ff4d6d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(leakPoint.x, leakPoint.y, 15 + Math.sin(animTime * 10) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = leakTramo.valveClosed ? "#ffd166" : "#ff4d6d";
    ctx.beginPath();
    ctx.arc(leakPoint.x, leakPoint.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHazard(h) {
    const pulse = 1 + Math.sin(animTime * 8) * 0.14;
    ctx.fillStyle = "rgba(255, 77, 109, 0.25)";
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * 1.4 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff9f1c";
    ctx.beginPath();
    ctx.moveTo(h.x, h.y - 11);
    ctx.lineTo(h.x - 9, h.y + 9);
    ctx.lineTo(h.x + 9, h.y + 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 9px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(h.label, h.x, h.y - 14);
  }

  function drawNPC(npc) {
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(npc.x, npc.y + 11, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4a261";
    ctx.fillRect(npc.x - 6, npc.y - 2, 12, 13);
    ctx.fillStyle = "#ffcdb2";
    ctx.beginPath();
    ctx.arc(npc.x, npc.y - 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 9px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(npc.name, npc.x, npc.y + 22);
  }

  function drawCar(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle || 0);

    // Farol
    const grad = ctx.createLinearGradient(c.w / 2, 0, c.w / 2 + 75, 0);
    grad.addColorStop(0, "rgba(255, 243, 176, 0.36)");
    grad.addColorStop(1, "rgba(255, 243, 176, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(c.w / 2, -8);
    ctx.lineTo(c.w / 2 + 75, -22);
    ctx.lineTo(c.w / 2 + 75, 22);
    ctx.lineTo(c.w / 2, 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(-c.w / 2 + 3, -c.h / 2 + 4, c.w, c.h);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.fillStyle = "#bde0fe";
    ctx.fillRect(c.w / 2 - 14, -c.h / 2 + 3, 9, c.h - 6);
    ctx.fillStyle = "#ff4d6d";
    ctx.fillRect(-c.w / 2, -c.h / 2 + 2, 3, 5);
    ctx.fillRect(-c.w / 2, c.h / 2 - 7, 3, 5);

    ctx.restore();
  }

  function drawCoopPartner() {
    const ch = CHARACTERS[coopPartner.key];
    const bob = coopPartner.moving ? Math.abs(Math.sin(coopPartner.stepPhase)) * 3 : 0;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(coopPartner.x, coopPartner.y + 14, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const spriteH = 54;
    const aspect = ch && ch.loaded && ch.img.naturalHeight > 0 ? ch.img.naturalWidth / ch.img.naturalHeight : 0.45;
    const spriteW = Math.round(spriteH * aspect);
    ctx.save();
    ctx.translate(coopPartner.x, coopPartner.y + 12 - bob);
    ctx.scale(coopPartner.facing, 1);
    if (ch && ch.loaded) ctx.drawImage(ch.img, -spriteW / 2, -spriteH, spriteW, spriteH);
    else { ctx.fillStyle = "#ff4d6d"; ctx.fillRect(-10, -34, 20, 34); }
    ctx.restore();

    const tagW = 58;
    const tagX = coopPartner.x - tagW / 2;
    const tagY = coopPartner.y - spriteH - 10 - bob;
    ctx.fillStyle = "#101726";
    ctx.fillRect(tagX, tagY, tagW, 14);
    ctx.strokeStyle = "#06d6a0";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tagX, tagY, tagW, 14);
    ctx.fillStyle = "#06d6a0";
    ctx.font = "bold 9px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(coopPartner.name, coopPartner.x, tagY + 10);
  }

  function drawPlayer() {
    if (invulnTimer > 0 && Math.floor(invulnTimer * 12) % 2 === 0) return;

    const bob = player.moving ? Math.abs(Math.sin(player.stepPhase)) * 3 : 0;
    const tilt = player.moving ? Math.sin(player.stepPhase) * 0.06 : 0;

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 14, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const spriteH = 54;
    const charObj = CHARACTERS[selectedCharKey];
    const aspect = charObj && charObj.loaded && charObj.img.naturalHeight > 0
      ? charObj.img.naturalWidth / charObj.img.naturalHeight
      : 0.45;
    const spriteW = Math.round(spriteH * aspect);

    ctx.save();
    ctx.translate(player.x, player.y + 12 - bob);
    ctx.rotate(tilt);
    ctx.scale(player.facing, 1);

    if (charObj && charObj.loaded) {
      ctx.drawImage(charObj.img, -spriteW / 2, -spriteH, spriteW, spriteH);
    } else {
      ctx.fillStyle = "#0077b6";
      ctx.fillRect(-10, -34, 20, 34);
    }
    ctx.restore();

    const tagW = 58;
    const tagH = 14;
    const tagX = player.x - tagW / 2;
    const tagY = player.y - spriteH - 10 - bob;

    ctx.fillStyle = "#101726";
    ctx.fillRect(tagX, tagY, tagW, tagH);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 1;
    ctx.strokeRect(tagX, tagY, tagW, tagH);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 10px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(player.name, player.x, tagY + 10);
  }

  function drawMinimap() {
    const cssW = canvas.width / dpr;
    const mw = Math.min(165, Math.max(105, Math.round(cssW * 0.24)));
    const mh = Math.round(mw * 0.6);
    const mx = 10;
    const my = 10;
    const sx = mw / activeLevel.worldW;
    const sy = mh / activeLevel.worldH;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "rgba(10, 16, 28, 0.85)";
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mx, my, mw, mh);

    // Avenidas no minimapa
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    for (const r of activeLevel.roads) {
      ctx.beginPath();
      ctx.moveTo(mx + r.x1 * sx, my + r.y1 * sy);
      ctx.lineTo(mx + r.x2 * sx, my + r.y2 * sy);
      ctx.stroke();
    }

    // Lagos no minimapa
    ctx.fillStyle = "#0284c7";
    for (const lk of activeLevel.lakes || []) {
      ctx.beginPath();
      ctx.ellipse(mx + lk.x * sx, my + lk.y * sy, lk.rx * sx, lk.ry * sy, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tasks pendentes no minimapa
    for (const tk of regionTasks) {
      ctx.fillStyle = tk.done ? "#06d6a0" : "#38bdf8";
      ctx.fillRect(mx + tk.x * sx - 3, my + tk.y * sy - 3, 6, 6);
    }

    // Válvulas no minimapa
    for (const t of tramos) {
      ctx.fillStyle = t.valveClosed ? "#06d6a0" : "#ffd166";
      ctx.beginPath();
      ctx.arc(mx + t.valve.x * sx, my + t.valve.y * sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Jogador no minimapa
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(mx + player.x * sx, my + player.y * sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpeechBubble(x, y, text, bg, fg) {
    ctx.font = "bold 10px Courier New";
    const padding = 7;
    const width = ctx.measureText(text).width + padding * 2;
    const bx = Math.max(8, Math.min(activeLevel.worldW - width - 8, x - width / 2));
    const by = Math.max(8, y - 20);

    ctx.fillStyle = bg;
    ctx.fillRect(bx, by, width, 20);
    ctx.strokeStyle = "#101726";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, width, 20);

    ctx.fillStyle = fg;
    ctx.textAlign = "left";
    ctx.fillText(text, bx + padding, by + 13);
  }

  function loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0);
    lastTimestamp = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(loop);
  }

  loadLevel(0);
  requestAnimationFrame(loop);
})();
