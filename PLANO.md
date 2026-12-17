# PLANO — Salas Online 1v1 (v14)

## Arquitetura da Solução
1. **Camada de Rede (`src/net_lobby.js`):**
   - Gerencia criação de sala (código 4 dígitos, nome, pública/privada, senha, modo, personagem P1), listagem de salas públicas, validação de senha e limite `2/2`, e troca de pacotes `input` (P2 -> P1) e `state` (P1 -> P2).
2. **UI de Lobby Online (`index.html`, `src/style.css`):**
   - Botão `🌐 SALAS ONLINE (1v1)` no menu principal abrindo painel com abas **Salas Públicas / Entrar por Código** e **Criar Sala**, além de sala de espera (`1/2 aguardando...` -> `▶ INICIAR PARTIDA`).
3. **Suporte Remoto nos 3 Modos Arcade (`src/fight_mode.js`, `src/soccer_mode.js`, `src/footvolley_mode.js`, `src/game.js`):**
   - Aceitar `p2Input` remoto no lugar da IA do Bot quando em partida online, e métodos `getNetState()` / `applyNetState()` para o Convidado renderizar o estado fielmente.

## Dependência Pendente de Definição
- **Infraestrutura de salas públicas:** Firebase Realtime Database (gratuito, suporta lista pública e 4G/rede corporativa) vs PeerJS (sem conta, porém sem lista pública global).
