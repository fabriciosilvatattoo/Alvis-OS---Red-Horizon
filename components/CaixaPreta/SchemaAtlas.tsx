
import React from 'react';
import { Database } from 'lucide-react';

/**
 * ⛔ DEPRECATED COMPONENT
 * Visualizador de tabelas antigo.
 */

export const SchemaAtlas: React.FC = () => {
  return (
    <div className="p-10 text-center text-zinc-500 font-mono">
       <Database size={32} className="mx-auto mb-4 opacity-50" />
       <p>Schema Atlas Desativado. Use comandos SQL diretos no Kernel.</p>
    </div>
  );
};
