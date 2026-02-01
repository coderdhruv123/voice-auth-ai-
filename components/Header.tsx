import React from 'react';
import { ShieldCheck, Activity, LayoutGrid, ListMusic } from 'lucide-react';

interface HeaderProps {
  currentView?: 'analyze' | 'history';
  onViewChange?: (view: 'analyze' | 'history') => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onViewChange }) => {
  return (
    <header className="w-full py-4 px-6 md:px-8 border-b border-gray-800 bg-gray-950/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <ShieldCheck className="w-8 h-8 text-primary-500" />
            <Activity className="w-4 h-4 text-emerald-400 absolute -bottom-1 -right-1 animate-pulse" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold tracking-tight text-white">
              Voice<span className="text-primary-500">Auth</span> AI
            </h1>
            <p className="text-xs text-gray-400 font-mono">Forensic Audio Detection</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-gray-900/80 p-1 rounded-lg border border-gray-800 flex items-center">
              <button
                onClick={() => onViewChange?.('analyze')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${currentView === 'analyze' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden sm:inline">Analyzer</span>
              </button>
              <button
                onClick={() => onViewChange?.('history')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${currentView === 'history' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                <ListMusic className="w-4 h-4" />
                <span className="hidden sm:inline">Library</span>
              </button>
          </div>
        </div>
      </div>
    </header>
  );
};
