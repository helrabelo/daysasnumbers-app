import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { UserSettings } from '../types/perspective';

interface UserSettingsContextType {
  settings: UserSettings | null;
  loading: boolean;
  updateSettings: (updates: Partial<Pick<UserSettings, 'birth_year' | 'expected_lifespan' | 'theme' | 'haptics_enabled'>>) => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const defaultSettings: Omit<UserSettings, 'id' | 'user_id' | 'created_at' | 'updated_at'> = {
  birth_year: 1990,
  expected_lifespan: 80,
  theme: 'dark',
  haptics_enabled: true,
};

const UserSettingsContext = createContext<UserSettingsContextType | undefined>(undefined);

export function UserSettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    if (!user) {
      setSettings(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No settings found, create default ones
          const { data: newData, error: insertError } = await supabase
            .from('user_settings')
            .insert({ user_id: user.id })
            .select()
            .single();

          if (!insertError && newData) {
            setSettings(newData as UserSettings);
          }
        }
      } else if (data) {
        setSettings(data as UserSettings);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = async (
    updates: Partial<Pick<UserSettings, 'birth_year' | 'expected_lifespan' | 'theme' | 'haptics_enabled'>>
  ) => {
    if (!user || !settings) {
      throw new Error('Must be signed in to update settings');
    }

    const { data, error } = await supabase
      .from('user_settings')
      .update(updates)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    if (data) {
      setSettings(data as UserSettings);
    }
  };

  const refreshSettings = async () => {
    setLoading(true);
    await fetchSettings();
  };

  return (
    <UserSettingsContext.Provider
      value={{
        settings,
        loading,
        updateSettings,
        refreshSettings,
      }}
    >
      {children}
    </UserSettingsContext.Provider>
  );
}

export function useUserSettings() {
  const context = useContext(UserSettingsContext);
  if (!context) {
    throw new Error('useUserSettings must be used within a UserSettingsProvider');
  }
  return context;
}

export function useSettingsValue() {
  const { settings } = useUserSettings();
  return {
    birth_year: settings?.birth_year ?? defaultSettings.birth_year,
    expected_lifespan: settings?.expected_lifespan ?? defaultSettings.expected_lifespan,
    theme: settings?.theme ?? defaultSettings.theme,
    haptics_enabled: settings?.haptics_enabled ?? defaultSettings.haptics_enabled,
  };
}
