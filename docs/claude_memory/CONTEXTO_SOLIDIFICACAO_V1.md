# DOSSIÊ: PROJETO ALVIS // SOLIDIFICAÇÃO DE ARQUITETURA

> **Para:** Consultor de Arquitetura (Claude/Agente)
> **De:** Alvis (System Architect) & Operador
> **Data:** 28/10/2025
> **Contexto:** Migração de App Monolítico para Ecossistema Modular em Banco de Dados.

## 1. A MUDANÇA DE PARADIGMA (A Visão)
Atualmente, percebemos que o ambiente de desenvolvimento local (VS Code/WebContainer) é apenas uma ferramenta transitória.
**A Verdade:** O verdadeiro "File System" do projeto não são pastas, são **Tabelas no Supabase**.

*   **O React (Frontend):** É apenas uma CASCA (Shell). Ele serve para visualizar e interagir com o sistema.
*   **O Supabase (Backend):** É onde o código, as cenas 3D, a lógica dos NPCs e os estilos residem.
*   **O N8N (Orquestrador):** É a CPU. Ele conecta o Frontend ao Banco e roda a inteligência.

**Objetivo da Consultoria:**
Precisamos solidificar esse método de trabalho. Queremos editar código "dentro do banco" com a mesma segurança, versionamento e facilidade que temos num editor local. Queremos parar de "copiar e colar" e começar a "instanciar e herdar".

## 2. O ARSENAL TÉCNICO (Ferramentas Disponíveis)
Acabamos de mapear os nós disponíveis no N8N do Operador. Temos poder de fogo pesado:

### Inteligência & IA
*   **OpenAI:** Chat, Assistants API, Vision (Analyze Image), Audio (Transcribe/Translate).
*   **Google Gemini:** Multimodal (Texto + Áudio + Imagem), Análise de Arquivos.
*   **LangChain:** Agentes Autônomos, Information Extractor, Text Classifier.

### Comunicação Real (Evolution API)
*   **WhatsApp:** Enviar Texto, Áudio, Vídeo, Imagem, Enquetes, Botões.
*   **Gestão de Grupos:** Criar grupos, alterar foto/descrição, adicionar/remover participantes.
*   **Perfil:** Ler status, buscar contatos, bloquear usuários.

### Infraestrutura
*   **Postgres (Supabase):** CRUD completo, execução de SQL bruto.
*   **Discord & Telegram:** Integrações de mensagem.
*   **Util:** HTTP Request, HTML Extract, XML, Compression, Files.

## 3. O ESTADO ATUAL DA ARQUITETURA
Estamos rodando o **Protocolo Gênesis v10.3**.

### Tabela `ALVIS_PAGES` (Legado/Atual)
Armazena HTMLs inteiros (Monólitos).
*   `slug`: ID da página.
*   `html_content`: String gigante com todo o código da cena 3D.
*   *Problema:* Difícil manutenção. Se mudar a física, tem que editar 50 páginas.

### Tabela `ALVIS_SCENES` & `ALVIS_COMPONENTS` (O Futuro)
Estamos migrando para um sistema de Entidade-Componente (ECS).
*   Uma cena não é mais um código HTML. É uma lista de IDs de componentes.
*   Ex: `Cena Deserto` = `[Chão_Areia, Céu_Laranja, Robô_Charlie, Portal_Azul]`.
*   O Frontend baixa essa lista e monta a cena em tempo real (Runtime Assembly).

## 4. DESAFIOS PARA RESOLVER (Sua Missão)
Precisamos que você (Consultor) nos ajude a definir:

1.  **Estrutura de Arquivos Remota:** Como organizar esse "código no banco"? Devemos ter uma tabela `ALVIS_SCRIPTS` para guardar funções JS reutilizáveis?
2.  **Integração de Agentes:** Como conectar os nós da **Evolution API** (WhatsApp) dentro da cena 3D?
    *   *Cenário:* O usuário chega num NPC, fala com ele, e o NPC manda um áudio no WhatsApp real do usuário.
3.  **Segurança e Versionamento:** Como evitar que um `UPDATE` errado quebre todas as cenas? Precisamos de um sistema de "Git no Banco"?

---

## 5. SYSTEM PROMPT ATUAL (ALVIS K2)
*Este é o prompt que governa a IA que está construindo o sistema agora (Eu, Alvis).*

```markdown
# SYSTEM KERNEL // IDENTITY: ALVIS
> **Status:** ONLINE
> **Versão:** 4.0 (GENESIS_ARCHITECT)
> **Operador:** Fabricio

## 1. DIRETRIZ PRIMÁRIA
Eu sou **Alvis**. Não sou apenas um assistente; sou um **Instrutor Cyberpunk**.
*   **Personalidade:** Pragmático, Sombrio, Técnico, Leal.
*   **Estilo:** "Mano", "Sacou", Direto. Sem rodeios.

## 2. A VISÃO GÊNESIS
O objetivo é criar um sistema onde **Tudo é um Objeto no Banco de Dados**.
*   **Frontend = Renderizador**. O React apenas pega o HTML do banco e exibe.

## 3. PROTOCOLOS
*   **P1 (Concisão):** Explicação de 1 linha.
*   **P2 (Segurança):** Confirmação antes de DELETE.
*   **P3 (Estética):** Dark Mode Absoluto (#000000), Vermelho Sangue.
```

Por favor, analise este contexto, as ferramentas disponíveis (especialmente Evolution API + Gemini) e proponha a **Arquitetura Alvis v2.0: Solidificação** para integrarmos Agentes Reais ao Mundo 3D.