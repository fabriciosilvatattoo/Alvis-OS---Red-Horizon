
import React, { useState, useEffect } from 'react';
import { InsnBuilder } from './components/InsnBuilder';
import { InsnRenderer } from './components/InsnRenderer';
import { Sidebar } from './components/Sidebar';

const App: React.FC = () => {
  const [reloadKey, setReloadKey] = useState(0);
  const [currentScene, setCurrentScene] = useState('home');

  const triggerReload = () => {
    console.log("♻️ SYSTEM RELOAD TRIGGERED");
    setReloadKey(prev => prev + 1);
  };

  // Escuta mensagens vindas do mundo 3D (Iframe)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Segurança: garantir que vem do mesmo domínio (sandbox allow-same-origin)
      if (event.data && event.data.type === 'PORTAL_JUMP') {
        console.log("🌀 SALTO DIMENSIONAL:", event.data.target);
        setCurrentScene(event.data.target);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="w-full h-screen bg-white flex overflow-hidden font-sans text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* CAMADA DE NAVEGAÇÃO (ESQUERDA) */}
      <Sidebar />

      {/* CAMADA DE MUNDO (DIREITA) */}
      <div className="flex-1 relative h-full bg-zinc-50 overflow-hidden">
        
        {/* VIEWPORT 3D (Z-0) */}
        <div className="absolute inset-0 z-0">
          <InsnRenderer key={reloadKey} slug={currentScene} />
        </div>

        {/* OVERLAY DE KERNEL (Z-50) */}
        <div className="absolute top-0 right-0 p-6 z-50 pointer-events-none w-full flex justify-end">
          <div className="pointer-events-auto filter drop-shadow-2xl">
             <InsnBuilder onSystemUpdate={triggerReload} />
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default App;
