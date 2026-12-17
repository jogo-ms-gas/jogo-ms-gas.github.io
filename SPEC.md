# SPEC — Modo Futevôlei 1v1 (v13)

## 1. Problema
O jogo possui os modos Luta 1v1 e Futebol Cabeçudo, mas falta um modo **Futevôlei** na areia para partidas rápidas de 1v1 contra o Bot usando qualquer um dos 20 personagens/skins (incluindo o João Praia).

## 2. Objetivo
Adicionar o modo **Futevôlei 1v1** (`FUTVOLEI`) jogável no navegador (PC e celular), com regras reais simplificadas (rede no meio, limite de 3 toques, sem deixar a bola cair na areia, levantada e ataque/cortada de pé/cabeça) e visual de arena de areia com efeitos HQ.

## 3. Entradas e Saídas
- **Entradas:**
  - Menu Etapa 1: novo card `🏐 FUTEVÔLEI` no `#menuModeStep`.
  - Menu Etapa 2: escolha de `VOCÊ (P1)` e `RIVAL (BOT)` (ou Aleatório).
  - Controles PC: `A/D` ou `←/→` (mover), `W/↑` (pular/cabecear), `Espaço/J/Z` (Levantada/Toque alto), `E/K/F/X` (Ataque/Cortada de pé).
  - Controles Touch: Joystick esquerdo + `PULAR` (embaixo), `TOQUE` (em cima) e `ATAQUE` (ao lado).
- **Saídas:**
  - Partida em `960x540` com quadra de areia, rede central física, contador de toques (`1/3`, `2/3`, `3/3`), placar até **7 pontos** (com diferença mínima de 2 pontos em 6x6), efeitos de areia e caixas HQ.

## 4. Regras de Negócio e Física
1. **Divisão da Quadra:** Rede central em `x = 480` (`netH = 115px`). P1 joga à esquerda (`x < 462`), Bot à direita (`x > 498`).
2. **Física da Bola:** Gravidade mais leve que o futebol para dar tempo de reação (`820 px/s²`), quique na fita superior da rede com som metálico/corda, e colisão com cabeça/tronco/pés.
3. **Limite de 3 Toques:** Cada lado pode dar até 3 toques consecutivos. Ao passar a bola por cima da rede, o contador zera e passa a contar para o outro lado. 4º toque dá ponto ao adversário.
4. **Ações do Jogador:**
   - **Toque / Levantada:** levanta a bola para cima/frente com controle (ideal para o 1º ou 2º toque antes de atacar).
   - **Ataque / Shark Attack:** chute forte para frente/baixo tentando matar o ponto na areia do rival (no ar vira **Bicicleta / Shark Attack** com giro!).
   - **Cabeceio automático:** pular e encostar na bola com a cabeça rebate para o outro lado ou para cima conforme o movimento.
5. **Fim de Partida:** Quem atingir **7 pontos** primeiro (com pelo menos 2 de vantagem) vence a partida.

## 5. Casos de Aceite
| Caso | Entrada | Saída Esperada |
| :--- | :--- | :--- |
| F1 | Selecionar `🏐 FUTEVÔLEI` no menu, escolher P1 e Rival, clicar em Jogar | Inicia partida na arena de areia com saque e placar 0 x 0 |
| F2 | Dar 1º toque (`Espaço`/botão) e depois 2º toque de Ataque (`E`/botão) | Bola sobe na levantada, zera ao cruzar a rede e vai forte no ataque com caixa HQ |
| F3 | Dar 4 toques seguidos sem cruzar a rede | Ponto automático para o adversário com aviso `"4 TOQUES!"` |
| F4 | Bola tocar a areia de um lado da quadra | Ponto para o lado oposto, partículas de areia e reinício no saque |
| F5 | Um dos jogadores atingir 7 pontos (vantagem >= 2) | Tela de vitória/derrota com opção de jogar novamente ou trocar modo |

## 6. Fora de Escopo
- Futevôlei em duplas (2v2) ou multiplayer online em rede.
