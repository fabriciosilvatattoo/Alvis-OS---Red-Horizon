
import React from 'react';
import { ShieldAlert } from 'lucide-react';

/**
 * ⛔ DEPRECATED COMPONENT
 * Este renderizador utilizava a arquitetura antiga de "Monólitos HTML" (ALVIS_PAGES).
 * O sistema atual utiliza InsnRenderer com arquitetura ECS (insn_scenes + insn_components).
 * 
 * Arquivo mantido apenas para histórico. Não importar no App.tsx.
 */

export const PageRenderer: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-red-500 font-mono">
       <ShieldAlert size={48} className="mb-4" />
       <h2 className="text-xl font-bold">ARQUIVO DEPRECIADO</h2>
       <p className="text-sm opacity-70">Utilize InsnRenderer.tsx</p>
    </div>
  );
};
