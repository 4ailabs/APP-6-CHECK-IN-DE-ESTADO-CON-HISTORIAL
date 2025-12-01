import React, { useState, useEffect } from 'react';
import { NervousState, TimeOfDay, CheckIn } from '../types';
import { STATE_CONFIGS, ACTIVITIES } from '../constants';
import { Check, X } from 'lucide-react';

interface CheckInViewProps {
  onSave: (checkIn: CheckIn) => void;
}

const CheckInView: React.FC<CheckInViewProps> = ({ onSave }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedState, setSelectedState] = useState<NervousState | null>(null);
  const [intensity, setIntensity] = useState<number>(5);
  const [note, setNote] = useState<string>('');
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [showRegulation, setShowRegulation] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getMoment = (date: Date): TimeOfDay => {
    const hour = date.getHours();
    if (hour >= 6 && hour < 12) return 'mañana';
    if (hour >= 12 && hour < 18) return 'tarde';
    return 'noche';
  };

  const currentMoment = getMoment(currentDate);

  const getMomentIcon = (m: TimeOfDay) => {
    if (m === 'mañana') return '☀️';
    if (m === 'tarde') return '🌤️';
    return '🌙';
  };

  const handleToggleActivity = (activity: string) => {
    setSelectedActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((a) => a !== activity)
        : [...prev, activity]
    );
  };

  const handleSave = () => {
    if (!selectedState) return;

    const newCheckIn: CheckIn = {
      id: Date.now(),
      fecha: currentDate.toISOString().split('T')[0],
      hora: currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      momento: currentMoment,
      estado: selectedState,
      intensidad: intensity,
      nota: note.trim(),
      actividades: selectedActivities,
    };

    onSave(newCheckIn);
    setSaved(true);

    if (selectedState === NervousState.SYMPATHETIC || selectedState === NervousState.DORSAL) {
      setShowRegulation(true);
    } else {
        // Reset after a delay if no regulation needed
        setTimeout(resetForm, 2000);
    }
  };

  const resetForm = () => {
    setSelectedState(null);
    setIntensity(5);
    setNote('');
    setSelectedActivities([]);
    setSaved(false);
    setShowRegulation(false);
  };

  if (saved && !showRegulation) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] animate-fade-in text-center p-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <Check size={40} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">¡Check-in guardado!</h2>
        <p className="text-slate-500 mt-2">Gracias por conectar contigo mismo.</p>
      </div>
    );
  }

  if (showRegulation && selectedState) {
     const config = STATE_CONFIGS[selectedState];
     return (
        <div className="flex flex-col items-center justify-center h-[80vh] p-6 animate-fade-in">
             <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full border border-slate-100 text-center">
                <h3 className="text-xl font-bold mb-4">Sugerencia de Regulación</h3>
                <p className="text-slate-600 mb-6">
                    {selectedState === NervousState.SYMPATHETIC
                        ? "Tu sistema está acelerado. Intenta respirar exhalando el doble de tiempo que inhalas (inhalar 4, exhalar 8)."
                        : "Tu sistema está en modo ahorro. Intenta movimiento suave, estirarte o mirar a tu alrededor nombrando 3 objetos."}
                </p>
                <button
                    onClick={resetForm}
                    className="w-full bg-indigo-600 text-white font-medium py-3 rounded-xl hover:bg-indigo-700 transition-colors"
                >
                    Gracias, hecho
                </button>
             </div>
        </div>
     );
  }

  return (
    <div className="max-w-md mx-auto p-6 pb-24">
      <header className="mb-8">
        <div className="flex items-center justify-between text-slate-500 text-sm mb-1">
          <span className="capitalize">
            {currentDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
          <span>{currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide">
          <span>{getMomentIcon(currentMoment)}</span>
          <span>{currentMoment}</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mt-4">¿Cómo está tu sistema nervioso?</h1>
      </header>

      <div className="space-y-4 mb-8">
        {Object.values(STATE_CONFIGS).map((config) => (
          <button
            key={config.id}
            onClick={() => setSelectedState(config.id)}
            className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 relative overflow-hidden group ${
              selectedState === config.id
                ? `${config.borderColor} ${config.bgColor} shadow-md scale-[1.02]`
                : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center gap-4 relative z-10">
              <span className="text-3xl">{config.icon}</span>
              <div>
                <h3 className={`font-bold text-lg ${selectedState === config.id ? config.textColor : 'text-slate-800'}`}>
                  {config.label}
                </h3>
                <p className={`text-sm ${selectedState === config.id ? config.textColor : 'text-slate-500'}`}>
                  {config.subLabel}
                </p>
              </div>
            </div>
            {selectedState === config.id && (
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <Check className={config.textColor} />
                </div>
            )}
          </button>
        ))}
      </div>

      {selectedState && (
        <div className="animate-slide-up space-y-8">
          {/* Intensity Slider */}
          <section>
            <div className="flex justify-between items-center mb-3">
              <label className="font-semibold text-slate-700">¿Qué tan intenso es?</label>
              <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-mono font-bold text-sm">
                {intensity}/10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-2">
              <span>Leve</span>
              <span>Moderado</span>
              <span>Muy intenso</span>
            </div>
          </section>

          {/* Note Input */}
          <section>
            <label className="block font-semibold text-slate-700 mb-2">Nota (opcional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
              placeholder="¿Qué está pasando? ¿Qué lo causó?"
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all resize-none text-sm"
              rows={3}
            />
            <div className="text-right text-xs text-slate-400 mt-1">{note.length}/200</div>
          </section>

          {/* Activity Tags */}
          <section>
            <label className="block font-semibold text-slate-700 mb-3">¿Qué estabas haciendo?</label>
            <div className="flex flex-wrap gap-2">
              {ACTIVITIES.map((activity) => (
                <button
                  key={activity}
                  onClick={() => handleToggleActivity(activity)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                    selectedActivities.includes(activity)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {activity}
                </button>
              ))}
            </div>
          </section>

          {/* Submit Button */}
          <button
            onClick={handleSave}
            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all"
          >
            Guardar Check-in
          </button>
        </div>
      )}
    </div>
  );
};

export default CheckInView;
