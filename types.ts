export enum NervousState {
  VENTRAL = 'ventral',
  SYMPATHETIC = 'simpatico',
  DORSAL = 'dorsal',
}

export type TimeOfDay = 'mañana' | 'tarde' | 'noche';

export interface CheckIn {
  id: number;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:MM
  momento: TimeOfDay;
  estado: NervousState;
  intensidad: number;
  nota: string;
  actividades: string[];
}

export interface DaySummary {
  date: string; // YYYY-MM-DD
  mañana?: CheckIn;
  tarde?: CheckIn;
  noche?: CheckIn;
}

export interface StateConfig {
  id: NervousState;
  label: string;
  subLabel: string;
  icon: string;
  color: string;
  borderColor: string;
  bgColor: string;
  textColor: string;
}
