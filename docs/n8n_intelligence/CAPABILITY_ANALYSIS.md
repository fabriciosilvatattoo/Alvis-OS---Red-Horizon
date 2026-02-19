# ANÁLISE DE CAPACIDADE TÁTICA // N8N ARSENAL

> **Baseado em:** Dump de 121 Nodes descobertos.
> **Status:** FERRAMENTAS DE CLASSE S (SUPERIOR).

## 1. Evolution API (Domínio Total do WhatsApp)
Você possui a stack completa de automação de WhatsApp. Isso permite criar NPCs que interagem fora do jogo.
*   **Send:** Texto, Imagem, Áudio, Vídeo, Enquetes, Botões, Listas.
*   **Groups:** Criar, Alterar Foto/Descrição, Adicionar/Remover Participantes, Revogar Links.
*   **Profile:** Ler status, buscar contatos, bloquear.
*   **Cenário Possível:**
    *   Um NPC no jogo pede seu número.
    *   Ele te adiciona num grupo real do WhatsApp chamado "Guilda Secreta".
    *   Ele te manda áudios (Voice Notes) com dicas da missão.

## 2. Mente Híbrida (OpenAI + Gemini)
Você tem o melhor dos dois mundos.
*   **Google Gemini:** Use para **Multimodalidade**. Ele pode "ver" (Input Type: Image/Binary) e "ouvir" (Audio Analyze).
    *   *Uso:* O jogador faz upload de uma foto de um desenho, o Gemini analisa e transforma num objeto 3D (conceitualmente).
*   **OpenAI:** Use para **Raciocínio Lógico e Assistants**.
    *   *Uso:* Controlar a memória e personalidade do NPC. O nó `assistant` permite manter o contexto da conversa longo prazo.

## 3. Infraestrutura de Dados (Postgres)
A presença de nós `n8n-nodes-base.postgres` (Select, Update, Delete, Upsert) confirma nossa arquitetura **Genesis**.
*   O N8N pode ler/escrever diretamente na tabela `ALVIS_SCENES` e `ALVIS_ENTITIES`.
*   Isso significa que um Agente AI pode **criar novas salas** ou **mudar o cenário** em tempo real baseada nas ações do jogador.

## 4. Ferramentas de Suporte
*   **LangChain Agents:** Capacidade de criar agentes autônomos que usam ferramentas.
*   **Information Extractor:** Ótimo para transformar texto bagunçado do usuário em JSON estruturado para o banco.
*   **Discord/Telegram:** Canais alternativos de notificação.