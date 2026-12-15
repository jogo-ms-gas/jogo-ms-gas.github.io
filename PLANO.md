# PLANO — Operação Gás Seguro & Modos Arcade [v11]

## 1. Arquitetura Modular
- `src/fight_mode.js` (novo): Motor completo da Luta 1v1 (física de pulo/chão, hitboxes de soco/chute, partículas de impacto, barras de HP, IA do Bot, tela de K.O.).
- `src/soccer_mode.js` (novo): Motor completo do Futebol Cabeçudo 2D (física da bola, traves, detecção de gol, comemoração, renderização com cabeça aumentada e IA do Bot).
- `index.html` + `src/style.css`:
  - Botões `🥊 LUTA 1v1` e `⚽ FUTEBOL CABEÇUDO` no menu inicial.
  - Seletor simples de oponente (`ALEATÓRIO` ou escolher qualquer um dos 18 personagens).
  - Controles touch extras para Luta/Futebol (`PULAR`, `ATACAR/CHUTAR`, `ESPECIAL`).
- `src/game.js`: Integração dos novos estados `FIGHT` e `SOCCER`, retorno limpo ao menu ao terminar e sincronia com os controles touch.
