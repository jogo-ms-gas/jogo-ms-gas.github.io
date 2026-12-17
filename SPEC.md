# SPEC — Salas Online 1v1 (v14)

## 1. Problema
Atualmente os modos **Luta 1v1**, **Futebol Cabeçudo** e **Futevôlei** só funcionam localmente contra o Bot. O usuário quer criar **salas online** dentro do site para duas pessoas jogarem juntas em dispositivos diferentes (ex: PC vs Celular), com nome da sala, código, opção pública/privada, senha opcional e limite de 2 jogadores.

## 2. Objetivo
Permitir criar e entrar em **salas online 1v1** nos modos **Luta 1v1**, **Futebol Cabeçudo** e **Futevôlei**, com sincronização em tempo real entre Host (P1) e Convidado (P2).

## 3. Entradas e Saídas
- **Entradas (Lobby Online):**
  - **Criar Sala:** Modo (`Luta`, `Futebol` ou `Futevôlei`), Nome da sala, Visibilidade (`Pública` ou `Privada`), Senha opcional, Personagem do Host (P1). Gera código de 4 dígitos (ex: `4821`).
  - **Entrar em Sala:** Clicar em uma sala pública da lista (ou digitar o código da sala privada), informar senha (se houver) e escolher Personagem do Convidado (P2).
  - **Controles em jogo:** P1 envia inputs locais ao motor; P2 envia inputs (`mx`, `jump`, `act1`, `act2`) via rede para o Host, que simula a física e transmite o estado da partida para P2.
- **Saídas:**
  - Partida 1v1 sincronizada em tempo real (PC/Celular), limite estrito de 2 jogadores por sala (3ª pessoa recebe `"Sala cheia (2/2)"`).

## 4. Regras de Negócio
1. **Capacidade:** Máximo **2 jogadores** por sala (`host` = P1, `guest` = P2).
2. **Privacidade:** Salas **Públicas** aparecem na lista do Lobby; salas **Privadas** só podem ser acessadas pelo código.
3. **Senha:** Se a sala tiver senha, exige conferência antes de liberar entrada do P2.
4. **Autoridade do Host:** O navegador do Host calcula física/colisões/placar e envia snapshots de estado (`20–30 Hz`) para o Convidado, evitando dessincronização.

## 5. Casos de Aceite
| Caso | Entrada | Saída Esperada |
| :--- | :--- | :--- |
| S1 | P1 cria sala pública sem senha no PC | Sala aparece na lista com código e status `1/2` |
| S2 | P2 entra pelo celular (ou por código se privada) | Sala passa para `2/2`, P1 e P2 veem ambos os personagens e iniciam |
| S3 | P3 tenta entrar na mesma sala | Acesso bloqueado com aviso `"Sala cheia (2/2)"` |
| S4 | P2 tenta entrar em sala com senha errada | Acesso bloqueado com aviso `"Senha incorreta"` |
| S5 | P2 aperta Pular/Chutar/Mover no celular | Boneco de P2 responde na tela de P1 e de P2 em tempo real |

## 6. Fora de Escopo
- Modo História (CGR/Campo Grande) cooperativo online.
- Salas com mais de 2 jogadores.
