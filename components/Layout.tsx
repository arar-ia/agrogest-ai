import React from 'react';
import { LayoutDashboard, Tractor, Map, Stethoscope, MessageSquare, Menu, X } from 'lucide-react';
import { ViewState } from '../types';

interface LayoutProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  children: React.ReactNode;
}

const SidebarItem = ({ 
  active, 
  onClick, 
  icon: Icon, 
  label 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: any; 
  label: string 
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors duration-200 rounded-lg mb-1
      ${active 
        ? 'bg-agro-light text-white shadow-md' 
        : 'text-gray-300 hover:bg-white/10 hover:text-white'
      }`}
  >
    <Icon size={20} />
    {label}
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ currentView, onChangeView, children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-0 left-0 z-50 p-4">
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-agro-dark text-white rounded-md shadow-lg"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-agro-dark transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col p-4">
          <div className="flex items-center gap-3 px-4 py-6 mb-4">
            <div className="w-8 h-8 bg-agro-light rounded-full flex items-center justify-center">
              <Tractor className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">AgroGest AI</h1>
          </div>

          <nav className="flex-1">
            <SidebarItem 
              active={currentView === 'dashboard'} 
              onClick={() => { onChangeView('dashboard'); setMobileMenuOpen(false); }} 
              icon={LayoutDashboard} 
              label="Dashboard" 
            />
            <SidebarItem 
              active={currentView === 'fazendas'} 
              onClick={() => { onChangeView('fazendas'); setMobileMenuOpen(false); }} 
              icon={Tractor} 
              label="Fazendas" 
            />
            <SidebarItem 
              active={currentView === 'talhoes'} 
              onClick={() => { onChangeView('talhoes'); setMobileMenuOpen(false); }} 
              icon={Map} 
              label="Talhões" 
            />
            <SidebarItem 
              active={currentView === 'diagnostico'} 
              onClick={() => { onChangeView('diagnostico'); setMobileMenuOpen(false); }} 
              icon={Stethoscope} 
              label="Diagnóstico IA" 
            />
            <SidebarItem 
              active={currentView === 'chat'} 
              onClick={() => { onChangeView('chat'); setMobileMenuOpen(false); }} 
              icon={MessageSquare} 
              label="Assistente" 
            />
          </nav>

          <div className="mt-auto px-4 py-4 border-t border-white/10">
            <p className="text-xs text-gray-400 text-center">AgroGest AI MVP v1.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto w-full relative">
        <div className="p-4 lg:p-8 mt-12 lg:mt-0 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};