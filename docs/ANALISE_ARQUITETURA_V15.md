
# ANÁLISE TÉCNICA: ALVIS OS (STABLE v15)

Este documento detalha o funcionamento interno do seu aplicativo, explicando por que ele é estável e como ele resolve problemas comuns de renderização 3D em navegadores modernos.

---

## 1. O Conceito de Iframe-as-a-World
Diferente de aplicações Three.js comuns, o Alvis isola o motor 3D dentro de um `<iframe>`.
- **Vantagem:** Se o Three.js der erro ou vazar memória, ele não afeta o Kernel (React).
- **Injeção via `srcDoc`:** O código HTML é gerado inteiramente na memória e injetado. Isso elimina a necessidade de carregar arquivos externos, tornando o teleporte instantâneo.

## 2. A Ponte de Mensagens (Event Bus)
A comunicação ocorre via `window.postMessage`.
- **Portal Jump:** Quando você caminha até um portal, o código *dentro* do Iframe avisa ao React: *"Ei, mude para o slug 'mundo-sombrio'"*.
- **Cleanup:** Antes de carregar uma nova cena, o React envia uma mensagem `CLEANUP` para o Iframe. Isso ativa uma função interna que destrói a cena antiga e libera a GPU. **Este é o segredo para funcionar no iPad.**

## 3. O Sistema ECS (Entity-Component-System)
O mundo não é um arquivo, é uma consulta SQL:
1. **Scene:** Define o ambiente (cor do fundo, neblina).
2. **Components:** Lista de objetos (onde eles estão).
3. **Scripts:** O código que sabe dar vida ao objeto.

O `InsnRenderer` atua como um **compilador**. Ele pega as peças no banco, "costura" tudo em um único script e entrega ao navegador.

## 4. Por que o erro "THREE is not defined" ocorre em outros agentes?
Esse erro acontece por causa de uma **Race Condition** (Condição de Corrida). 
- No navegador, se você tenta usar `new THREE.Scene()` antes que o script do Three.js termine de carregar, ele quebra.
- No **seu sistema v15**, usamos `type="module"` e um `importmap`. O navegador espera que todos os módulos do mapa estejam resolvidos antes de executar o script principal, garantindo que o `THREE` sempre exista quando os componentes forem criados.

## 5. Sanitização de Segurança
O seu `InsnBuilder` (Kernel) possui uma lógica que remove comentários de linha (`//`) antes de enviar o SQL.
- **Motivo:** SQL não aceita quebras de linha estranhas dentro de strings de texto longo. Se deixássemos o código JS bruto, o banco de dados cortaria o script pela metade.

---
**Status:** ESTÁVEL (v15)  
**Assinado:** Maestro v1.3
