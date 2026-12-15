# PLANO — Reforma Gráfica, Física, Controles e Humor (v12)

## Arquitetura da Solução
1. **Seletor Visual de Adversário (`index.html`, `src/style.css`, `src/game.js`):**
   - Substituir o `<select>` discreto por um painel visual **"DESAFIO ARCADE: VOCÊ VS OPONENTE"** com miniatura do P1, `VS`, miniatura do oponente selecionado (ou `?` para Aleatório) e grade/botões rápidos de seleção para escolher facilmente quem enfrentar tanto na Luta quanto no Futebol.
2. **Controles Multi-touch + Buffer (`src/game.js`):**
   - Desacoplar teclado e joystick (não bloquear teclas se `joyVec` estiver inativo; aumentar limiar de pulo no joystick ou deixar pulo dedicado no botão `PULAR` / `W` / `↑`).
   - Adicionar **buffer de 120ms** para `jump`, `act1` e `act2`, além de mapear `F`, `X`, `Z`, `J`, `K`, `E`, `Espaço`.
   - Garantir que `touchstart` nos botões da direita nunca interfira no `joyTouchId` da esquerda.
3. **Modo Luta 1v1 Turbinado (`src/fight_mode.js`):**
   - **Cenário:** Pátio noturno detalhado da MS Gás com tanques esféricos de gás, tubulações amarelas com manômetros, refletores com feixe de luz, grade de proteção, chão com textura e **torcida de colegas MS Gás** animados ao fundo.
   - **Animações e Física:** Colisão corpo-a-corpo, *squash & stretch* no pulo/aterrissagem, braço com luva no soco, perna com bota na bicuda/voadora, *hitstop*, *screen shake*, partículas de poeira/estrelas e **caixas explosivas de HQ** com frases engraçadas.
4. **Futebol Cabeçudo Turbinado (`src/soccer_mode.js`):**
   - **Cenário:** Estádio noturno da MS Gás com arquibancada animada, placas de patrocínio (`MS GÁS`, `CAMPO GRANDE`, `GÁS NATURAL`), torres de refletores com luz volumétrica, gramado com faixas, marca do meio-campo e traves com rede quadriculada e quina física.
   - **Física e Humor:** Colisão jogador-jogador, cabeça+corpo+chuteira na bola, giro da bola com pentágonos desenhados, rastro de fogo no chute forte, animação real da chuteira girando e caixas de HQ cômicas nos chutes, defesas e gols.

## Riscos e Mitigações
- **Legibilidade no celular:** Manter elementos de fundo com contraste controlado para não confundir os lutadores/bola e garantir botões touch grandes e responsivos.
