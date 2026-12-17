# CHANGELOG — Jogo_MS_Gas

## 2026-12-17 (v14.8)
- **Seletor Visual de Personagem no Online (`index.html`, `src/style.css`, `src/game.js`):** Substituído o `<select>` de nomes por faixa visual com os avatares pixel art dos 20 personagens (`#onlineCharGrid`), responsiva para celular e PC.
- **Troca de Modo na Sala Garantida (`src/net_lobby.js`, `src/game.js`):** `startMatch(mode)` agora grava o modo escolhido junto com `status: "playing"` e o convidado recarrega o estado completo da sala antes de iniciar, garantindo que Futebol, Futevôlei, Luta ou Campo Coop abram corretamente após trocar de modo.
- **Chute/Toque Preditivo 0 ms no Futebol e Futevôlei (`src/soccer_mode.js`, `src/footvolley_mode.js`):** Convidado agora aplica impulso preditivo imediato na bola ao chutar/levantar/atacar, igualando a precisão da Luta.

## 2026-12-17 (v14.7)
- **Correção de Pulo no Ar (Sem Câmera Lenta) + Retorno à Sala (`src/fight_mode.js`, `src/soccer_mode.js`, `src/footvolley_mode.js`, `src/net_lobby.js`, `index.html`, `src/game.js`):**
  - Reconciliação vertical do Guest bloqueada durante o pulo para o boneco nunca voltar no ar ou travar em câmera lenta.
  - Ao finalizar partida online, Host e Convidado retornam automaticamente para a Sala de Espera (com resultado exibido e seletor de modo `#waitModeSelect` para o Host) sem destruir a sala.

## 2026-12-17 (v14.6)
- **Predição Local (0 ms no próprio boneco) + Dead Reckoning (`src/fight_mode.js`, `src/soccer_mode.js`, `src/footvolley_mode.js`, `src/net_lobby.js`, `src/game.js`):**
  - O convidado (P2) agora movimenta, pula e anima golpes localmente em 0 ms com reconciliação suave ao receber o estado do Host.
  - Bola no Futebol e no Futevôlei transmite `vx`/`vy` e avança localmente entre pacotes, eliminando congelamentos em conexões de maior ping.
  - Retry automático do WebRTC P2P (`2.5s`, até 4x) com servidores STUN e indicador no HUD (`🟢 P2P DIRETO` vs `🟡 NUVEM`).

## 2026-12-17 (v14.5)
- **Redução de Delay pela Metade (`src/net_lobby.js`, `src/fight_mode.js`, `src/soccer_mode.js`, `src/footvolley_mode.js`):** Taxa de envio de estado aumentada para ~45 Hz (`22 ms`), envio de input do convidado reduzido para `12 ms` ao trocar comando, e convergência de interpolação elevada de `24–26` para `44–46` nos 3 modos.

## 2026-12-17 (v14.4)
- **Correção de Trava e Tempestade de Eventos (`src/net_lobby.js`, `src/game.js`):** Removido listener `value` do nó pai `rooms/<code>` (que duplicava todo o tráfego de `state`/`p2Input` 30x/s), passando a escutar apenas `status` e `guest` isoladamente; corrigido início de partida quando `gameState` estava em `VICTORY`/`GAME_OVER` e início imediato no Host.

## 2026-12-17 (v14.3)
- **WebSocket Persistente Firebase + Interpolação 60fps (`index.html`, `src/net_lobby.js`, `src/fight_mode.js`, `src/soccer_mode.js`, `src/footvolley_mode.js`):** Substituído o `fetch` REST bloqueante pelo SDK WebSocket oficial do Firebase Realtime Database (`firebase-database-compat.js`), adicionados servidores STUN ao PeerJS e implementada interpolação suave (`lerp`) no cliente Convidado para eliminar travamentos.

## 2026-12-17 (v14.2)
- **Zero Lag no Mesmo Wi-Fi / WebRTC Direto (`index.html`, `src/net_lobby.js`):** Adicionado transporte direto P2P via **WebRTC (PeerJS DataChannel)** a ~40 Hz (`~24ms`) para troca de estado e inputs durante a partida (mantendo o Firebase apenas para o Lobby e como fallback automático se alguma rede bloquear P2P).

## 2026-12-17 (v14.1)
- **Correção do Botão `🌐 SALAS ONLINE` (`src/game.js`):** Impedido que o clique em `#openOnlineLobbyBtn` disparasse o listener de `.mode-card` sem `data-mode`, abrindo o painel `#onlineOverlay` corretamente.
- **Botão `+ CRIAR SALA` visível + Modo Campo Cooperativo (`index.html`, `src/game.js`):** Adicionado atalho `+ CRIAR SALA` direto na tela de entrada e incluído `🚐 Campo Grande (Coop 2P)` no seletor de modo das salas online.

## 2026-12-17 (v14)
- **Salas Online 1v1 (`src/net_lobby.js`, `index.html`, `src/style.css`, `src/game.js`):** Lobby multiplayer via Firebase Realtime Database (`jogo-arcade-salas-default-rtdb.firebaseio.com`) com criação de sala (nome, código de 4 dígitos, pública/privada, senha opcional, limite estrito de 2 jogadores), listagem ao vivo de salas públicas e entrada por código.
- **Multiplayer nos 3 Modos Arcade (`src/fight_mode.js`, `src/soccer_mode.js`, `src/footvolley_mode.js`):** Sincronização em tempo real entre Host (P1) e Convidado (P2) para jogar PC ↔ Celular em **Luta 1v1**, **Futebol Cabeçudo** e **Futevôlei**.

## 2026-12-17 (v13.1)
- **Correção de Saque e Hitbox no Futevôlei (`src/footvolley_mode.js`):** Ajustada altura da bola no saque (`groundY - 82`), saque garantido ao pressionar `TOQUE`/`ATAQUE` (ou para o Bot sacar por cima da rede) e ampliada a área vertical de alcance do toque/cortada (`p.y - 132` até `p.y + 18`).

## 2026-12-17 (v13)
- **Modo Futevôlei 1v1 (`src/footvolley_mode.js`, `index.html`, `src/style.css`, `src/game.js`):** Arena de areia ao pôr-do-sol com palmeiras, torcida, rede central física (`NA REDE!`), limite de 3 toques por lado, levantada (`Espaço`/`TOQUE`), Shark Attack e Bicicleta no ar (`E`/`ATAQUE`), partida até 7 pontos e caixas HQ cômicas.

## 2026-12-16 (v12.4)
- **Correção dos Pés no Futebol Cabeçudo (`src/soccer_mode.js`):** Removidas as pernas duplicadas do recorte do sprite original (`ih * 0.52 .. 0.77` apenas tronco) e alinhadas as pernas articuladas com chuteira e animação de corrida/chute exatamente até a linha do gramado (`y = 0`).

## 2026-12-16 (v12.3)
- **Sprites Refeitos no Padrão 16-bit (`assets/gilmar_sprite.png`, `assets/joao_praia_sprite.png`):** Avatares de **Gilmar** e **João Praia** regerados no mesmo estilo pixel art chibi detalhado dos demais personagens, com fundo transparente recortado.

## 2026-12-16 (v12.2)
- **Novos Personagens / Skins (`assets/gilmar_sprite.png`, `assets/joao_praia_sprite.png`, `src/game.js`, `index.html`):** Adicionado **Gilmar** (chapéu marrom sertanejo, barba grisalha e camisa polo) e skin paralela **João Praia** (boné com protetor de nuca, óculos escuros e roupa de praia), totalizando 20 opções selecionáveis.
- **Correção de Layout Mobile (`src/style.css`):** Ajustado `.overlay-card` e `.char-selector` em telas de altura reduzida (`max-height: 540px`) e retrato (`max-width: 820px`) para evitar esmagamento da grade de personagens e manter rolagem suave.

## 2026-12-16 (v12.1)
- **Menu Dinâmico em 2 Etapas (`index.html`, `src/style.css`, `src/game.js`):** Primeiro escolhe o modo (`Modo História`, `Direto a Campo`, `Luta 1v1` ou `Futebol Cabeçudo`), depois escolhe `VOCÊ (P1)` e `RIVAL (BOT)` (ou `🎲 RIVAL ALEATÓRIO`), e então clica em `▶ JOGAR`.
- **Ergonomia dos Botões Touch (`src/style.css`):** Botão `PULAR` reposicionado embaixo à direita, `SOCO/RASTEIRO` em cima do de pular e `CHUTE/ALTO` ao lado esquerdo do de pular.

## 2026-12-15 (v12)
- **Seletor Visual `VOCÊ VS OPONENTE` (`index.html`, `src/style.css`, `src/game.js`):** Painel destacado no menu inicial com miniatura do jogador e do adversário escolhido (18 personagens ou Aleatório) + faixa clicável de retratos para Luta e Futebol.
- **Controles Responsivos & Buffer (`src/game.js`):** Adicionado buffer de entrada (140ms) para pulo/ataque/chute, mapeamento de teclas extras (`F`, `Z`, `X`) e ajuste do limiar de pulo no joystick para evitar pulos acidentais.
- **Reforma Luta 1v1 (`src/fight_mode.js`):** Pátio noturno MS Gás com tanques esféricos, tubulação amarela, refletores e torcida animada; colisão corporal, voadora no ar, *hitstop*, *screen shake*, *squash & stretch*, luva gigante no soco, botina gigante no chute e caixas explosivas HQ engraçadas (`"POW!"`, `"BICUDA!"`, `"VOADORA!"`, `"AI MEU GÁS!"`).
- **Reforma Futebol Cabeçudo (`src/soccer_mode.js`):** Estádio noturno MS Gás com arquibancada animada, placas de publicidade, refletores, rede quadriculada e quina física do travessão (`"CLANG!!"`), colisão completa cabeça+tronco+chuteira, rastro de fogo no chute alto e caixas HQ cômicas.

## 2026-12-15 (v11)
- **Modo Luta 1v1 (`src/fight_mode.js`):** Arena 2D MS Gás contra Bot (oponente escolhido ou aleatório entre os 18 personagens), com barras de HP, pulo, soco (`Espaço`/`E`), chute (`F`/`Shift`/botão `CHUTE`), efeitos de impacto e K.O.
- **Modo Futebol Cabeçudo (`src/soccer_mode.js`):** Partida 1v1 estilo *Head Soccer* contra Bot, com cabeçotes ampliados, física de bola com gravidade/rebote, traves nas duas pontas, placar, cronômetro de 60s, chute rasteiro (`Espaço`/`E`) e chute alto (`F`/`Shift`/botão `ALTO`).
- **Controles Touch e Seleção de Oponente (`index.html`, `src/style.css`, `src/game.js`):** Seletor de Bot (`#botSelect`) no menu inicial e botões dedicados de `PULAR` (`#touchJumpBtn`) e `CHUTE`/`ALTO` (`#touchAct2Btn`) nos modos Arcade.

## 2026-12-15 (v10)
- **+4 Tasks (15 no total):** Adicionadas **Zerar Sensor**, **Soldar Junta**, **Igualar Manômetros** e **Trocar Bateria** em `src/puzzles.js`.
- **Diálogos com Voz Retrô + CGR Viva:** Colegas **Malu** e **Gomes** visíveis na Sala CGR, diálogos pré-café e efeito de texto digitando com barulhinhos de fala (`voiceBlip`).
- **Controles Touch Mobile + PC:** Joystick virtual e botão `AGIR` com detecção automática de toque e botão `📱` no HUD, mantendo mouse e teclado no PC.

## 2026-12-15 (v9.2)
- **Novos Personagens:** Adicionadas caricaturas pixel art 16-bit de **Eduardo** e **Claudenis**, totalizando 18 personagens selecionáveis.

## 2026-12-15 (v9.1)
- **Mais Variação de Tasks (`src/puzzles.js`):** Adicionados mais 6 minigames estilo Among Us da área de gás (**Teste da Espuma**, **Dosar Odorizante**, **Apertar Flange em Cruz**, **Quadro Elétrico**, **Sintonizar Rádio CGR** e **Girar Volante de Purga**), totalizando **11 tasks aleatórias**.

## 2026-12-15 (v9)
- **Tasks Estilo Among Us (`src/puzzles.js`):** 5 minigames interativos da área de gás (**Ligar Fios do Sensor**, **Limpar Filtro de Gás**, **Calibrar 4 Válvulas (Sliders)**, **Código SCADAFlex** e **Painel de Segurança**).
- **Aleatoriedade e Investigação Completa (`src/game.js`):** Quantidade (`2` a `4` tasks) e tipos sorteados aleatoriamente por fase; contador `1. Tasks da Região (X/Y)` no HUD; o veredito (alarme falso vs vazamento real) só sai após concluir todas as tasks da região.

## 2026-12-15 (v8.5)
- **Personagens:** Personagem anterior renomeado para **Augusto** e adicionado o novo **Fernando** (cabelo curto sem chapéu, óculos escuros e echarpe roxa), totalizando 16 personagens selecionáveis.

## 2026-12-14 (v8.4)
- **Tela Cheia e Auto-Encaixe:** Adicionado botão de Tela Cheia (`⛶` / tecla `F`) e layout flexível responsivo que encaixa o jogo automaticamente em qualquer resolução ou nível de zoom do navegador.
- **Novos Personagens:** Adicionadas caricaturas pixel art 16-bit de **Fernando** e **Gabira**, totalizando 15 personagens selecionáveis.

## 2026-12-14 (v8.3)
- **Nova Personagem:** Adicionada caricatura pixel art 16-bit da **Malu** (com a caneca da MS Gás!), totalizando 13 personagens selecionáveis.

## 2026-12-14 (v8.2)
- **Novos Personagens:** Adicionadas caricaturas pixel art 16-bit da **Raissa** e do **Gomes**, totalizando 12 personagens selecionáveis.

## 2026-12-14 (v8.1)
- **Novo Personagem:** Adicionada caricatura pixel art 16-bit do **Gustavo** (com cabeça gigante!), totalizando 10 personagens selecionáveis.

## 2026-12-14 (v8)
- **Mistério do Vazamento Real:** A cada partida no Modo História, apenas 1 das 3 regiões tem o vazamento real; as outras 2 revelam alarme falso/pico de consumo após o puzzle da Estação e passam para o próximo técnico.
- **Puzzles Temáticos por Região (`src/puzzles.js`):**
  - *UFMS / Pioneiros:* Equalizar 3 registros (`A`, `B`, `C`) na faixa verde.
  - *Centro / Afonso Pena:* Repetir sequência de 3 luzes no painel digital.
  - *Indubrasil / BR-262:* Ajustar regulador de pressão (`- 0.5` / `+ 0.5`) até o alvo.

## 2026-12-14 (v7)
- **Diálogos RPG Retrô:** Caixa de diálogo com retrato na Sala CGR e falas personalizadas dos técnicos ao serem despachados.
- **3 Rotas na Viatura + Reclamações no Trânsito:** `Av. Costa e Silva`, `Av. Afonso Pena` e `Rodovia BR-262` (com caminhões e acostamento de terra), com balões do técnico reclamando do trânsito.
- **Experiência em Campo:** Banner de chegada na região, minigame rápido de manômetro (faixa verde 2x) para vedar o vazamento e Boletim Final da Ocorrência com ranking (`S`, `A`, `B`).

## 2026-12-14 (v6)
- **Geografia Real de Campo Grande (`1680x1020` + Câmera + Minimapa):**
  - Removida a grade 4x3 quadrada; agora as avenidas (incluindo diagonais como **BR-262**, **Altos da Afonso Pena** e **Saída Pioneiros**) cortam terreno urbano contínuo.
  - Adicionados marcos reais em estilo retrô: **Estádio Morenão** (oval), **Lago do Amor** (orgânico com ponte), **Praça Ary Coelho** (com chafariz), **Parque das Nações Indígenas** + **Córrego Prosa**, **Shopping CG** (em L com estacionamento), **Obelisco** e **Termelétrica/Carandá** com tanques.
  - Adicionado **Minimapa** no canto inferior esquerdo e carros seguindo rotas por waypoints.

## 2026-12-14 (v5)
- **Sala CGR (`src/cgr_scene.js`):** Visual retrô bonitinho fiel às fotos reais (6 TVs distintas, maletas PRESYS, janela com carro vermelho fora, ar-condicionado e armário).
- **Mapa Interativo de Campo Grande (`src/dispatch_ui.js`):** Regiões piscando no mapa, seleção por clique nas caricaturas dos técnicos e escolha de qual técnico controlar.
- **Viatura (`src/drive_minigame.js`):** Pista com canteiro central, ipês amarelos/roxos e postes noturnos.
- **Geografia de Campo Grande (`src/levels.js` + `src/game.js`):** Adicionados Lago do Amor / Córregos Prosa e Imbirussu com pontes, rotatórias (Obelisco, Coca-Cola, Trevo 262) e canteiros centrais arborizados.

## 2026-12-14 (v4)
- **Modo História (Lore em Campo Grande - MS):**
  - **Ato 1 (`src/cgr_scene.js`):** Sala da Gerência / CGR inspirada nas fotos reais (6 TVs na parede, café, mesas), com café -> alarme nas TVs -> acesso ao computador.
  - **Ato 2 (`src/dispatch_ui.js`):** Painel Supervisório com mapa de Campo Grande - MS (`UFMS / Pioneiros`, `Centro / Afonso Pena`, `Indubrasil / BR-262`) e despacho dos técnicos.
  - **Ato 3 (`src/drive_minigame.js` + `src/audio.js`):** Minigame da viatura MS Gás desviando de obstáculos com trilha sonora emocionante.
  - **Ato 4 (`src/game.js` + `src/levels.js`):** Widget de celular recebendo mensagens do chefe escolhido + fases ambientadas em regiões e locais reais de Campo Grande.

## 2026-12-14 (v3.3)
- **Novo Personagem:** Adicionada caricatura pixel art 16-bit do **Raul** (uniformizado da MS Gás), totalizando 9 personagens selecionáveis.

## 2026-12-14 (v3.2)
- **Novo Personagem:** Adicionada caricatura pixel art 16-bit do **Elvis**, totalizando 8 personagens selecionáveis.

## 2026-12-14 (v3.1)
- **Novos Personagens:** Adicionadas caricaturas pixel art 16-bit de **Mateus**, **Sergio** (com gorro de Natal), **Ademir** (com chapéu branco de estrela) e **João**, totalizando 7 personagens selecionáveis.

## 2026-12-14 (v3)
- **Correção de Bug:** Corrigido `playerStart` da Fase 3 (que nascia dentro do prédio `PORTARIA`) e validado spawn livre em todas as fases.
- **Seleção de Personagem:** Adicionados **André**, **Valdir** e **Felipe** em caricatura pixel art 16-bit no menu inicial.
- **Mecânica Elaborada em 3 Passos:**
  1. Checar Estações na calçada para ler Pressão (`bar`) e Temperatura (`°C`) e identificar o tramo com queda.
  2. Fechar a Válvula do tramo no meio da rua (desviando dos carros).
  3. Localizar o ponto exato pelo cheiro (PPM) e remendar o vazamento.

## 2026-12-14 (v2)
- Visual noturno com calçadas, postes de luz, faróis e caricatura pixel art.
