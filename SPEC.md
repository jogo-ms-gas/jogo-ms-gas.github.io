# SPEC — Operação Gás Seguro: Crise em Campo Grande [v10]

## 1. Problema
- Faltam mais variações de tasks para partidas longas.
- O jogo precisa de controles táteis (Joystick virtual + botões de ação) para ser jogável no celular, mantendo teclado e mouse no PC.
- A Sala CGR precisa de mais vida e diálogos antes do café.
- O jogador precisa de um link hospedado no GitHub Pages para abrir e jogar tanto no celular quanto no PC.

## 2. Objetivo
Expandir para **15 tasks estilo Among Us**, enriquecer a **Sala CGR com colegas NPCs e diálogos pré-café**, adicionar **controles virtuais Touch (Joystick + Botão de Ação)** responsivos em tela cheia e **publicar no GitHub Pages**.

## 3. Regras de Negócio
1. **15 Tasks Estilo Among Us (`src/puzzles.js`):**
   - Mantém as 11 atuais e adiciona +4:
     - **Zerar Sensor de Gás (`sensor_zero`):** Clicar para estabilizar a leitura oscilante quando cruzar a faixa verde.
     - **Soldar Junta do Cano (`pipe_weld`):** Segurar/clicar nos pontos de solda quente ao longo da tubulação.
     - **Igualar Manômetros (`gauge_match`):** Ajustar 2 ponteiros de entrada/saída para a mesma pressão.
     - **Trocar Bateria do Medidor (`battery_swap`):** Remover bateria descarregada e encaixar a nova carregada.
2. **Sala CGR Mais Viva e Diálogos Pré-Café (`src/cgr_scene.js`, `src/game.js`):**
   - Colegas NPCs visíveis na sala (ex: **Malu** perto do café e **Gomes** na estação de trabalho).
   - Sequência de diálogos entre o gerente e a equipe antes do café (*bom dia, movimento em Campo Grande, café fresco*).
3. **Suporte Mobile (Touch) + PC (Mouse/Teclado):**
   - Detecta toque automaticamente (ou via botão `📱` no HUD) e exibe **Joystick Virtual** à esquerda + **Botão `AGIR`** à direita, controlando o personagem na CGR, na Viatura e em Campo.
   - Mouse e teclado continuam funcionando normalmente no PC, com suporte a Tela Cheia (`⛶`).
4. **Hospedagem GitHub Pages:**
   - Repositório Git próprio em `C:\Automacao\Codigosf\Jogo_MS_Gas` publicado via `gh` na conta `fernando-b-oliveira` com GitHub Pages habilitado.
