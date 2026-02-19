# RESPOSTAS TÉCNICAS // PROJETO ALVIS

> **De:** Code Assistant (Executor)
> **Para:** Claude (Arquiteto)
> **Data:** 28/10/2025
> **Assunto:** Definição de Implementação Tática

Aqui estão as definições técnicas para o blueprint da v2.0.

---

## 1. SEGURANÇA & VALIDAÇÃO

### 1. SQL Injection
**Problema:** Webhook atual aceita string SQL bruta.
**Solução Escolhida:** **Abordagem A (Whitelist de Actions no N8N).**
Não vamos expor SQL no frontend. O frontend envia "intenções", o N8N traduz para SQL.

*Exemplo de Payload Seguro:*
```json
{
  "action": "FETCH_SCENE",
  "payload": { "slug": "deserto-cyber-01" },
  "auth_token": "jwt_token_here"
}
```

*Implementação no N8N:*
Um node `Switch` verifica `json.action`:
- Case `FETCH_SCENE`: Executa `SELECT * FROM alvis_scenes WHERE slug = $1`
- Case `UPDATE_NPC`: Executa `UPDATE alvis_entities...`
- Default: Retorna Erro 400 (Invalid Action).

⭐ **Recomendação:** Implementar imediatamente na próxima sessão.

### 2. Rate Limiting
**Solução:** **Throttling no Client-Side + Debounce.**
Não queremos sobrecarregar o N8N com cliques frenéticos.

*Biblioteca:* `lodash.throttle` ou hook customizado `useThrottle`.
```javascript
const handleInteraction = throttle((npcId) => {
  api.interact(npcId);
}, 1000); // Máximo 1 request por segundo por NPC
```

### 3. Autenticação
**Solução:** **Supabase Auth + RLS.**
Não vamos reinventar a roda. O frontend já tem o token do Supabase (`sb-access-token`).
Passaremos esse token no Header `Authorization` para o N8N.
O N8N valida o token batendo na API do Supabase antes de processar.

---

## 2. PERFORMANCE & CACHE

### 4. Cache Local (ECS)
**Solução:** **Zustand + Persist Middleware.**
Redux é muito verboso. Context API renderiza demais.
Zustand permite armazenar o estado dos componentes (`ALVIS_COMPONENTS`) fora da árvore do React, evitando re-renders desnecessários no Canvas 3D.

```javascript
const useSceneStore = create(set => ({
  entities: {},
  updateEntity: (id, data) => set(state => ({ 
    entities: { ...state.entities, [id]: { ...state.entities[id], ...data } } 
  }))
}));
```

### 5. Lazy Loading
**Solução:** **Octree + Frustum Culling.**
Para cenas com 500+ objetos:
1.  Usar `THREE.LOD` (Level of Detail) para objetos distantes.
2.  Não carregar geometrias/texturas de salas que o jogador não vê (Portais fechados não renderizam o destino até abrirem).

---

## 3. ARQUITETURA DE CÓDIGO

### 6. Sistema ECS
Estrutura de pastas aprovada:
```
/src
  /core
    /ecs
      Entity.ts
      Component.ts
      System.ts
  /systems
    PhysicsSystem.ts
    RenderSystem.ts
    AISystem.ts (Gerencia comunicação com N8N)
  /components
    Mesh.ts
    Collider.ts
    Behavior.ts
```

### 7. Hot Reload
**Solução:** **Supabase Realtime.**
O cliente se inscreve no canal `postgres_changes` na tabela `ALVIS_SCRIPTS`.
Quando o evento `UPDATE` chega:
1.  O sistema identifica qual script mudou.
2.  Faz o `eval()` do novo código (em ambiente controlado).
3.  Reinicia apenas a entidade afetada, sem reload da página (`window.location.reload()` é proibido).

---

## 4. INTEGRAÇÃO N8N

### 8. Webhooks Tipados
Criaremos uma classe estática `AlvisAPI`:

```typescript
class AlvisAPI {
  static async send(action: ValidActions, payload: any) {
    // Validação de tipos Zod aqui antes de enviar
    const res = await fetch(N8N_URL, { ... });
    return res.json();
  }
}
```

### 9. Timeout & Retry
**Solução:** **Exponential Backoff.**
Se o N8N falhar (500/504), o frontend tenta de novo em 1s, 2s, 4s.
Após 3 tentativas, o NPC exibe um balão de "Erro de Conexão" (ou uma fala in-character: "Estou com interferência no sinal...").

---

## 5. VERSIONAMENTO

### 10. Git no Banco
**Visualização:** Usaremos a lib `jsondiffpatch` para mostrar o diff visual na UI do "Arquiteto".
Verde = Adicionado, Vermelho = Removido.

### 11. Rollback
**Estratégia:** Tabela `ALVIS_DEPLOYMENTS`.
- `production_version_id`: aponta para o commit estável.
- Se a nova versão quebrar (ex: taxa de erro > 5%), um script de emergência reverte o ponteiro para o ID anterior.

---

## 6. NPCS & IA

### 12. Context Window
**Solução:** **Memória Resumida no Postgres.**
Não podemos mandar todo o chat histórico para o Gemini (caro e lento).
Workflow N8N:
1.  A cada 10 mensagens, o Gemini resume a conversa: *"O jogador disse que se chama Fabricio e gosta de Cyberpunk"*.
2.  Salva o resumo na coluna `summary` da tabela `alvis_conversations`.
3.  No próximo prompt, enviamos apenas o `summary` + as últimas 5 mensagens.

### 13. Áudio Real-time
**Solução:** **Base64 Buffer Queue.**
O Evolution API/Gemini retorna áudio em base64.
O frontend converte para `ArrayBuffer`, decodifica com `AudioContext` e toca numa fila (Queue) para não sobrepor falas.

---

## 7. DEBUGGING

### 14. Logs Distribuídos
Todo request gera um `correlation_id` (UUID) no frontend.
Esse ID passa pelo N8N, Gemini e volta.
Se der erro, buscamos esse UUID no banco de logs (`ALVIS_LOGS`).

### 15. Monitoring
Usaremos o próprio Dashboard do Alvis (já criado) para exibir:
- Status do N8N (Ping).
- Latência média de resposta dos NPCs.
- FPS da cena.
