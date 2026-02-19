# QUESTIONÁRIO TÉCNICO // PROJETO ALVIS
> **Contexto:** Estamos construindo um metaverso onde o banco de dados Supabase é o filesystem. O frontend React+Three.js é apenas um renderizador. Temos N8N como orquestrador.

## SEGURANÇA & VALIDAÇÃO

1. **SQL Injection:**
   - Nosso webhook atual (`bd-alvis`) recebe SQL bruto do frontend. Como implementar um sistema de "actions" pré-definidas em vez de SQL livre?
   - Exemplo: Em vez de `{Query: "SELECT * FROM alvis_scenes"}`, enviar `{action: "getScenes", filters: {slug: "deserto"}}`

2. **Rate Limiting:**
   - Como implementar throttling no frontend para evitar que um NPC faça 100 requests/segundo ao N8N?
   - Sugestão de biblioteca JS para isso?

3. **Autenticação:**
   - Precisamos de tokens JWT nos webhooks? Como integrar com Supabase Auth?

## PERFORMANCE & CACHE

4. **Cache Local:**
   - Como cachear dados de `ALVIS_COMPONENTS` no frontend para não buscar no banco todo frame (60fps)?
   - IndexedDB é a melhor opção? Ou usar Zustand/Redux com persistência?

5. **Lazy Loading:**
   - Cenas com 500+ componentes: como carregar progressivamente sem travar?
   - Implementar LOD (Level of Detail) em Three.js baseado em distância da câmera?

## ARQUITETURA DE CÓDIGO

6. **Sistema ECS:**
   - Como estruturar as pastas? Sugestão:
```
     /src
       /systems (lógica: PhysicsSystem, RenderSystem)
       /components (dados: MeshComponent, NPCComponent)
       /queries (funções que pegam do banco)
```

7. **Hot Reload:**
   - Se editarmos um `ALVIS_SCRIPT` no banco, como fazer o frontend recarregar sem refresh?
   - WebSocket do Supabase (`supabase.channel().on('postgres_changes')`) é suficiente?

## INTEGRAÇÃO N8N

8. **Webhooks Tipados:**
   - Como garantir que o frontend envie o payload correto para cada webhook?
   - Criar um SDK tipo:
```javascript
     const alvisAPI = {
       executarSQL: (action, params) => fetch(...),
       buscarWeb: (query) => fetch(...),
     }
```

9. **Timeout & Retry:**
   - Se o N8N demorar >5s, o NPC deve "desistir" de responder?
   - Implementar retry automático com exponential backoff?

## VERSIONAMENTO

10. **Git no Banco:**
    - A tabela `ALVIS_VERSIONS` que o Claude sugeriu: como exibir um "diff" visual no frontend?
    - Bibliotecas JS para comparar JSON (tipo `jsondiffpatch`)?

11. **Rollback em Produção:**
    - Se um script bugado entrar em produção e quebrar 10 cenas, como fazer rollback automático?
    - Criar um "canary deployment" onde 10% dos usuários testam a nova versão primeiro?

## NPCS & IA

12. **Context Window:**
    - NPCs com histórico de conversa: onde armazenar? No banco ou em memória (Redis)?
    - Limite de tokens do Gemini: como truncar histórico sem perder contexto?

13. **Áudio Real-time:**
    - Evolution API envia áudio: como tocar no navegador sem delay?
    - Usar Web Audio API? Pré-carregar buffers?

## DEBUGGING

14. **Logs Distribuídos:**
    - Como debugar um erro que aconteceu no N8N → Gemini → WhatsApp?
    - Criar um sistema de "trace ID" que passa por todos os serviços?

15. **Monitoring:**
    - Métricas importantes: latência de webhooks, FPS do Three.js, queries lentas no Postgres
    - Ferramenta recomendada: Grafana? Sentry?

---

**INSTRUÇÕES:**
Responda cada pergunta com:
- Código de exemplo (se aplicável)
- Bibliotecas recomendadas
- Trade-offs de cada abordagem
- Sua recomendação final (marque com ⭐)
