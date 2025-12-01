import { NervousState, StateConfig } from './types';

export const STATE_CONFIGS: Record<NervousState, StateConfig> = {
  [NervousState.VENTRAL]: {
    id: NervousState.VENTRAL,
    label: 'Ventral Vagal',
    subLabel: 'Calmado, conectado, presente',
    icon: '☀️',
    color: '#48bb78',
    borderColor: 'border-green-500',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
  },
  [NervousState.SYMPATHETIC]: {
    id: NervousState.SYMPATHETIC,
    label: 'Simpático',
    subLabel: 'Acelerado, ansioso, alerta',
    icon: '⚡',
    color: '#ed8936',
    borderColor: 'border-orange-500',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-800',
  },
  [NervousState.DORSAL]: {
    id: NervousState.DORSAL,
    label: 'Dorsal Vagal',
    subLabel: 'Apagado, sin energía, desconectado',
    icon: '🌑',
    color: '#718096',
    borderColor: 'border-slate-500',
    bgColor: 'bg-slate-200',
    textColor: 'text-slate-800',
  },
};

export const ACTIVITIES = [
  'Trabajo',
  'Familia',
  'Descanso',
  'Ejercicio',
  'Redes sociales',
  'Conversación',
  'Solo/a',
  'Comiendo',
  'Otro',
];

export const STORAGE_KEY = 'neurocheck_data';
