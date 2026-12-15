# SPEC — Operação Gás Seguro & Modos Arcade (v12)

## 1. Problema
Na v11, os modos **Luta 1v1** e **Futebol Cabeçudo** funcionam, mas apresentam:
- Gráficos muito simples (fundo chapado sem cenário detalhado da MS Gás ou estádio, ataques representados apenas por círculos coloridos).
- Física e dinâmica rasas (jogadores atravessam uns aos outros, sem colisão de corpo/chuteira na bola, sem hitstop/screen shake, sem voadora, sem quina de trave).
- Controles pouco responsivos (sem buffer de pulo/ataque, sensibilidade ruim do joystick para pulo acidental, teclas secundárias limitadas).
- Seletor de oponente pouco visível (`<select>` discreto) no menu inicial.
- Falta de animações engraçadas de soco/chute e caixas de efeitos estilo HQ/quadrinhos.

## 2. Objetivo
Elevar a qualidade visual, física, controles e humor dos modos **Luta 1v1** e **Futebol Cabeçudo**, com seletor visual claro de oponente e animações/caixas cômicas de soco, chute e gol.

## 3. Entradas e Saídas
- **Entradas:**
  - Menu inicial: escolha do jogador (`P1`) e escolha explícita do oponente (`P2`: qualquer um dos 18 personagens ou `ALEATÓRIO`) via seletor visual com prévia.
  - Controles PC: `A/D` ou `←/→` (mover), `W/↑` (pular), `Espaço/J/Z` (Soco / Chute Rasteiro), `E/K/F/X` (Chute / Chute Alto).
  - Controles Mobile: Joystick esquerdo suave (sem pulo acidental leve) + 3 botões independentes (`PULAR`, `SOCO/CHUTE`, `CHUTE/ALTO`) com suporte multi-touch simultâneo e buffer de entrada.
- **Saídas:**
  - Partidas em `960x540` com cenário rico, animações articuladas (braços/luvas, pernas/chuteiras, *squash & stretch*), partículas, *screen shake*, *hitstop* e caixas de onomatopeia HQ cômicas.

## 4. Regras de Negócio e Física
1. **Seleção de Oponente:** O usuário escolhe visualmente `VOCÊ (P1)` vs `ADVERSÁRIO (P2)` antes de iniciar `MODO LUTA 1v1` ou `FUTEBOL CABEÇUDO`, podendo alternar entre qualquer um dos 18 colegas ou `ALEATÓRIO`.
2. **Modo Luta 1v1 (`src/fight_mode.js`):**
   - Colisão corporal entre os lutadores (impede sobreposição total).
   - **Soco:** animação de braço esticado com luva gigante, alcance médio, dano 10, cooldown rápido, permite combo de 2 hits.
   - **Chute / Voadora:** no chão estica a perna com chuteira/bota gigante (dano 18, maior alcance e knockback); no ar executa **Voadora** com impulso horizontal!
   - **Impacto & Humor:** *hitstop* (0.05s), *screen shake*, poeira ao pular/aterrissar e **caixas HQ engraçadas** aleatórias (`"POW!"`, `"BICUDA!"`, `"TAPA!"`, `"VOADORA!"`, `"AI MEU GÁS!"`, `"TOME!"`).
   - **IA do Bot:** varia entre aproximação, recuo tático, pulo de esquiva e combos/voadoras.
3. **Modo Futebol Cabeçudo (`src/soccer_mode.js`):**
   - Colisão entre jogadores + colisão completa da bola com **cabeça gigante**, **tronco** e **chuteira**.
   - **Travessão real:** bola rebate na quina da trave com som metálico se bater no poste.
   - **Animação de Chute:** perna com chuteira gira em arco completo (0° a 105°) com rastro de vento; **Chute Alto** gera rastro de fogo/energia na bola e caixa HQ (`"BICUDA!"`, `"CHUTÃO!"`, `"NA GAVETA!"`, `"DEFESAÇA!"`, `"GOOOLAAÇO!"`).
   - **Virada automática:** jogadores sempre olham na direção da bola/movimento.

## 5. Casos de Aceite
| Caso | Entrada | Saída Esperada |
| :--- | :--- | :--- |
| A1 | Selecionar oponente específico no menu e clicar em Luta ou Futebol | Partida inicia exatamente contra o personagem escolhido |
| A2 | Pressionar Soco/Chute na Luta | Braço/perna anima visivelmente; acerto gera hitstop, tremor e caixa HQ engraçada |
| A3 | Chutar no ar na Luta | Executa Voadora com impulso horizontal e efeito visual |
| A4 | Acertar chute na bola ou na trave no Futebol | Perna gira, bola ganha rastro; gol exibe caixa/celebração e placar atualiza |
| A5 | Mover + pular + chutar no celular simultaneamente | Multi-touch responde sem travar joystick nem perder pulo (jump buffer) |

## 6. Fora de Escopo
- Modo multiplayer online em rede (continua 1v1 local contra Bot).
- Alteração das fases da campanha principal de Campo Grande.
