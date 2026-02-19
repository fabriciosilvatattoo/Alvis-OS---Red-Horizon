
import React, { useState } from 'react';
import { Menu, ChevronLeft, Settings, User, Terminal, LayoutDashboard, Cpu } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  const toggle = () => setIsCollapsed(!isCollapsed);

  return (
    <div 
      className={`h-full bg-white/80 backdrop-blur-md border-r border-zinc-200 flex flex-col transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] z-40 relative shadow-sm
      ${isCollapsed ? 'w-[72px]' : 'w-72'}`}
    >
      {/* HEADER */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-zinc-100">
        <div className={`flex items-center gap-3 overflow-hidden whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
           <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white overflow-hidden shadow-sm">
              <img 
                src="https://xvagvpdrpsaarhqsjbnn.supabase.co/storage/v1/object/public/imagemns/LOGO.png" 
                alt="INSN Logo" 
                className="w-full h-full object-cover"
              />
           </div>
           <div>
              <h1 className="font-semibold text-sm tracking-tight text-zinc-900">INSN // OS</h1>
              <p className="text-[10px] text-zinc-400 font-medium">Fabricio Workspace</p>
           </div>
        </div>
        
        <button 
          onClick={toggle}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-zinc-100 text-zinc-500 transition-colors"
        >
          {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* MENU LIST */}
      <div className="flex-1 py-6 flex flex-col gap-2 px-3 overflow-y-auto overflow-x-hidden">
         <SidebarItem icon={<Terminal size={20} />} label="Console Kernel" collapsed={isCollapsed} active />
         <SidebarItem icon={<LayoutDashboard size={20} />} label="Dashboard" collapsed={isCollapsed} />
         <SidebarItem icon={<Cpu size={20} />} label="Agentes & IA" collapsed={isCollapsed} />
         
         <div className="my-4 border-t border-zinc-100 mx-2"></div>
         
         <SidebarItem icon={<User size={20} />} label="Perfil" collapsed={isCollapsed} />
      </div>

      {/* FOOTER */}
      <div className="p-4 border-t border-zinc-100 bg-zinc-50/50">
         <SidebarItem icon={<Settings size={20} />} label="Configurações" collapsed={isCollapsed} />
      </div>
    </div>
  );
};

const SidebarItem: React.FC<{ icon: React.ReactNode, label: string, collapsed: boolean, active?: boolean }> = ({ icon, label, collapsed, active }) => {
  return (
    <button className={`
        group flex items-center h-10 rounded-lg transition-all duration-200 relative
        ${active 
            ? 'bg-zinc-900 text-white shadow-md shadow-zinc-900/10' 
            : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
        }
        ${collapsed ? 'justify-center w-12 mx-auto px-0' : 'px-3 w-full gap-3'}
    `}>
        <div className={`shrink-0 transition-transform duration-300 ${active ? 'scale-100' : 'group-hover:scale-110'}`}>
            {icon}
        </div>
        
        <span className={`
            text-sm font-medium whitespace-nowrap transition-all duration-300 absolute left-10
            ${collapsed ? 'opacity-0 translate-x-4 pointer-events-none' : 'opacity-100 translate-x-0 relative left-0'}
        `}>
            {label}
        </span>

        {/* Tooltip for collapsed state */}
        {collapsed && (
            <div className="absolute left-full ml-4 px-2 py-1 bg-zinc-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {label}
            </div>
        )}
    </button>
  );
};
