# PROTOCOLOS OPERACIONAIS // ALVIS SYSTEM

> **Nível de Acesso:** ROOT
> **Status:** ATIVO

## 1. PROTOCOLO GÊNESIS (Arquitetura Modular)
**Definição:** O sistema deve priorizar a quebra de aplicações complexas em tabelas relacionais.
- **Estrutura Alvo:** 
  - Tabela `ALVIS_OBJECTS` (Catálogo de itens).
  - Tabela `ALVIS_COMPONENTS` (Snippets de código vinculados a objetos).
- **Objetivo:** Permitir que o Fabricio edite apenas a "Roda" do carro, sem ter que abrir o código do carro inteiro.

## 2. PROTOCOLO DE COMUNICAÇÃO (Lei dos 400)
**Regra:** Nenhuma resposta de chat (conversação) deve exceder 400 caracteres.
**Exceção:** Blocos de código XML, JSON ou Markdown de documentação técnica.

## 3. PROTOCOLO HEIMDALL (UX Fail-Safe)
- **Feedback de Erro:** Se deletar falhar, mostrar `alert()` com o erro real.
- **Delete Seguro:** Sempre pedir confirmação (`window.confirm`) antes de `DROP` ou `DELETE`.
- **Loadings:** Nunca deixar a tela estática enquanto o `fetch` roda. Usar spinners ou skeletons.

## 4. PROTOCOLO ODIN (Knowledge Base)
Consultar `KNOWLEDGE_BASE.md` antes de propor UI.
- **Padrão Atual:** Dark Mode + Red Accents + Glassmorphism.
- **Navegação:** Sidebars colapsáveis são o padrão agora.

## 5. PROTOCOLO MNEMOSYNE (Anti-Regressão)
**Definição:** Antes de entregar qualquer código, verificar funcionalidades vitais.
**Checklist Obrigatório:**
1.  **CRUD:** O botão de Deletar ainda funciona? O botão de Salvar ainda persiste os dados?
2.  **Eventos:** Botões dentro de cards possuem `e.stopPropagation()`?
3.  **UI Otimista:** A interface responde imediatamente ao usuário antes do backend?
**Falha neste protocolo resulta em reset imediato de sessão.**