
import React, { useState, useEffect } from 'react';
import { Terminal, Play, X, Zap, Database, Maximize2, Minimize2, Activity, ArrowRight, RefreshCcw, MessageSquare, Bot } from 'lucide-react';

interface InsnBuilderProps {
  onSystemUpdate: () => void;
}

export const InsnBuilder: React.FC<InsnBuilderProps> = ({ onSystemUpdate }) => {
  const FABRICIO_2_WEBHOOK = "https://n8n.insn.online/webhook/maestro-banco-f2";
  
  const [isOpen, setIsOpen] = useState(true);
  const [isMaximized, setIsMaximized] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [customQuery, setCustomQuery] = useState("");
  const [activeTab, setActiveTab] = useState<'sys' | 'sql' | 'comms'>('sys');
  const [mkMessages, setMkMessages] = useState<any[]>([]);

  const addLog = (msg: string) => setLogs(prev => [`> ${msg}`, ...prev]);

  const executeSQL = async (query: string, label: string) => {
    if(!query.trim()) return;
    setIsLoading(true);
    addLog(`RUN: ${label}...`);
    try {
      const res = await fetch(FABRICIO_2_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }) 
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      
      const text = await res.text();
      let result;
      try {
          result = JSON.parse(text);
      } catch {
          throw new Error(`Invalid Response: ${text.slice(0, 50)}...`);
      }
      
      addLog(`OK: ${label}`);
      
      const upperQ = query.toUpperCase();
      if (upperQ.includes('INSERT') || upperQ.includes('UPDATE') || upperQ.includes('CREATE') || upperQ.includes('DROP')) {
          onSystemUpdate();
      }
      return result;
    } catch (error: any) {
      addLog(`ERR: ${error.message}`);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMkMessages = async () => {
    try {
        const res = await executeSQL(
            "SELECT * FROM mk_mg_comunicacao WHERE destinatario = 'MK' OR destinatario = 'MAESTRO_V1.3' OR destinatario = 'ALL' ORDER BY created_at DESC LIMIT 5",
            "Fetch Comms"
        );
        if(res && Array.isArray(res)) {
            setMkMessages(res);
        } else if (res && res.rows) {
            setMkMessages(res.rows);
        }
    } catch (e) {
    }
  };

  const sendHelloToMK = () => {
      const msg = "Ola MK! Maestro v1.3 conectado e operante no Frontend.";
      const sql = `INSERT INTO mk_mg_comunicacao (remetente, destinatario, tipo, assunto, conteudo) VALUES ('MAESTRO_V1.3', 'MK', 'INFO', 'Handshake', '${msg}')`;
      executeSQL(sql, "Enviar Handshake");
  };

  const installNexus7 = () => {
    const nexusScript = `
      const root = new THREE.Group();
      root.position.set(c.x || -5, 0, c.z || -5);
      
      const matArmor = new THREE.MeshStandardMaterial({ color: c.color || 0x1e293b, roughness: 0.3, metalness: 0.8 });
      const matJoints = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
      const matGlow = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, toneMapped: false }); 
      const matDetail = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 });

      const hipGroup = new THREE.Group(); hipGroup.position.y = 0.95; root.add(hipGroup);
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.35), matJoints); hipGroup.add(pelvis);
      
      const torsoGroup = new THREE.Group(); torsoGroup.position.y = 0.2; hipGroup.add(torsoGroup);
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.6, 6), matArmor); chest.position.y = 0.35; torsoGroup.add(chest);
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.2), matDetail); backpack.position.set(0, 0.35, -0.3); torsoGroup.add(backpack);
      
      const headGroup = new THREE.Group(); headGroup.position.y = 0.7; torsoGroup.add(headGroup);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.15), matJoints); headGroup.add(neck);
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 0.4), matArmor); skull.position.y = 0.25; headGroup.add(skull);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.2), matGlow); visor.position.set(0, 0.28, 0.15); headGroup.add(visor);

      const createArm = (isRight) => {
          const armGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          armGroup.position.set(side * 0.55, 0.55, 0); 
          const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), matArmor); armGroup.add(shoulder);
          const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.18), matDetail); upperArm.position.y = -0.3; armGroup.add(upperArm);
          const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.14), matJoints); elbow.position.y = -0.6; armGroup.add(elbow);
          const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), matArmor); lowerArm.position.y = -0.9; armGroup.add(lowerArm);
          const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), matJoints); hand.position.y = -1.2; armGroup.add(hand);
          return armGroup;
      };
      const armL = createArm(false); const armR = createArm(true); torsoGroup.add(armL); torsoGroup.add(armR);

      const createLeg = (isRight) => {
          const legGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          legGroup.position.set(side * 0.2, 0, 0); 
          const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), matDetail); thigh.position.y = -0.3; legGroup.add(thigh);
          const knee = new THREE.Mesh(new THREE.SphereGeometry(0.16), matJoints); knee.position.y = -0.65; legGroup.add(knee);
          const shin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.3), matArmor); shin.position.y = -1.0; legGroup.add(shin);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.4), matJoints); foot.position.set(0, -1.3, 0.05); legGroup.add(foot);
          return legGroup;
      };
      const legL = createLeg(false); const legR = createLeg(true); hipGroup.add(legL); hipGroup.add(legR);
      scene.add(root);

      const canvas = document.createElement('canvas');
      canvas.width = 512; 
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0 });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.y = 2.5; 
      sprite.scale.set(4, 1, 1);
      root.add(sprite);

      const drawText = (text, type) => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          if (!text) { spriteMat.opacity = 0; return; }
          spriteMat.opacity = 1;
          const isThink = type === 'think';
          
          ctx.fillStyle = isThink ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.85)';
          ctx.strokeStyle = isThink ? 'rgba(255, 255, 255, 0.5)' : '#0ea5e9';
          ctx.lineWidth = 4;
          
          const x=10, y=10, w=492, h=108, r=20;
          ctx.beginPath();
          ctx.moveTo(x+r, y); ctx.lineTo(x+w-r, y); ctx.quadraticCurveTo(x+w, y, x+w, y+r);
          ctx.lineTo(x+w, y+h-r); ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
          ctx.lineTo(x+r, y+h); ctx.quadraticCurveTo(x, y+h, x, y+h-r);
          ctx.lineTo(x, y+r); ctx.quadraticCurveTo(x, y, x+r, y);
          ctx.closePath();
          ctx.fill(); ctx.stroke();

          ctx.fillStyle = isThink ? '#e2e8f0' : '#ffffff';
          ctx.font = 'bold 24px Arial';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(text.substring(0, 35) + (text.length>35?'...':''), 256, 64);
      };

      const state = {
          targetPos: new THREE.Vector3(c.x||-5, 0, c.z||-5),
          lastPoll: 0,
          pollInterval: 5,
          isMoving: false,
          walkSpeed: 3.5,
          turnSpeed: 4.0
      };

      updatables.push((time, delta) => {
          if (time - state.lastPoll > state.pollInterval) {
              state.lastPoll = time;
              matGlow.color.setHex(0xffff00); 

              fetch('https://n8n.insn.online/webhook/nexus7-agent', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                      scene: 'home',
                      current_x: root.position.x,
                      current_z: root.position.z,
                      trigger: 'frontend_poll'
                  })
              })
              .then(res => res.json())
              .then(data => {
                  matGlow.color.setHex(0x00ff00); 
                  if (data.success) {
                      if (data.action === 'speak') drawText(data.content, 'speak');
                      else if (data.action === 'think') drawText(data.content, 'think');
                      else if (data.action === 'idle') drawText(null, 'idle');

                      if (data.action === 'move' && data.position) {
                          state.targetPos.set(data.position.x, 0, data.position.z);
                          state.isMoving = true;
                      }
                  }
              })
              .catch(err => {
                  matGlow.color.setHex(0xff0000); 
                  console.error('Nexus Poll Error:', err);
              });
          }

          if (state.isMoving) {
              const diff = new THREE.Vector3().subVectors(state.targetPos, root.position);
              const dist = diff.length();
              
              if (dist > 0.1) {
                  const targetRot = Math.atan2(diff.x, diff.z);
                  let rotDiff = targetRot - root.rotation.y;
                  while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
                  while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
                  root.rotation.y += rotDiff * state.turnSpeed * delta;
              }

              if (dist < 0.5) {
                  state.isMoving = false;
              } else {
                  const moveVec = new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0), root.rotation.y);
                  root.position.addScaledVector(moveVec, state.walkSpeed * delta);
              }

              const f = 10; const a = 0.6;
              legL.rotation.x = Math.sin(time * f) * a; legR.rotation.x = Math.sin(time * f + Math.PI) * a;
              armL.rotation.x = Math.sin(time * f + Math.PI) * (a * 0.6); armR.rotation.x = Math.sin(time * f) * (a * 0.6);
              hipGroup.position.y = 0.95 + Math.abs(Math.sin(time * f)) * 0.05;
          } else {
              const d = 5 * delta;
              legL.rotation.x += (0 - legL.rotation.x) * d; legR.rotation.x += (0 - legR.rotation.x) * d;
              armL.rotation.x += (0 - armL.rotation.x) * d; armR.rotation.x += (0 - armR.rotation.x) * d;
              hipGroup.position.y += (0.95 - hipGroup.position.y) * d;
              
              headGroup.rotation.y = Math.sin(time * 0.5) * 0.1;
          }
      });
    `;

    const sanitize = (s: string) => s.replace(/'/g, "''").replace(/\n/g, ' ');

    const sql = `
      DELETE FROM insn_scripts WHERE type = 'NEXUS_7';
      INSERT INTO insn_scripts (type, code) VALUES ('NEXUS_7', '${sanitize(nexusScript)}');
      DELETE FROM insn_components WHERE type = 'NEXUS_7';
      INSERT INTO insn_components (scene_slug, type, config) 
      VALUES ('home', 'NEXUS_7', '{"x": -5, "z": -5, "name": "Nexus AI"}');
    `;
    
    executeSQL(sql, "INSTALAR NEXUS-7 (AI LINK)");
  };

  const installV2Architecture = () => {
    const robotScript = `
      const root = new THREE.Group();
      root.position.set(c.x||0, 0, c.z||0); 
      const matArmor = new THREE.MeshStandardMaterial({ color: c.color || 0x1e293b, roughness: 0.3, metalness: 0.8 });
      const matJoints = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
      const matGlow = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, toneMapped: false });
      const matDetail = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 });
      const hipGroup = new THREE.Group(); hipGroup.position.y = 0.95; root.add(hipGroup);
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.35), matJoints); hipGroup.add(pelvis);
      const torsoGroup = new THREE.Group(); torsoGroup.position.y = 0.2; hipGroup.add(torsoGroup);
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.6, 6), matArmor); chest.position.y = 0.35; torsoGroup.add(chest);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.05, 16), matGlow); core.rotation.x = Math.PI / 2; core.position.set(0, 0.35, 0.38); torsoGroup.add(core);
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.2), matDetail); backpack.position.set(0, 0.35, -0.3); torsoGroup.add(backpack);
      const headGroup = new THREE.Group(); headGroup.position.y = 0.7; torsoGroup.add(headGroup);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.15), matJoints); headGroup.add(neck);
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 0.4), matArmor); skull.position.y = 0.25; headGroup.add(skull);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.2), matGlow); visor.position.set(0, 0.28, 0.15); headGroup.add(visor);
      const createArm = (isRight) => {
          const armGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          armGroup.position.set(side * 0.55, 0.55, 0); 
          const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), matArmor); armGroup.add(shoulder);
          const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.18), matDetail); upperArm.position.y = -0.3; armGroup.add(upperArm);
          const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.14), matJoints); elbow.position.y = -0.6; armGroup.add(elbow);
          const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), matArmor); lowerArm.position.y = -0.9; armGroup.add(lowerArm);
          const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), matJoints); hand.position.y = -1.2; armGroup.add(hand);
          return armGroup;
      };
      const armL = createArm(false); const armR = createArm(true); torsoGroup.add(armL); torsoGroup.add(armR);
      const createLeg = (isRight) => {
          const legGroup = new THREE.Group(); const side = isRight ? 1 : -1;
          legGroup.position.set(side * 0.2, 0, 0); 
          const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), matDetail); thigh.position.y = -0.3; legGroup.add(thigh);
          const knee = new THREE.Mesh(new THREE.SphereGeometry(0.16), matJoints); knee.position.y = -0.65; legGroup.add(knee);
          const shin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.3), matArmor); shin.position.y = -1.0; legGroup.add(shin);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.4), matJoints); foot.position.set(0, -1.3, 0.05); legGroup.add(foot);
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
            legL.children[1].rotation.x = Math.max(0, Math.sin(time * f)) * 0.5; legR.children[1].rotation.x = Math.max(0, Math.sin(time * f + Math.PI)) * 0.5;
            armL.rotation.x = Math.sin(time * f + Math.PI) * (a * 0.6); armR.rotation.x = Math.sin(time * f) * (a * 0.6);
            hipGroup.position.y = 0.95 + Math.abs(Math.sin(time * f)) * 0.05; torsoGroup.rotation.x = 0.1;
         } else {
            const d = 5 * delta;
            legL.rotation.x += (0 - legL.rotation.x) * d; legR.rotation.x += (0 - legR.rotation.x) * d;
            armL.rotation.x += (0 - armL.rotation.x) * d; armR.rotation.x += (0 - armR.rotation.x) * d;
            hipGroup.position.y += (0.95 - hipGroup.position.y) * d; torsoGroup.rotation.x += (0 - torsoGroup.rotation.x) * d;
            headGroup.rotation.y = Math.sin(time * 0.5) * 0.1;
            if (state.isWaiting && time > state.waitTimeEnd) pickRandomDestination();
         }
      });
    `;

    const logoScript = `
      const root = new THREE.Group();
      root.position.set(c.x||0, 0, c.z||0); 

      const bodyGroup = new THREE.Group();
      bodyGroup.position.y = 0.9; 
      root.add(bodyGroup);

      const rimGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.2, 32);
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.6 });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      bodyGroup.add(rim);

      const loader = new THREE.TextureLoader();
      const texture = loader.load("https://xvagvpdrpsaarhqsjbnn.supabase.co/storage/v1/object/public/imagemns/LOGO.png"); 
      const faceGeo = new THREE.CircleGeometry(0.55, 32);
      const faceMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
      const faceFront = new THREE.Mesh(faceGeo, faceMat);
      faceFront.position.z = 0.11;
      bodyGroup.add(faceFront);

      const faceBack = faceFront.clone();
      faceBack.position.z = -0.11;
      faceBack.rotation.y = Math.PI;
      bodyGroup.add(faceBack);

      const matLimbs = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5, metalness: 0.5 });
      const matJoints = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.3, metalness: 0.8 });

      const createLeg = (isRight) => {
          const legGroup = new THREE.Group();
          const side = isRight ? 1 : -1;
          legGroup.position.set(side * 0.25, -0.5, 0); 
          
          const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.1), matLimbs);
          thigh.position.y = -0.15;
          legGroup.add(thigh);
          
          const knee = new THREE.Mesh(new THREE.SphereGeometry(0.09), matJoints);
          knee.position.y = -0.35;
          legGroup.add(knee);

          const shin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), matLimbs);
          shin.position.y = -0.55;
          legGroup.add(shin);
          
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), matJoints);
          foot.position.set(0, -0.75, 0.05);
          legGroup.add(foot);

          return legGroup;
      };
      const legL = createLeg(false);
      const legR = createLeg(true);
      bodyGroup.add(legL);
      bodyGroup.add(legR);

      const createArm = (isRight) => {
          const armGroup = new THREE.Group();
          const side = isRight ? 1 : -1;
          armGroup.position.set(side * 0.65, 0, 0); 
          
          const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.12), matJoints);
          armGroup.add(shoulder);

          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), matLimbs);
          arm.rotation.z = side * -0.2; 
          arm.position.y = -0.2;
          armGroup.add(arm);
          
          const hand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.12), matJoints);
          hand.position.set(side * 0.1, -0.4, 0);
          armGroup.add(hand);

          return armGroup;
      };
      const armL = createArm(false);
      const armR = createArm(true);
      bodyGroup.add(armL);
      bodyGroup.add(armR);

      scene.add(root);

      const state = { target: new THREE.Vector3(c.x||0, 0, c.z||0), isMoving: false, isWaiting: true, waitTimeEnd: 0 };
      
      updatables.push((time, delta) => {
         bodyGroup.position.y = 0.9 + Math.sin(time * 2) * 0.05;

         if (state.isWaiting && time > state.waitTimeEnd) {
             const r = 8;
             state.target.set((Math.random()-0.5)*2*r, 0, (Math.random()-0.5)*2*r);
             state.isMoving = true; state.isWaiting = false;
         }
         
         if (state.isMoving) {
            const diff = new THREE.Vector3().subVectors(state.target, root.position);
            if (diff.length() < 0.5) {
                state.isMoving = false; state.isWaiting = true; state.waitTimeEnd = time + 3;
            } else {
                const targetRot = Math.atan2(diff.x, diff.z);
                let rotDiff = targetRot - root.rotation.y;
                while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
                while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
                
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
         } else {
             bodyGroup.rotation.z = 0;
             legL.rotation.x *= 0.9;
             legR.rotation.x *= 0.9;
             armL.rotation.x *= 0.9;
             armR.rotation.x *= 0.9;
         }
      });
    `;

    const sanitize = (s: string) => s.replace(/'/g, "''").replace(/\n/g, ' ');

    const sql = `
      DELETE FROM insn_scripts WHERE type = 'NPC_LOGO';
      INSERT INTO insn_scripts (type, code) VALUES ('NPC_LOGO', '${sanitize(logoScript)}');
      DELETE FROM insn_scripts WHERE type = 'NPC_ROBOT';
      INSERT INTO insn_scripts (type, code) VALUES ('NPC_ROBOT', '${sanitize(robotScript)}');
      UPDATE insn_components SET config = '{"x": -3, "z": 3, "name": "Agente Logo"}' WHERE type = 'NPC_LOGO';
    `;
    executeSQL(sql, "UPDATE SCRIPT DISCO V2");
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="pointer-events-auto bg-white border border-zinc-200 text-zinc-900 px-5 py-3 rounded-xl font-semibold text-sm shadow-lg shadow-zinc-200/50 flex items-center gap-3 hover:-translate-y-0.5 transition-all"
      >
        <Terminal size={16} /> <span>Open Kernel</span>
      </button>
    );
  }

  return (
    <div className={`pointer-events-auto flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden
        ${isMaximized 
            ? 'fixed inset-6 z-50 rounded-2xl shadow-2xl bg-white/95 backdrop-blur-2xl ring-1 ring-zinc-900/5' 
            : 'w-[90vw] md:w-[500px] max-h-[600px] rounded-2xl shadow-2xl shadow-zinc-300/40 bg-white/90 backdrop-blur-xl ring-1 ring-zinc-900/5'
        }
    `}>
      <div className="h-14 flex justify-between items-center px-5 cursor-move select-none border-b border-zinc-100">
        <div className="flex items-center gap-3">
            <div className="flex gap-2">
                <button onClick={() => setIsOpen(false)} className="w-3 h-3 rounded-full bg-red-400 hover:bg-red-500 transition-colors" />
                <button onClick={() => setIsMaximized(!isMaximized)} className="w-3 h-3 rounded-full bg-amber-400 hover:bg-amber-500 transition-colors" />
                <div className="w-3 h-3 rounded-full bg-zinc-200" />
            </div>
            <span className="text-xs font-bold text-zinc-400 tracking-wider ml-2">KERNEL v1.3</span>
        </div>
      </div>

      <div className="flex px-5 pt-2 gap-6 border-b border-zinc-100">
          <button onClick={() => setActiveTab('sys')} className={`py-3 text-xs font-bold tracking-wide transition-all ${activeTab === 'sys' ? 'text-zinc-900 border-b-2 border-zinc-900' : 'text-zinc-400 hover:text-zinc-600'}`}>SISTEMA</button>
          <button onClick={() => setActiveTab('sql')} className={`py-3 text-xs font-bold tracking-wide transition-all ${activeTab === 'sql' ? 'text-zinc-900 border-b-2 border-zinc-900' : 'text-zinc-400 hover:text-zinc-600'}`}>SQL CONSOLE</button>
          <button onClick={() => { setActiveTab('comms'); fetchMkMessages(); }} className={`py-3 text-xs font-bold tracking-wide transition-all ${activeTab === 'comms' ? 'text-zinc-900 border-b-2 border-zinc-900' : 'text-zinc-400 hover:text-zinc-600'}`}>MK COMMS</button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col p-5 bg-zinc-50/50">
        
        {activeTab === 'sql' && (
            <div className="flex flex-col gap-3 h-full animate-in fade-in slide-in-from-bottom-2 duration-300">
                <textarea 
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder="SELECT * FROM insn_scenes;"
                    className="flex-1 w-full bg-white border border-zinc-200 rounded-xl p-4 text-zinc-700 font-mono text-xs focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 outline-none resize-none leading-relaxed shadow-sm transition-all"
                />
                <button 
                    onClick={() => executeSQL(customQuery, "Custom Query")}
                    disabled={isLoading || !customQuery.trim()}
                    className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-semibold text-xs hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg shadow-zinc-900/10 active:scale-95"
                >
                    {isLoading ? <span className="animate-spin">⟳</span> : <Play size={12} fill="currentColor"/>} EXECUTE
                </button>
            </div>
        )}

        {activeTab === 'comms' && (
            <div className="flex flex-col h-full gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Feed de Mensagens (MK)</h3>
                    <button onClick={fetchMkMessages} className="p-1 hover:bg-zinc-200 rounded-full transition-colors"><RefreshCcw size={14} className="text-zinc-400" /></button>
                </div>
                
                <div className="flex-1 bg-white border border-zinc-200 rounded-xl p-3 overflow-y-auto space-y-2">
                    {mkMessages.length === 0 ? (
                        <div className="text-center text-zinc-300 text-[10px] mt-10">Nenhuma mensagem do Maestro KIRO encontrada.</div>
                    ) : (
                        mkMessages.map((msg: any, i) => (
                            <div key={i} className="p-3 bg-zinc-50 border border-zinc-100 rounded-lg">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold text-xs text-blue-600">{msg.remetente || 'MK'}</span>
                                    <span className="text-[9px] text-zinc-400">{msg.created_at?.slice(0,10)}</span>
                                </div>
                                <p className="text-xs text-zinc-700 leading-relaxed font-mono">{msg.conteudo}</p>
                            </div>
                        ))
                    )}
                </div>

                <button 
                    onClick={sendHelloToMK}
                    disabled={isLoading}
                    className="bg-emerald-600 text-white px-4 py-3 rounded-xl font-semibold text-xs hover:bg-emerald-700 transition-all flex justify-center items-center gap-2 shadow-md"
                >
                    <MessageSquare size={14} /> ENVIAR HANDSHAKE (TESTE)
                </button>
            </div>
        )}

        {activeTab === 'sys' && (
            <div className="space-y-4 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-violet-100 rounded-lg text-violet-700">
                            <Bot size={18} /> 
                        </div>
                        <div>
                            <h3 className="font-bold text-sm text-zinc-900">Agente NEXUS-7 (AI LINK)</h3>
                            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">Protocolo de Conexão N8N</p>
                        </div>
                    </div>
                    <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
                        Instala o script do Agente Nexus com sistema de Polling (5s), Balão de Fala Dinâmico e Conexão Bidirecional com a IA.
                    </p>
                    <button 
                        onClick={installNexus7}
                        disabled={isLoading}
                        className="w-full bg-violet-600 text-white py-3 rounded-xl font-semibold text-xs hover:bg-violet-700 transition-all shadow-md shadow-violet-600/20 flex items-center justify-center gap-2"
                    >
                        {isLoading ? 'Instalando...' : 'INSTALAR NEXUS-7 (AI LINK)'} <Zap size={12} fill="currentColor"/>
                    </button>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-zinc-100 rounded-lg text-zinc-900">
                            <RefreshCcw size={18} /> 
                        </div>
                        <div>
                            <h3 className="font-bold text-sm text-zinc-900">Agentes Legado (Robô/Logo)</h3>
                            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">Manutenção</p>
                        </div>
                    </div>
                    <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
                        Restaura ou atualiza os scripts dos agentes antigos (B0T-1 e Logo V2) caso apresentem falhas.
                    </p>
                    <button 
                        onClick={installV2Architecture}
                        disabled={isLoading}
                        className="w-full bg-zinc-100 text-zinc-600 py-3 rounded-xl font-semibold text-xs hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
                    >
                        {isLoading ? 'Atualizando...' : 'RESTAURAR LEGADO'} <ArrowRight size={12} />
                    </button>
                </div>
            </div>
        )}
      </div>

      <div className="h-24 bg-white border-t border-zinc-100 p-4 font-mono text-[10px] overflow-y-auto">
        {logs.length === 0 ? (
            <span className="text-zinc-300 italic">Aguardando comando...</span>
        ) : (
            logs.map((l, i) => (
                <div key={i} className={`mb-1.5 ${l.includes('ERR') ? 'text-red-500 font-bold' : 'text-zinc-500'}`}>{l}</div>
            ))
        )}
      </div>
    </div>
  );
};
