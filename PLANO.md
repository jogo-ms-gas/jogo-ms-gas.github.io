# PLANO — Operação Gás Seguro: Crise em Campo Grande [v10]

## 1. Alterações Técnicas
- `src/puzzles.js` + `src/style.css`: Adicionar as 4 novas tasks (`sensor_zero`, `pipe_weld`, `gauge_match`, `battery_swap`), totalizando 15 tasks no pool.
- `src/cgr_scene.js` + `src/game.js`: Desenhar colegas NPCs na Sala CGR (`Malu` e `Gomes`) e disparar diálogo inicial em múltiplas falas antes de liberar o café.
- `index.html` + `src/style.css` + `src/game.js`:
  - Meta `viewport` otimizada (`maximum-scale=1.0, user-scalable=no`) e `touch-action: none` no canvas/controles.
  - Joystick virtual (eventos `pointerdown/pointermove/pointerup` alimentando um vetor analógico + mapeamento para `keys` virtuais) e botão `AGIR` (simulando `Espaço` segurado/clicado).
  - Botão `📱` no HUD para alternar controles touch manualmente se desejar testar no PC.
- **Publicação GitHub Pages:**
  - Criar `.gitignore` limpo (ignorando `_temp*`, `__pycache__`, etc.).
  - `git init`, commit e criação do repositório `fernando-b-oliveira/Jogo_MS_Gas` + ativação de GitHub Pages na branch `main`.
