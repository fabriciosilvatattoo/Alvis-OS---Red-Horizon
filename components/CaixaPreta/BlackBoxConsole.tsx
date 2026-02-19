
import React from 'react';
import { Terminal } from 'lucide-react';

/**
 * ⛔ DEPRECATED COMPONENT
 * Console legado (v1). Substituído pelo InsnBuilder (Kernel).
 */

export const BlackBoxConsole: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black text-zinc-500 font-mono border border-zinc-800 rounded-lg">
       <Terminal size={32} className="mb-4 opacity-50" />
       <h2 className="text-sm font-bold">CONSOLE LEGADO</h2>
       <p className="text-xs">Use o Kernel (InsnBuilder) para operações.</p>
    </div>
  );
};
