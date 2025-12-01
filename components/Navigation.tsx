import React from 'react';
import { PlusCircle, History, PieChart } from 'lucide-react';

interface NavigationProps {
  activeTab: 'checkin' | 'history' | 'patterns';
  onTabChange: (tab: 'checkin' | 'history' | 'patterns') => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-around items-center z-50 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <button
        onClick={() => onTabChange('checkin')}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === 'checkin' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <PlusCircle size={24} strokeWidth={activeTab === 'checkin' ? 2.5 : 2} />
        <span className="text-xs font-medium">Check-in</span>
      </button>

      <button
        onClick={() => onTabChange('history')}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === 'history' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <History size={24} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
        <span className="text-xs font-medium">Historial</span>
      </button>

      <button
        onClick={() => onTabChange('patterns')}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === 'patterns' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <PieChart size={24} strokeWidth={activeTab === 'patterns' ? 2.5 : 2} />
        <span className="text-xs font-medium">Patrones</span>
      </button>
    </div>
  );
};

export default Navigation;
