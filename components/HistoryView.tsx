import React, { useState, useMemo } from 'react';
import { CheckIn, TimeOfDay, NervousState } from '../types';
import { STATE_CONFIGS } from '../constants';
import { Trash2, Download, X } from 'lucide-react';
import { exportData } from '../services/storageService';

interface HistoryViewProps {
  checkIns: CheckIn[];
  onDelete: (id: number) => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ checkIns, onDelete }) => {
  const [filterWeek, setFilterWeek] = useState<number>(0); // 0 = current, 1 = last, 2 = 2 weeks ago
  const [selectedEntry, setSelectedEntry] = useState<CheckIn | null>(null);

  // Calculate week dates
  const weekDates = useMemo(() => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sunday
    // Adjust so Monday is 0, Sunday is 6
    const mondayOffset = currentDay === 0 ? 6 : currentDay - 1;
    
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - mondayOffset - (filterWeek * 7));
    startOfWeek.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      return d;
    });
  }, [filterWeek]);

  // Helper to get check-in for a specific slot
  const getCheckInForSlot = (date: Date, moment: TimeOfDay) => {
    const dateStr = date.toISOString().split('T')[0];
    return checkIns.find(c => c.fecha === dateStr && c.momento === moment);
  };

  const handleDelete = (id: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta entrada?')) {
      onDelete(id);
      setSelectedEntry(null);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 pb-24">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Mi Historial</h1>
        <button 
          onClick={exportData}
          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
          title="Exportar Datos"
        >
          <Download size={20} />
        </button>
      </header>

      {/* Filters */}
      <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
        {['Esta semana', 'Semana pasada', '-2 Semanas'].map((label, idx) => (
          <button
            key={idx}
            onClick={() => setFilterWeek(idx)}
            className={`flex-1 text-xs font-medium py-2 rounded-lg transition-all ${
              filterWeek === idx ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-8">
        <div className="grid grid-cols-8 gap-2 text-center mb-2">
          <div className="text-[10px] text-slate-400 font-bold uppercase self-center"></div>
          {weekDates.map(d => (
             <div key={d.toISOString()} className="flex flex-col items-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">
                    {d.toLocaleDateString('es-ES', { weekday: 'narrow' })}
                </span>
                <span className={`text-xs font-semibold mt-1 w-6 h-6 flex items-center justify-center rounded-full ${
                    d.toDateString() === new Date().toDateString() ? 'bg-indigo-600 text-white' : 'text-slate-700'
                }`}>
                    {d.getDate()}
                </span>
             </div>
          ))}
        </div>

        {/* Rows for Morning, Afternoon, Night */}
        {(['mañana', 'tarde', 'noche'] as TimeOfDay[]).map(moment => (
          <div key={moment} className="grid grid-cols-8 gap-2 mb-2 items-center">
             <div className="text-[10px] text-slate-400 font-medium capitalize text-right pr-1">
                {moment.charAt(0)}
             </div>
             {weekDates.map(d => {
                const entry = getCheckInForSlot(d, moment);
                const config = entry ? STATE_CONFIGS[entry.estado] : null;
                
                return (
                    <button
                        key={`${d.toISOString()}-${moment}`}
                        onClick={() => entry && setSelectedEntry(entry)}
                        className={`w-full aspect-square rounded-full flex items-center justify-center transition-all ${
                            !entry ? 'border border-dashed border-slate-200' : ''
                        }`}
                        style={{ backgroundColor: config?.color }}
                        disabled={!entry}
                    >
                         {/* Empty circle or color filled */}
                    </button>
                );
             })}
          </div>
        ))}
      </div>

      {/* Recent List */}
      <h3 className="font-bold text-slate-800 mb-4">Últimas entradas</h3>
      <div className="space-y-3">
        {checkIns.slice(0, 10).map((entry) => {
             const config = STATE_CONFIGS[entry.estado];
             return (
                <div 
                    key={entry.id} 
                    onClick={() => setSelectedEntry(entry)}
                    className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer"
                >
                    <div className="text-2xl">{config.icon}</div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                             <h4 className="font-bold text-sm text-slate-800">{config.label}</h4>
                             <span className="text-xs text-slate-500">{new Date(entry.fecha).toLocaleDateString('es-ES', {month:'short', day:'numeric'})} {entry.hora}</span>
                        </div>
                        <p className="text-xs text-slate-500 truncate">
                            {entry.nota || entry.actividades.join(', ') || 'Sin notas'}
                        </p>
                    </div>
                    <div className="w-1 h-8 rounded-full" style={{backgroundColor: config.color}}></div>
                </div>
             );
        })}
        {checkIns.length === 0 && (
            <p className="text-center text-slate-400 text-sm py-8">No hay registros aún.</p>
        )}
      </div>

      {/* Detail Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-slide-up">
                <div className={`p-6 ${STATE_CONFIGS[selectedEntry.estado].bgColor} flex justify-between items-start`}>
                    <div>
                        <span className="text-4xl">{STATE_CONFIGS[selectedEntry.estado].icon}</span>
                        <h2 className={`text-2xl font-bold mt-2 ${STATE_CONFIGS[selectedEntry.estado].textColor}`}>
                            {STATE_CONFIGS[selectedEntry.estado].label}
                        </h2>
                         <p className={`text-sm opacity-80 ${STATE_CONFIGS[selectedEntry.estado].textColor}`}>
                            {selectedEntry.fecha} a las {selectedEntry.hora}
                        </p>
                    </div>
                    <button onClick={() => setSelectedEntry(null)} className="p-1 rounded-full bg-white/30 hover:bg-white/50 text-slate-800">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Intensidad</label>
                        <div className="flex items-center gap-2 mt-1">
                             <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                    className="h-full rounded-full" 
                                    style={{ 
                                        width: `${selectedEntry.intensidad * 10}%`,
                                        backgroundColor: STATE_CONFIGS[selectedEntry.estado].color
                                    }}
                                ></div>
                             </div>
                             <span className="font-mono font-bold text-slate-700">{selectedEntry.intensidad}/10</span>
                        </div>
                    </div>

                    {selectedEntry.nota && (
                        <div>
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Nota</label>
                            <p className="text-slate-700 mt-1 text-sm bg-slate-50 p-3 rounded-lg">
                                "{selectedEntry.nota}"
                            </p>
                        </div>
                    )}

                    {selectedEntry.actividades.length > 0 && (
                        <div>
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Actividades</label>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {selectedEntry.actividades.map(a => (
                                    <span key={a} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium">
                                        {a}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="pt-4 border-t border-slate-100">
                        <button 
                            onClick={() => handleDelete(selectedEntry.id)}
                            className="w-full py-3 flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm"
                        >
                            <Trash2 size={16} /> Eliminar entrada
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default HistoryView;
