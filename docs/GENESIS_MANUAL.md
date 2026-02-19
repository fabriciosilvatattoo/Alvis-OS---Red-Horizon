# MANUAL DE OPERAÇÕES: GENESIS v1.0 (ECS BASE)

> **Para:** Agente N8N / Claude
> **Contexto:** Migração de Monólitos HTML para Arquitetura Modular de Componentes.

## 1. O Problema Anterior
O sistema carregava arquivos HTML estáticos do banco.
- Se o script de "enviar posição" não estivesse no HTML, o jogador não se movia no radar.
- Cada cena exigia copiar e colar 500 linhas de código.

## 2. A Solução: Motor Universal (`genesis_loader`)
Agora temos um **único arquivo HTML** (o Motor) salvo em `ALVIS_PAGES` com slug `genesis_loader`.
Ele faz o seguinte:
1.  Lê a URL para saber qual cena carregar (ex: `?scene=base-modular`).
2.  Consulta a tabela `ALVIS_SCENE_COMPONENTS` via API (N8N).
3.  Instancia os objetos 3D (Chão, Luz, NPCs) baseados nos dados.
4.  **GARANTE** o envio de telemetria (`window.parent.postMessage`) a cada 100ms.

## 3. Estrutura do Banco de Dados

### Tabela: `ALVIS_SCENES`
| Coluna | Tipo | Descrição |
|Data | --- | --- |
| slug | TEXT (PK) | ID da cena (ex: 'base-modular') |
| name | TEXT | Nome legível |

### Tabela: `ALVIS_SCENE_COMPONENTS`
As "peças de Lego" da cena.
| Coluna | Tipo | Descrição |
|Data | --- | --- |
| scene_slug | TEXT (FK) | A qual cena pertence |
| type | TEXT | 'FLOOR', 'SKY', 'NPC', 'LIGHT' |
| config | JSONB | Parâmetros do objeto (cor, tamanho, pos) |

## 4. Como Criar Coisas Novas (Para o Agente)

**Para criar uma nova sala:**
```sql
INSERT INTO ALVIS_SCENES (slug, name) VALUES ('sala-secreta', 'Sala do Tesouro');
```

**Para adicionar um chão nela:**
```sql
INSERT INTO ALVIS_SCENE_COMPONENTS (scene_slug, type, config) 
VALUES ('sala-secreta', 'FLOOR', '{"size": 50, "color": 16711680}');
```

**Para adicionar um NPC:**
```sql
INSERT INTO ALVIS_SCENE_COMPONENTS (scene_slug, type, config)
VALUES ('sala-secreta', 'NPC', '{"name": "Guardiao", "x": 10, "z": 0, "color": 255}');
```

## 5. Webhook Obrigatório
O N8N deve ter um webhook em `/bd-alvis` que aceite SQL bruto (por enquanto) ou queries estruturadas para retornar esse JSON.

---
**FIM DO MANUAL**
