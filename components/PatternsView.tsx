import React, { useMemo } from 'react';
import { CheckIn, NervousState, TimeOfDay } from '../types';
import { STATE_CONFIGS } from '../constants';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, TooltipProps } from 'recharts';

interface PatternsViewProps {
  checkIns: CheckIn[];
}

const PatternsView: React.FC<PatternsViewProps> = ({ checkIns }) => {
  // --- Data Processing ---
  
  // Filter last 2 weeks
  const recentCheckIns = useMemo(() => {
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    return checkIns.filter(c => new Date(c.fecha) >= twoWeeksAgo);
  }, [checkIns]);

  // Section 1: Distribution
  const pieData = useMemo(() => {
    const counts = { [NervousState.VENTRAL]: 0, [NervousState.SYMPATHETIC]: 0, [NervousState.DORSAL]: 0 };
    recentCheckIns.forEach(c => counts[c.estado]++);
    
    return [
      { name: 'Ventral', value: counts[NervousState.VENTRAL], color: STATE_CONFIGS[NervousState.VENTRAL].color },
      { name: 'Simpático', value: counts[NervousState.SYMPATHETIC], color: STATE_CONFIGS[NervousState.SYMPATHETIC].color },
      { name: 'Dorsal', value: counts[NervousState.DORSAL], color: STATE_CONFIGS[NervousState.DORSAL].color },
    ].filter(d => d.value > 0);
  }, [recentCheckIns]);

  // Section 2: Time of Day
  const barData = useMemo(() => {
    const moments: Record<TimeOfDay, Record<NervousState, number>> = {
      mañana: { ventral: 0, simpatico: 0, dorsal: 0 },
      tarde: { ventral: 0, simpatico: 0, dorsal: 0 },
      noche: { ventral: 0, simpatico: 0, dorsal: 0 },
    };

    recentCheckIns.forEach(c => {
      moments[c.momento][c.estado]++;
    });

    const totalMorning = moments.mañana.ventral + moments.mañana.simpatico + moments.mañana.dorsal || 1;
    const totalAfternoon = moments.tarde.ventral + moments.tarde.simpatico + moments.tarde.dorsal || 1;
    const totalNight = moments.noche.ventral + moments.noche.simpatico + moments.noche.dorsal || 1;

    return [
      { 
        name: 'Mañana', 
        ventral: (moments.mañana.ventral / totalMorning) * 100,
        simpatico: (moments.mañana.simpatico / totalMorning) * 100,
        dorsal: (moments.mañana.dorsal / totalMorning) * 100,
      },
      { 
        name: 'Tarde', 
        ventral: (moments.tarde.ventral / totalAfternoon) * 100,
        simpatico: (moments.tarde.simpatico / totalAfternoon) * 100,
        dorsal: (moments.tarde.dorsal / totalAfternoon) * 100,
      },
      { 
        name: 'Noche', 
        ventral: (moments.noche.ventral / totalNight) * 100,
        simpatico: (moments.noche.simpatico / totalNight) * 100,
        dorsal: (moments.noche.dorsal / totalNight) * 100,
      },
    ];
  }, [recentCheckIns]);

  // Section 3: Activities
  const activityCorrelations = useMemo(() => {
    const mapping: Record<string, { [key in NervousState]: number }> = {};
    recentCheckIns.forEach(c => {
      c.actividades.forEach(act => {
        if (!mapping[act]) mapping[act] = { ventral: 0, simpatico: 0, dorsal: 0 };
        mapping[act][c.estado]++;
      });
    });

    // Find top activity for Symp and Ventral
    const getTopActivityForState = (state: NervousState) => {
      let max = 0;
      let topAct = '';
      let percentage = 0;

      Object.entries(mapping).forEach(([act, counts]) => {
        const total = counts.ventral + counts.simpatico + counts.dorsal;
        if (total < 2) return; // Need at least 2 data points
        const pct = (counts[state] / total) * 100;
        if (pct > max) {
          max = pct;
          topAct = act;
          percentage = pct;
        }
      });
      return topAct ? { activity: topAct, percentage: Math.round(percentage) } : null;
    };

    return {
      sympathetic: getTopActivityForState(NervousState.SYMPATHETIC),
      ventral: getTopActivityForState(NervousState.VENTRAL),
    };
  }, [recentCheckIns]);

  // Section 4: Insights Text
  const insights = useMemo(() => {
    if (recentCheckIns.length === 0) return [];
    
    const list = [];
    
    // Frequent state
    const sortedPie = [...pieData].sort((a, b) => b.value - a.value);
    if (sortedPie.length > 0) {
      list.push(`Tu estado más frecuente es ${sortedPie[0].name}.`);
    }

    // Avg intensity Sympathetic
    const sympChecks = recentCheckIns.filter(c => c.estado === NervousState.SYMPATHETIC);
    if (sympChecks.length > 0) {
      const avg = sympChecks.reduce((acc, c) => acc + c.intensidad, 0) / sympChecks.length;
      list.push(`Tu intensidad promedio en Simpático es ${avg.toFixed(1)}/10.`);
    }

    // Best moment
    const bestMomentData = [...barData].sort((a, b) => b.ventral - a.ventral);
    if (bestMomentData[0].ventral > 0) {
        list.push(`Tu mejor momento del día para regulación es la ${bestMomentData[0].name.toLowerCase()}.`);
    }

    return list;
  }, [recentCheckIns, pieData, barData]);

  // Section 5: Streaks
  const streak = useMemo(() => {
    if (checkIns.length === 0) return 0;
    // Simple consecutive days calculation
    const dates = Array.from(new Set(checkIns.map(c => c.fecha))).sort().reverse();
    let count = 1;
    let prev = new Date(dates[0]);
    
    for (let i = 1; i < dates.length; i++) {
        const curr = new Date(dates[i]);
        const diffTime = Math.abs(prev.getTime() - curr.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        if (diffDays === 1) {
            count++;
            prev = curr;
        } else {
            break;
        }
    }
    return count;
  }, [checkIns]);

  if (checkIns.length < 3) {
    return (
      <div className="max-w-md mx-auto p-6 flex flex-col items-center justify-center h-[60vh] text-center">
        <div className="bg-indigo-50 p-4 rounded-full mb-4">
            <PieChart size={40} className="text-indigo-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Recopilando datos...</h2>
        <p className="text-slate-500 mt-2">Necesitamos al menos 3 check-ins para comenzar a mostrarte patrones significativos.</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 p-2 shadow-lg rounded-lg text-xs">
          <p className="font-semibold">{`${payload[0].name}: ${payload[0].value?.toFixed(0)}%`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-md mx-auto p-6 pb-24 space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Mis Patrones</h1>
        <p className="text-xs text-slate-500">Basado en las últimas 2 semanas</p>
      </header>

      {/* Distribution */}
      <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4">Distribución de estados</h3>
        <div className="h-48 w-full flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={pieData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip />
                </PieChart>
             </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
            {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: d.color}}></div>
                    <span className="text-xs text-slate-600">{d.name}</span>
                </div>
            ))}
        </div>
      </section>

      {/* Time of Day */}
      <section className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4">Estados por momento</h3>
        <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" barSize={20}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={50} tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="ventral" stackId="a" fill={STATE_CONFIGS[NervousState.VENTRAL].color} radius={[4, 0, 0, 4]} />
                    <Bar dataKey="simpatico" stackId="a" fill={STATE_CONFIGS[NervousState.SYMPATHETIC].color} />
                    <Bar dataKey="dorsal" stackId="a" fill={STATE_CONFIGS[NervousState.DORSAL].color} radius={[0, 4, 4, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
        <p className="text-xs text-slate-500 mt-2 italic text-center">
            {barData.find(d => d.ventral > 50) ? `Tus ${barData.find(d => d.ventral > 50)?.name.toLowerCase()}s tienden a ser reguladas ☀️` : 
             barData.find(d => d.simpatico > 50) ? `En las ${barData.find(d => d.simpatico > 50)?.name.toLowerCase()}s tiendes a estar activado ⚡` :
             barData.find(d => d.dorsal > 50) ? `Tus ${barData.find(d => d.dorsal > 50)?.name.toLowerCase()}s son de baja energía 🌑` : ""}
        </p>
      </section>

      {/* Activity Correlation */}
      <section>
          <h3 className="font-bold text-slate-800 mb-4">Actividades asociadas</h3>
          <div className="grid grid-cols-1 gap-3">
              {activityCorrelations.sympathetic && (
                  <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex items-start gap-3">
                      <span className="text-2xl mt-1">⚡</span>
                      <div>
                          <p className="text-sm text-orange-900">
                              Cuando estás en <span className="font-bold">{activityCorrelations.sympathetic.activity}</span>, 
                              el {activityCorrelations.sympathetic.percentage}% de las veces estás en Simpático.
                          </p>
                      </div>
                  </div>
              )}
               {activityCorrelations.ventral && (
                  <div className="bg-green-50 p-4 rounded-xl border border-green-100 flex items-start gap-3">
                      <span className="text-2xl mt-1">☀️</span>
                      <div>
                          <p className="text-sm text-green-900">
                              Cuando estás en <span className="font-bold">{activityCorrelations.ventral.activity}</span>, 
                              el {activityCorrelations.ventral.percentage}% de las veces estás en Ventral Vagal.
                          </p>
                      </div>
                  </div>
              )}
              {!activityCorrelations.sympathetic && !activityCorrelations.ventral && (
                  <p className="text-sm text-slate-400 italic">Registra más actividades para ver correlaciones.</p>
              )}
          </div>
      </section>

      {/* Insights */}
      <section className="bg-slate-800 text-white p-6 rounded-2xl shadow-lg">
          <h3 className="font-bold text-indigo-200 mb-4 uppercase tracking-wider text-xs">Insights IA</h3>
          <ul className="space-y-3">
              {insights.map((insight, idx) => (
                  <li key={idx} className="flex gap-3 text-sm font-light">
                      <span className="text-indigo-400 font-bold">•</span>
                      {insight}
                  </li>
              ))}
              <li className="flex gap-3 text-sm font-light">
                  <span className="text-indigo-400 font-bold">•</span>
                  Has registrado <span className="font-bold text-white">{recentCheckIns.length}</span> check-ins esta semana.
              </li>
          </ul>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
              <span className="block text-3xl font-bold text-indigo-600 mb-1">{streak}</span>
              <span className="text-xs text-slate-500 uppercase font-bold">Días racha</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
              <span className="block text-3xl font-bold text-indigo-600 mb-1">
                  {checkIns.filter(c => new Date(c.fecha).getMonth() === new Date().getMonth()).length}
              </span>
              <span className="text-xs text-slate-500 uppercase font-bold">Total mes</span>
          </div>
      </div>
    </div>
  );
};

export default PatternsView;