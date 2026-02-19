# PROJECT ALVIS // GENESIS IMPLEMENTATION (PART 2)

> **Origem:** Inteligência Auxiliar (Claude)
> **Data:** 28/10/2025
> **Conteúdo:** Schema SQL Completo, Scene Loader Class, Demo HTML.

## 1. SCHEMA SQL (SUPABASE / POSTGRES)
Este script cria a estrutura relacional para cenas modulares e NPCs.

```sql
-- ============================================
-- ALVIS GENESIS v1.0 - Database Schema
-- Sistema Modular de Cenas 3D + NPCs AI
-- ============================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. TABELA DE CENAS (Ambientes/Mundos)
CREATE TABLE IF NOT EXISTS alvis_scenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL, -- URL amigável: "desert-01"
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scenes_slug ON alvis_scenes(slug);

-- 2. COMPONENTES DA CENA (As "linhas" editáveis)
CREATE TABLE IF NOT EXISTS alvis_scene_components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scene_id UUID NOT NULL REFERENCES alvis_scenes(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'PHYSICS', 'FLOOR', 'SKY', 'NPC', 'LIGHT', 'TRIGGER', 'AUDIO'
  config JSONB NOT NULL DEFAULT '{}',
  load_order INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_components_scene ON alvis_scene_components(scene_id, load_order);
CREATE INDEX IF NOT EXISTS idx_components_type ON alvis_scene_components(type);

-- 3. ENTIDADES REUTILIZÁVEIS (NPCs, Objetos, Portais)
CREATE TABLE IF NOT EXISTS alvis_entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL, -- 'robot_charlie', 'portal_blue'
  type TEXT NOT NULL, -- 'NPC', 'ITEM', 'VEHICLE', 'PORTAL', 'INTERACTIVE'
  model_url TEXT,
  thumbnail_url TEXT,
  behaviors TEXT[] DEFAULT '{}', -- ['talkable', 'walkable', 'collectible']
  config JSONB DEFAULT '{}',
  ai_webhook_url TEXT,
  ai_personality TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_entities_type ON alvis_entities(type);

-- 4. HISTÓRICO DE CONVERSAS (Para NPCs com memória)
CREATE TABLE IF NOT EXISTS alvis_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_key TEXT NOT NULL REFERENCES alvis_entities(key),
  user_id TEXT NOT NULL,
  user_message TEXT NOT NULL,
  npc_response TEXT NOT NULL,
  scene_slug TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BEHAVIORS (Scripts de comportamento reutilizáveis)
CREATE TABLE IF NOT EXISTS alvis_behaviors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL, -- 'talkable', 'explodes_on_click'
  name TEXT NOT NULL,
  description TEXT,
  code TEXT NOT NULL,
  params_schema JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- DADOS DE EXEMPLO (Seed Data)
-- Inserção segura (DO NOTHING on conflict)
INSERT INTO alvis_scenes (slug, name, description) VALUES
('desert-cyber-01', 'Deserto Ciberpunk', 'Deserto com NPCs AI e portais interativos')
ON CONFLICT (slug) DO NOTHING;

-- Nota: Componentes devem ser inseridos via script de setup ou manualmente
```

## 2. ALVIS SCENE LOADER (JS CLASS)
Lógica de frontend para montar a cena.

```javascript
class AlvisSceneLoader {
  constructor(scene, camera, renderer, options = {}) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.apiBase = options.apiBase || '/api';
    this.loadedEntities = new Map();
    this.componentHandlers = this.initComponentHandlers();
  }

  initComponentHandlers() {
    return {
      PHYSICS: (config) => this.setupPhysics(config),
      FLOOR: (config) => this.createFloor(config),
      SKY: (config) => this.setupSky(config),
      LIGHT: (config) => this.createLight(config),
      NPC: (config) => this.createNPC(config),
      PORTAL: (config) => this.createPortal(config),
      TRIGGER: (config) => this.createTrigger(config),
      AUDIO: (config) => this.setupAudio(config)
    };
  }

  async loadScene(sceneSlug) {
    // Lógica de fetch e iteração sobre componentes...
    // Ver implementação completa no chat log.
  }
  
  // ... handlers de cada componente (setupPhysics, createFloor, etc)
}
```

## 3. DEMO HTML
Exemplo de uso.

```html
<script>
  const loader = new AlvisSceneLoader(scene, camera, renderer);
  await loader.loadScene('desert-cyber-01');
  
  function animate() {
     loader.update(delta);
     renderer.render(scene, camera);
  }
</script>
```