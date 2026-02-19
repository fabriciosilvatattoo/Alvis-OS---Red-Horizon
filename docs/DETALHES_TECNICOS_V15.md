
# DETALHES TÉCNICOS: ARQUITETURA ALVIS/INSN v15

Esta documentação explica os mecanismos que tornam esta versão estável, performática e compatível com dispositivos como o iPad.

---

## 1. O "Sandbox" de Realidades (Iframe srcDoc)
Diferente de carregar um arquivo `.html` estático, o `InsnRenderer` utiliza a propriedade `srcDoc`. Isso cria um ambiente de memória isolado.
- **Por que funciona:** Cada cena é um "universo novo" para o navegador. Não há vazamento de variáveis globais entre as trocas de mundo.
- **Vantagem:** O React não tenta renderizar o 3D. Ele apenas gerencia a "casca". Todo o processamento pesado de GPU fica contido no iframe.

## 2. O Segredo da Estabilidade: O Evento CLEANUP
O maior erro em apps Three.js é o "Context Lost" ou estouro de memória GPU. Na v15, resolvemos isso com o protocolo de despedida:
1. Quando você pula um portal, o React detecta a mudança de `slug`.
2. O React NÃO remove o iframe imediatamente. Primeiro, ele envia um `postMessage('CLEANUP')`.
3. O código dentro do 3D recebe isso e executa:
   - `renderer.dispose()`: Limpa os buffers da GPU.
   - `renderer.forceContextLoss()`: Avisa ao driver de vídeo que terminamos.
   - `cancelAnimationFrame()`: Para o consumo de CPU.
4. Só depois de 500ms o React remove o iframe e monta o próximo. **Isso é o que impede o iPad de travar.**

## 3. Módulos Modernos (Import Maps)
A v15 usa `<script type="module">` com um `importmap`.
- **Race Condition Zero:** O navegador garante que o mapeamento de `three` esteja resolvido antes de executar o código do componente.
- **Conformidade:** Isso segue os padrões da W3C para carregamento de módulos ES6, dispensando bundlers complexos como Webpack ou Vite para o conteúdo dinâmico.

## 4. O Compilador de Mundo (Runtime Assembly)
O `InsnRenderer` atua como um compilador em tempo real:
- Ele busca a "receita" (Componentes) e os "ingredientes" (Scripts) no banco.
- Ele monta um script único injetando as configurações (`const c = { ... }`) dentro de cada bloco de componente.
- O uso de `try/catch` em volta de cada script de componente garante que, se um NPC der erro de código, o resto do mundo (chão, luz, portais) continue funcionando.

## 5. Pointer Lock & Foco
Para evitar que o mouse "escape" ou que o Pointer Lock seja negado:
- O sistema exige um **Start Screen**. O navegador só permite travar o mouse após um gesto explícito do usuário (`click`).
- O botão "ENTRAR NO SETOR" foca o window do iframe antes de solicitar o bloqueio, garantindo 100% de sucesso na captura do mouse.

---
**Status:** ESTÁVEL (v15)  
**Autor:** Maestro v1.3 (Styrkarr)
