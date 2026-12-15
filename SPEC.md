# SPEC — Operação Gás Seguro & Modos Arcade [v11]

## 1. Objetivo
Adicionar **2 modos Arcade extras** ao jogo usando os 18 personagens da MS Gás, jogáveis contra a máquina (Bot) tanto no **PC** quanto no **Celular**:
1. **Modo Luta 1v1 (`FIGHT`):** Combate lateral 2D contra Bot (com escolha de adversário ou aleatório), movimentação, pulo, soco, chute e golpe especial.
2. **Modo Futebol Cabeçudo (`SOCCER`):** Estilo *Head Soccer* 2D lateral contra Bot (personagens com cabeça destacada/aumentada), física de bola com gravidade/quique, 2 traves, placar e cronômetro.

## 2. Regras de Negócio
1. **Seleção no Menu Principal:**
   - O menu inicial passa a oferecer os botões:
     - `MODO HISTÓRIA (SALA CGR)`
     - `IR DIRETO A CAMPO`
     - `🥊 MODO LUTA 1v1`
     - `⚽ FUTEBOL CABEÇUDO`
   - Antes de iniciar Luta ou Futebol, o jogador pode escolher seu personagem, escolher o oponente (ou `ALEATÓRIO`) e iniciar.
2. **Modo Luta 1v1 (`src/fight_mode.js`):**
   - Arena lateral (`960x540` escalada responsivamente) com 2 barras de HP no topo (`100` HP cada).
   - Controles PC: `A/D` (ou Setas) mover, `W`/`Seta Cima` pular, `J`/`Espaço` Soco, `K`/`E` Chute/Especial.
   - Controles Mobile: Joystick esquerda + botões `PULAR`, `SOCO`, `CHUTE`.
   - Bot persegue, pula e ataca com cooldown balanceado.
3. **Modo Futebol Cabeçudo (`src/soccer_mode.js`):**
   - Campo lateral com 2 traves e placar no topo (`60s` de partida ou vantagem no apito final).
   - Personagens renderizados em estilo **cabeçudo** (cabeça ampliada para cabecear a bola!).
   - Física de bola 2D (gravidade, quique no chão/traves, colisão com cabeça/corpo e chute com `Espaço`/`E` ou botão `CHUTAR`).
   - Bot acompanha a bola, pula para cabecear e chuta em direção ao gol adversário.

## 3. Casos de Aceite
| Caso | Entrada | Saída Esperada |
| :--- | :--- | :--- |
| CA-01 | Clicar em `🥊 MODO LUTA 1v1` e escolher/sortear oponente | Arena 1v1 abre; jogador e bot atacam, perdem HP e exibem vencedor. |
| CA-02 | Clicar em `⚽ FUTEBOL CABEÇUDO` | Campinho 2D abre com personagens cabeçudos, bola quicando, gols contabilizados e vencedor ao fim do tempo. |
| CA-03 | Testar no celular (touch) | Botões específicos do modo (Pular/Soco/Chute ou Pular/Chutar) funcionam junto com o joystick. |
