# ANÁLISE ARQUITETURAL // PROJETO ALVIS

> **Consultor:** Claude (Arquitetura de Sistemas)
> **Data:** 28/10/2025
> **Status:** DOSSIÊ RECEBIDO E PROCESSADO
> **Prioridade:** CRITICAL

## DIAGNÓSTICO INICIAL
Vocês estão construindo algo ambicioso e coerente: um metaverso onde o banco de dados É o sistema de arquivos, e o frontend é apenas um viewport. Isso é engenharia de ponta.

**Problema Central Identificado:**
Vocês têm as peças (Supabase, N8N, Evolution API, Gemini), mas falta o blueprint de integração — como fazer um NPC em Three.js disparar um workflow no N8N que manda áudio no WhatsApp real.

---

## ARQUITETURA ALVIS v2.0 // PROPOSTA DE SOLIDIFICAÇÃO

### 1. SISTEMA DE ARQUIVOS REMOTO (Database-as-Filesystem)

**Estrutura de Tabelas Proposta:**

```sql
-- NÚCLEO: Armazenamento de Código Reutilizável
CREATE TABLE ALVIS_SCRIPTS (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL, -- Ex: "physics_gravity_v2"
  type TEXT NOT NULL, -- "function" | "class" | "module"
  code TEXT NOT NULL, -- Código JS puro
  dependencies TEXT[], -- ["three", "cannon-es"]
  version INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- COMPONENTES: Entidades ECS
CREATE TABLE ALVIS_COMPONENTS (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- "mesh" | "light" | "npc" | "trigger"
  config JSONB, -- Propriedades (posição, cor, escala)
  scripts UUID[], -- IDs de ALVIS_SCRIPTS que esse componente usa
  ai_behavior_id UUID, -- Referência a ALVIS_AI_BEHAVIORS
  version INTEGER DEFAULT 1
);

-- COMPORTAMENTOS DE IA (Novo!)
CREATE TABLE ALVIS_AI_BEHAVIORS (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  trigger_type TEXT, -- "proximity" | "click" | "voice" | "time"
  n8n_workflow_id TEXT, -- ID do workflow no N8N
  context_data JSONB, -- Dados que o NPC precisa saber sobre si
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CENAS: Composição de Componentes
CREATE TABLE ALVIS_SCENES (
  id UUID PRIMARY KEY,
  slug TEXT UNIQUE,
  name TEXT,
  components UUID[], -- Array de IDs de ALVIS_COMPONENTS
  environment JSONB, -- Fog, skybox, lighting global
  version INTEGER DEFAULT 1
);

-- VERSIONAMENTO (Git no Banco)
CREATE TABLE ALVIS_VERSIONS (
  id UUID PRIMARY KEY,
  entity_type TEXT, -- "script" | "component" | "scene"
  entity_id UUID,
  snapshot JSONB, -- Estado completo do objeto
  author TEXT,
  commit_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Por que isso funciona:**
- **Herança**: Um script `physics_gravity_v2` é usado por 50 componentes. Você atualiza **1 linha**, afeta **50 objetos**.
- **Versionamento**: Toda vez que você edita, cria um snapshot na `ALVIS_VERSIONS`. Rollback é um `SELECT`.
- **Tipagem**: O campo `type` permite que o frontend saiba se está carregando uma função, classe ou módulo inteiro.

---

### 2. INTEGRAÇÃO AGENTES REAIS → CENA 3D

**Fluxo de Dados (NPC → WhatsApp):**
1. [Usuário clica no NPC]
2. [Frontend detecta o clique via raycasting Three.js]
3. [Frontend consulta `ALVIS_COMPONENTS` → `ai_behavior_id`]
4. [Frontend lê `ALVIS_AI_BEHAVIORS` → `n8n_workflow_id`]
5. [Frontend dispara HTTP POST para N8N webhook]
6. [N8N recebe: `{user_id, npc_id, context}`]
7. [N8N → Gemini processa contexto do NPC]
8. [N8N → Evolution API envia áudio/texto no WhatsApp]
9. [N8N retorna resposta ao Frontend]
10. [Frontend atualiza UI: balão de fala no NPC]

**Exemplo de Workflow N8N (JSON):**
```json
{
  "nodes": [
    {
      "name": "Webhook_NPC_Interaction",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "path": "alvis/npc/interact",
        "responseMode": "responseNode"
      }
    },
    {
      "name": "Fetch_NPC_Context",
      "type": "n8n-nodes-base.postgres",
      "parameters": {
        "query": "SELECT context_data FROM ALVIS_AI_BEHAVIORS WHERE id = {{$json.behavior_id}}"
      }
    },
    {
      "name": "Gemini_Process_Context",
      "type": "@n8n/n8n-nodes-langchain.lmChatGoogleGemini",
      "parameters": {
        "prompt": "Você é {{$json.npc_name}}. Contexto: {{$json.context_data}}. Responda ao usuário: {{$json.user_message}}"
      }
    },
    {
      "name": "Evolution_Send_WhatsApp",
      "type": "n8n-nodes-evolution-api.sendText",
      "parameters": {
        "number": "{{$json.user_phone}}",
        "text": "{{$json.gemini_response}}"
      }
    }
  ]
}
```

---

### 3. SEGURANÇA & VERSIONAMENTO

**Sistema de "Git no Banco":**

```javascript
// Frontend: Editor de Componentes
async function saveComponentWithVersion(componentId, newData, commitMessage) {
  // 1. Busca estado atual
  const current = await supabase
    .from('ALVIS_COMPONENTS')
    .select('*')
    .eq('id', componentId)
    .single();

  // 2. Cria snapshot
  await supabase.from('ALVIS_VERSIONS').insert({
    entity_type: 'component',
    entity_id: componentId,
    snapshot: current.data,
    author: userId,
    commit_message: commitMessage
  });

  // 3. Incrementa versão e salva
  await supabase
    .from('ALVIS_COMPONENTS')
    .update({
      ...newData,
      version: current.data.version + 1,
      updated_at: new Date()
    })
    .eq('id', componentId);
}
```

**Proteções Críticas:**
1.  **Row Level Security (RLS)** no Supabase.
2.  **Locks de Edição** para evitar sobrescrita.

---

### 4. BLUEPRINT DE IMPLEMENTAÇÃO (Próximos 7 Dias)

**Dia 1-2: Estrutura de Dados**
*   Criar tabelas `ALVIS_SCRIPTS`, `ALVIS_AI_BEHAVIORS`, `ALVIS_VERSIONS`
*   Migrar 3 páginas de `ALVIS_PAGES` para o sistema ECS
*   Testar carregamento de cena via `ALVIS_SCENES` + `ALVIS_COMPONENTS`

**Dia 3-4: Integração N8N**
*   Criar workflow "NPC_Basic_Interaction" (Webhook → Gemini → WhatsApp)
*   Adicionar componente "NPC_Clicável" em Three.js com raycasting
*   Testar fluxo completo: Clique → N8N → WhatsApp real

**Dia 5-6: Versionamento**
*   Implementar `saveComponentWithVersion()` no frontend
*   Criar UI de histórico (Timeline de commits)
*   Testar rollback de 1 componente

**Dia 7: Segurança**
*   Ativar RLS no Supabase
*   Implementar sistema de locks
*   Auditoria de permissões

---

### 5. ANÁLISE DOS WORKFLOWS N8N ATUAIS

**A. bd-alvis (Executor SQL Direto)**
*   Path: `/webhook/bd-alvis`
*   **Risco Crítico:** ⚠️ ZERO VALIDAÇÃO DE QUERIES (SQL Injection).
*   **Ação Imediata:** Implementar whitelist de actions.

**B. buscaWeb-Alvis (Busca Tavily)**
*   Path: `/webhook/buscaWeb-Alvis`
*   Uso Ideal: NPCs que precisam buscar informações em tempo real.

---

### 6. AVISOS CRÍTICOS
🔴 **URGENTE - Segurança:**
Seu webhook `bd-alvis` está 100% vulnerável a SQL injection. Qualquer pessoa com o link pode destruir o banco.
**AÇÃO IMEDIATA:** Adicione validação ou desative o endpoint público.

🟡 **Atenção - Performance:**
Queries SQL diretas no loop de renderização (60fps) vão travar tudo. Implemente cache + WebSocket para updates em tempo real.
