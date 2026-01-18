export type PerspectiveType = 'time' | 'goal' | 'scale';

export type ComputationType =
  | 'days_this_year'
  | 'years_lived'
  | 'weeks_this_year'
  | 'manual';

export interface PerspectiveComputation {
  type: ComputationType;
  birth_year?: number;
  expected_lifespan?: number;
  start_date?: string;
  target_value?: number;
  current_value?: number;
}

export interface Perspective {
  id: string;
  user_id: string | null;
  type: PerspectiveType;
  title: string;
  subtitle?: string;
  description?: string;
  total: number;
  filled: number;
  computation?: PerspectiveComputation;
  color_filled: string;
  color_empty: string;
  is_builtin: boolean;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  birth_year: number;
  expected_lifespan: number;
  theme: 'light' | 'dark' | 'system';
  haptics_enabled: boolean;
  created_at: string;
  updated_at: string;
}
