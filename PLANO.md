# PLANO — Modo Futevôlei 1v1 (v13)

## Arquitetura da Solução
1. **Novo Módulo `src/footvolley_mode.js`:**
   - Implementar `window.FootvolleyMode` (`init`, `update`, `draw`) com:
     - **Arena de Areia:** pôr-do-sol dourado, palmeiras, quadra de areia com linhas demarcadas, rede central com fita superior física, torcida na beira da quadra e partículas de areia ao pular/cair.
     - **Física e Regras:** saque alternado, contador de toques (`1/3..3/3`), toque de levantada, ataque/shark attack (com giro cômico no ar), cabeceio, colisão física na fita da rede e detecção de ponto na areia.
     - **IA do Bot:** calcula onde a bola vai cair no lado direito, faz 1º toque de recepção/levantada quando possível e parte para o ataque/cabeceio por cima da rede.
     - **Caixas HQ:** `"LEVANTADA!"`, `"SHARK ATTACK!"`, `"BICICLETA!"`, `"NA REDE!"`, `"CAIU NA AREIA!"`, `"PONTOOO!"`.
2. **Integração no Menu e Loop (`index.html`, `src/style.css`, `src/game.js`):**
   - Carregar `src/footvolley_mode.js` em `index.html` e adicionar o card `🏐 FUTEVÔLEI` em `#menuModeStep` (ajustando `.mode-grid` para suportar 5 cards de forma responsiva).
   - Adicionar estado `FOOTVOLLEY` em `src/game.js`, suporte aos 3 botões touch (`PULAR`, `TOQUE`, `ATAQUE`), buffers de entrada e tela final.

## Riscos e Mitigações
- **Ritmo da bola muito rápido no celular:** Ajustar gravidade (`820`) e altura da quadra para dar boa leitura e tempo de reação no touch.
