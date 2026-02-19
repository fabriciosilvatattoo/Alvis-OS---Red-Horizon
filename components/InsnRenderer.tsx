
import React, { useEffect, useState, useRef } from 'react';
import { WifiOff } from 'lucide-react';

interface InsnRendererProps {
    slug: string;
}

// SCRIPTS DE FALLBACK (Modo Offline / Segurança)
const FALLBACK_SCRIPTS: Record<string, string> = {
    'GRID': `const grid = new THREE.GridHelper(c.size || 1000, c.divisions || 100, 0x000000, 0xcccccc); scene.add(grid);`,
    'PORTAL': `const portalGeo = new THREE.BoxGeometry(2, 4, 0.1); const portalMat = new THREE.MeshBasicMaterial({ color: c.color || 0x2563eb }); const portal = new THREE.Mesh(portalGeo, portalMat); portal.position.set(c.x || 0, c.y || 2, c.z || 0); portal.userData = { isPortal: true, target: c.target || 'home' }; scene.add(portal); portals.push(portal);`,
    'NPC_ROBOT': `
      const root = new THREE.Group(); root.position.set(c.x||0, 0, c.z||0); 
      const matArmor = new THREE.MeshStandardMaterial({ color: c.color || 0x1e293b, roughness: 0.3, metalness: 0.8 });
      const matJoints = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
      const matGlow = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, toneMapped: false });
      const matDetail = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 });
      const hipGroup = new THREE.Group(); hipGroup.position.y = 0.95; root.add(hipGroup);
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.35), matJoints); hipGroup.add(pelvis);
      const torsoGroup = new THREE.Group(); torsoGroup.position.y = 0.2; hipGroup.add(torsoGroup);
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.6, 6), matArmor); chest.position.y = 0.35; torsoGroup.add(chest);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.05, 16), matGlow); core.rotation.x = Math.PI / 2; core.position.set(0, 0.35, 0.38); torsoGroup.add(core);
      const headGroup = new THREE.Group(); headGroup.position.y = 0.7; torsoGroup.add(headGroup);
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 0.4), matArmor); skull.position.y = 0.25; headGroup.add(skull);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.2), matGlow); visor.position.set(0, 0.28, 0.15); headGroup.add(visor);
      const createArm = (isRight) => {
          const armGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          armGroup.position.set(side * 0.55, 0.55, 0);
          const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.22), matArmor); armGroup.add(shoulder);
          const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.18), matDetail); upperArm.position.y = -0.3; armGroup.add(upperArm);
          const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), matArmor); lowerArm.position.y = -0.9; armGroup.add(lowerArm);
          return armGroup;
      };
      const armL = createArm(false); const armR = createArm(true); torsoGroup.add(armL); torsoGroup.add(armR);
      const createLeg = (isRight) => {
          const legGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          legGroup.position.set(side * 0.2, 0, 0); 
          const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), matDetail); thigh.position.y = -0.3; legGroup.add(thigh);
          const shin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.3), matArmor); shin.position.y = -1.0; legGroup.add(shin);
          return legGroup;
      };
      const legL = createLeg(false); const legR = createLeg(true); hipGroup.add(legL); hipGroup.add(legR);
      scene.add(root);
      const state = { target: new THREE.Vector3(c.x||0, 0, c.z||0), isMoving: false, isWaiting: true, waitTimeEnd: 0, walkSpeed: 3.5, turnSpeed: 4.0 };
      const pickRandomDestination = () => { const r = 18; state.target.set((Math.random()-0.5)*2*r, 0, (Math.random()-0.5)*2*r); state.isMoving = true; state.isWaiting = false; };
      updatables.push((time, delta) => {
         if (state.isMoving) {
            const diff = new THREE.Vector3().subVectors(state.target, root.position);
            const dist = diff.length();
            if (dist > 0.1) {
                const targetRot = Math.atan2(diff.x, diff.z);
                let rotDiff = targetRot - root.rotation.y;
                while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
                while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
                root.rotation.y += rotDiff * state.turnSpeed * delta;
            }
            if (dist < 0.5) { state.isMoving = false; state.isWaiting = true; state.waitTimeEnd = time + 2 + Math.random() * 3; }
            else { const moveVec = new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0), root.rotation.y); root.position.addScaledVector(moveVec, state.walkSpeed * delta); }
            const f = 10; const a = 0.6;
            legL.rotation.x = Math.sin(time * f) * a; legR.rotation.x = Math.sin(time * f + Math.PI) * a;
            armL.rotation.x = Math.sin(time * f + Math.PI) * (a * 0.6); armR.rotation.x = Math.sin(time * f) * (a * 0.6);
            hipGroup.position.y = 0.95 + Math.abs(Math.sin(time * f)) * 0.05; torsoGroup.rotation.x = 0.1;
         } else {
            const d = 5 * delta; legL.rotation.x += (0 - legL.rotation.x) * d; legR.rotation.x += (0 - legR.rotation.x) * d;
            armL.rotation.x += (0 - armL.rotation.x) * d; armR.rotation.x += (0 - armR.rotation.x) * d;
            hipGroup.position.y += (0.95 - hipGroup.position.y) * d; torsoGroup.rotation.x += (0 - torsoGroup.rotation.x) * d;
            if (state.isWaiting && time > state.waitTimeEnd) pickRandomDestination();
         }
      });
    `,
    'NPC_LOGO': `
      const root = new THREE.Group(); root.position.set(c.x||0, 0, c.z||0); 
      const bodyGroup = new THREE.Group(); bodyGroup.position.y = 0.9; root.add(bodyGroup);
      const rimGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.2, 32);
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.6 });
      const rim = new THREE.Mesh(rimGeo, rimMat); rim.rotation.x = Math.PI / 2; bodyGroup.add(rim);
      const loader = new THREE.TextureLoader();
      const texture = loader.load("https://xvagvpdrpsaarhqsjbnn.supabase.co/storage/v1/object/public/imagemns/LOGO.png"); 
      const faceGeo = new THREE.CircleGeometry(0.55, 32);
      const faceMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
      const faceFront = new THREE.Mesh(faceGeo, faceMat); faceFront.position.z = 0.11; bodyGroup.add(faceFront);
      const faceBack = faceFront.clone(); faceBack.position.z = -0.11; faceBack.rotation.y = Math.PI; bodyGroup.add(faceBack);
      const matLimbs = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5, metalness: 0.5 });
      const matJoints = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.3, metalness: 0.8 });
      const createLeg = (isRight) => {
          const legGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          legGroup.position.set(side * 0.25, -0.5, 0); 
          const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.1), matLimbs); thigh.position.y = -0.15; legGroup.add(thigh);
          const knee = new THREE.Mesh(new THREE.SphereGeometry(0.09), matJoints); knee.position.y = -0.35; legGroup.add(knee);
          const shin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), matLimbs); shin.position.y = -0.55; legGroup.add(shin);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), matJoints); foot.position.set(0, -0.75, 0.05); legGroup.add(foot);
          return legGroup;
      };
      bodyGroup.add(createLeg(false)); bodyGroup.add(createLeg(true));
      const createArm = (isRight) => {
          const armGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          armGroup.position.set(side * 0.65, 0, 0); 
          const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.12), matJoints); armGroup.add(shoulder);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), matLimbs); arm.rotation.z = side * -0.2; arm.position.y = -0.2; armGroup.add(arm);
          const hand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.12), matJoints); hand.position.set(side * 0.1, -0.4, 0); armGroup.add(hand);
          return armGroup;
      };
      bodyGroup.add(createArm(false)); bodyGroup.add(createArm(true));
      scene.add(root);
      const state = { target: new THREE.Vector3(c.x||0, 0, c.z||0), isMoving: false, isWaiting: true, waitTimeEnd: 0 };
      updatables.push((time, delta) => {
         bodyGroup.position.y = 0.9 + Math.sin(time * 2) * 0.05;
         if (state.isWaiting && time > state.waitTimeEnd) {
             const r = 8; state.target.set((Math.random()-0.5)*2*r, 0, (Math.random()-0.5)*2*r); state.isMoving = true; state.isWaiting = false;
         }
         if (state.isMoving) {
            const diff = new THREE.Vector3().subVectors(state.target, root.position);
            if (diff.length() < 0.5) { state.isMoving = false; state.isWaiting = true; state.waitTimeEnd = time + 3; } else {
                const targetRot = Math.atan2(diff.x, diff.z);
                let rotDiff = targetRot - root.rotation.y;
                while (rotDiff > Math.PI) rotDiff -= Math.PI * 2; while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
                root.rotation.y += rotDiff * 3.5 * delta;
                const moveVec = new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0), root.rotation.y);
                root.position.addScaledVector(moveVec, 2.0 * delta);
                const f = 12;
                bodyGroup.rotation.z = Math.sin(time * f) * 0.05;
                legL.rotation.x = Math.sin(time * f) * 0.5;
                legR.rotation.x = Math.sin(time * f + Math.PI) * 0.5;
                armL.rotation.x = -Math.sin(time * f) * 0.3;
                armR.rotation.x = -Math.sin(time * f + Math.PI) * 0.3;
            }
         } else { bodyGroup.rotation.z = 0; legL.rotation.x *= 0.9; legR.rotation.x *= 0.9; armL.rotation.x *= 0.9; armR.rotation.x *= 0.9; }
      });
    `,
    'LIGHT': `const light = new THREE.DirectionalLight(0xffffff, 1); light.position.set(10, 10, 10); scene.add(light);`
};

const FALLBACK_SCENE_DATA = {
    name: 'SETOR OFFLINE (MODO SEGURANÇA)',
    config: { bgColor: '#0a0a0a' }
};

const FALLBACK_COMPONENTS = [
    { type: 'GRID', config: { size: 1000, divisions: 50, color: 0x333333 } },
    { type: 'LIGHT', config: {} },
    { type: 'NPC_ROBOT', config: { x: 0, z: -5, color: 0xef4444 } },
    { type: 'NPC_LOGO', config: { x: 5, z: 0 } }
];

const assembleSceneHtml = (slug: string, sceneData: any, components: any[], scripts: any[]) => {
    const title = sceneData.name || 'Unknown Scene';
    const bgColor = sceneData.config?.bgColor || '#ffffff';
    const isDark = bgColor.toLowerCase() === '#050505' || bgColor.toLowerCase() === '#000000' || bgColor.toLowerCase() === '#0a0a0a';
    const textColor = isDark ? '#ffffff' : '#000000';

    const componentsJs = components.map(comp => {
        const c = comp.config || {};
        let scriptCode = scripts.find(s => s.type === comp.type)?.code;
        if (!scriptCode) scriptCode = FALLBACK_SCRIPTS[comp.type]; 
        if (!scriptCode) return `console.warn('⚠️ NO SCRIPT FOR ${comp.type}');`;
        return `{ const c = ${JSON.stringify(c)}; try { ${scriptCode}\n } catch(e) { console.error('❌ Error rendering ${comp.type}:', e); } }`;
    }).join('\n');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${title}</title>
  <style>
    html, body { margin: 0; overflow: hidden; background-color: ${bgColor} !important; width: 100%; height: 100%; user-select: none; font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; transition: background-color 0.5s ease; }
    #ui { position: absolute; top: 30px; left: 30px; font-weight: 600; color: ${textColor}; pointer-events: none; z-index: 20; letter-spacing: -0.02em; font-size: 14px; opacity: 0.8; }
    #joystick-zone { position: absolute; bottom: 40px; left: 40px; width: 120px; height: 120px; z-index: 10; display: none; }
    #touch-look { position: absolute; top: 0; right: 0; width: 50%; height: 100%; z-index: 9; display: none; }
    #start-screen { position: absolute; inset: 0; background: ${bgColor}; display: flex; align-items: center; justify-content: center; z-index: 50; flex-direction: column; transition: opacity 0.3s ease; }
    button { background: ${isDark ? '#ffffff' : '#000000'}; color: ${isDark ? '#000000' : '#ffffff'}; border: none; padding: 16px 40px; font-family: 'Inter', sans-serif; font-size: 14px; cursor: pointer; font-weight: 600; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); transition: all 0.2s; letter-spacing: -0.01em; }
    button:hover { transform: translateY(-2px); opacity: 0.9; }
    h1 { color: ${textColor}; font-weight: 800; margin-bottom: 24px; letter-spacing: -0.03em; font-size: 32px; }
    .subtitle { color: ${textColor}; font-size: 13px; margin-top: 16px; font-weight: 500; opacity: 0.6; }
  </style>
  <script type="importmap"> { "imports": { "three": "https://unpkg.com/three@0.160.0/build/three.module.js" } } </script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/nipplejs/0.10.1/nipplejs.min.js"></script>
</head>
<body>
  <div id="start-screen">
      <h1>${title}</h1>
      <button id="btn-start">ENTRAR NO SETOR</button>
      <div class="subtitle">Conexão Estabelecida: ${slug}</div>
  </div>
  <div id="ui">INSN // SYSTEM V15</div>
  <div id="joystick-zone"></div>
  <div id="touch-look"></div>

  <script type="module">
    import * as THREE from 'three';
    import { PointerLockControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/PointerLockControls.js';

    let scene, camera, renderer, controls, animationId;
    let portals = [];
    const updatables = [];
    let isDisposed = false;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const bgColor = '${bgColor}';
    
    // SETUP
    scene = new THREE.Scene();
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, 0.015);
    camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
    camera.position.y = 1.7; 
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); 
    renderer.setClearColor(new THREE.Color(bgColor), 1);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    document.body.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8); scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5); dirLight.position.set(50, 50, 50); scene.add(dirLight);

    // Assembly
    ${componentsJs}

    // CLEANUP
    function disposeAll() {
        if(isDisposed) return;
        isDisposed = true;
        if(animationId) cancelAnimationFrame(animationId);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('message', onMessage);
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
        scene = null; camera = null; renderer = null;
    }
    const onMessage = (event) => { if (event.data === 'CLEANUP') disposeAll(); };
    window.addEventListener('message', onMessage);

    // CONTROLS
    let moveFwd=false, moveBwd=false, moveLeft=false, moveRight=false;
    const velocity = new THREE.Vector3();
    const direction = new THREE.Vector3();
    const startScreen = document.getElementById('start-screen');
    const btnStart = document.getElementById('btn-start');

    if (!isTouch) {
        controls = new PointerLockControls(camera, document.body);
        controls.addEventListener('lock', () => {
            startScreen.style.opacity = '0';
            setTimeout(() => { if(controls.isLocked) startScreen.style.display = 'none'; }, 300);
        });
        controls.addEventListener('unlock', () => {
            startScreen.style.display = 'flex';
            setTimeout(() => startScreen.style.opacity = '1', 10);
            btnStart.innerText = "RETORNAR AO SETOR";
        });
    }

    btnStart.addEventListener('click', () => {
        if(isTouch) {
            startScreen.style.display = 'none';
            document.getElementById('joystick-zone').style.display = 'block';
            document.getElementById('touch-look').style.display = 'block';
            initTouch();
        } else {
            if(controls) controls.lock();
        }
    });

    const toggleMove = (code, state) => {
        switch(code) {
            case 'ArrowUp': case 'KeyW': moveFwd = state; break;
            case 'ArrowLeft': case 'KeyA': moveLeft = state; break;
            case 'ArrowDown': case 'KeyS': moveBwd = state; break;
            case 'ArrowRight': case 'KeyD': moveRight = state; break;
        }
    };

    if(!isTouch) {
        document.addEventListener('keydown', (e) => toggleMove(e.code, true));
        document.addEventListener('keyup', (e) => toggleMove(e.code, false));
    }

    const onResize = () => {
        if(!camera || !renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    function initTouch() {
        if(window.nipplejs) {
            const manager = nipplejs.create({ zone: document.getElementById('joystick-zone'), mode: 'static', position: {left: '50%', top: '50%'}, color: '${isDark ? '#ffffff' : '#000000'}' });
            manager.on('move', (evt, data) => {
                const angle = data.angle.degree;
                moveFwd = (angle > 45 && angle < 135);
                moveBwd = (angle > 225 && angle < 315);
                moveLeft = (angle > 135 && angle < 225);
                moveRight = (angle < 45 || angle > 315);
            });
            manager.on('end', () => { moveFwd = moveBwd = moveLeft = moveRight = false; });
        }
        let lastX = 0;
        document.getElementById('touch-look').addEventListener('touchstart', e => { lastX = e.touches[0].clientX; }, {passive: false});
        document.getElementById('touch-look').addEventListener('touchmove', e => {
            e.preventDefault(); 
            const deltaX = e.touches[0].clientX - lastX;
            if(camera) camera.rotation.y += deltaX * 0.005; 
            lastX = e.touches[0].clientX;
        }, {passive: false});
    }

    let prevTime = performance.now();
    let portalJumped = false;

    function animate() {
        if(isDisposed) return;
        animationId = requestAnimationFrame(animate);
        if (!isTouch && controls && !controls.isLocked) return;
        const time = performance.now();
        const delta = Math.min((time - prevTime) / 1000, 0.1);

        updatables.forEach(updateFn => updateFn(time / 1000, delta));

        velocity.x -= velocity.x * 10.0 * delta; 
        velocity.z -= velocity.z * 10.0 * delta;
        direction.z = Number(moveFwd) - Number(moveBwd);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();

        if (moveFwd || moveBwd) velocity.z -= direction.z * 400.0 * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * 400.0 * delta;

        if (controls && controls.isLocked) {
            controls.moveRight(-velocity.x * delta);
            controls.moveForward(-velocity.z * delta);
        } else if (isTouch && camera) {
            const moveSpeed = 20 * delta;
            const dir = new THREE.Vector3();
            camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
            if(moveFwd) camera.position.addScaledVector(dir, moveSpeed);
            if(moveBwd) camera.position.addScaledVector(dir, -moveSpeed);
            const right = new THREE.Vector3().crossVectors(camera.up, dir).normalize();
            if(moveLeft) camera.position.addScaledVector(right, moveSpeed);
            if(moveRight) camera.position.addScaledVector(right, -moveSpeed);
        }

        if (!portalJumped) {
            portals.forEach(p => {
                if (camera.position.distanceTo(p.position) < 2.5) {
                    portalJumped = true;
                    window.parent.postMessage({ type: 'PORTAL_JUMP', target: p.userData.target }, '*');
                    disposeAll();
                }
            });
        }
        prevTime = time;
        renderer.render(scene, camera);
    }
    animate();
  </script>
</body>
</html>`;
};

export const InsnRenderer: React.FC<InsnRendererProps> = ({ slug }) => {
  const FABRICIO_2_WEBHOOK = "https://n8n.insn.online/webhook/maestro-banco-f2";
  
  const [html, setHtml] = useState<string>("");
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [status, setStatus] = useState<'loading' | 'error' | 'fallback' | 'success' | 'cleaning'>('loading');
  const activeSlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (slug === activeSlugRef.current && html) return;
    
    let isMounted = true;
    
    const performSceneTransition = async () => {
        if (activeSlugRef.current && html) {
            setStatus('cleaning');
            const iframe = document.querySelector('iframe');
            if (iframe && iframe.contentWindow) {
                try { iframe.contentWindow.postMessage('CLEANUP', '*'); } catch (e) {}
            }
            await new Promise(r => setTimeout(r, 500)); 
        }
        if (!isMounted) return;

        activeSlugRef.current = slug;
        setStatus('loading');

        try {
            const [sceneRes, compRes, scriptRes] = await Promise.all([
                fetch(FABRICIO_2_WEBHOOK, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: `SELECT * FROM insn_scenes WHERE slug = '${slug}'` })
                }),
                fetch(FABRICIO_2_WEBHOOK, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: `SELECT * FROM insn_components WHERE scene_slug = '${slug}'` })
                }),
                fetch(FABRICIO_2_WEBHOOK, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: `SELECT * FROM insn_scripts` })
                })
            ]);

            if (!sceneRes.ok) throw new Error(`Gateway Error: ${sceneRes.status}`);

            const sceneData = await sceneRes.json();
            if (sceneData.error || (sceneData.message && sceneData.message.includes('relation'))) {
                 throw new Error("TABLE_MISSING");
            }

            const scene = Array.isArray(sceneData) ? sceneData[0] : (sceneData.rows ? sceneData.rows[0] : null);
            if (!scene) throw new Error("SCENE_NOT_FOUND");

            setBgColor(scene.config?.bgColor || '#ffffff');

            const compData = await compRes.json();
            const components = Array.isArray(compData) ? compData : (compData.rows || []);

            let scripts = [];
            try {
                const scriptText = await scriptRes.text();
                if (scriptText && scriptText.trim().length > 0) {
                     const scriptData = JSON.parse(scriptText);
                     scripts = Array.isArray(scriptData) ? scriptData : (scriptData.rows || []);
                }
            } catch(e) {}

            const generatedHtml = assembleSceneHtml(slug, scene, components, scripts);
            if (!isMounted) return;
            setHtml(generatedHtml);
            setStatus('success');

        } catch (e: any) {
            if (isMounted) {
                console.warn("[InsnRenderer] Fallback Triggered:", e);
                setBgColor('#0a0a0a');
                const fallbackHtml = assembleSceneHtml('offline-mode', FALLBACK_SCENE_DATA, FALLBACK_COMPONENTS, []);
                setHtml(fallbackHtml);
                setStatus('fallback');
            }
        }
    };

    performSceneTransition();
    return () => { isMounted = false; };
  }, [slug]); 

  if (status === 'cleaning' || status === 'loading') {
      const isDark = bgColor === '#050505' || bgColor === '#0a0a0a';
      return (
          <div 
            className="w-full h-full flex flex-col items-center justify-center z-50 absolute inset-0 transition-colors duration-500"
            style={{ backgroundColor: bgColor }}
          >
              <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
                  <div className={`w-8 h-8 border-2 rounded-full animate-spin ${isDark ? 'border-zinc-700 border-t-white' : 'border-zinc-200 border-t-zinc-900'}`}></div>
                  <div className={`text-[10px] font-bold tracking-[0.2em] uppercase ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      {status === 'cleaning' ? 'Desmaterializando' : `Acessando ${slug}`}
                  </div>
              </div>
          </div>
      );
  }

  return (
      <div className="w-full h-full relative">
          {status === 'fallback' && (
              <div className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-red-500/10 border border-red-500/50 px-3 py-1.5 rounded-full text-red-500 backdrop-blur-md">
                  <WifiOff size={12} />
                  <span className="text-[10px] font-bold tracking-wider">MODO OFFLINE</span>
              </div>
          )}
          
          <iframe 
            key={slug} 
            srcDoc={html}
            className="w-full h-full border-none block animate-in fade-in duration-700"
            title="INSN World"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock"
            style={{ backgroundColor: bgColor }}
          />
      </div>
  );
};
