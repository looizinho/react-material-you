import { useLayoutEffect, useState } from 'react';
import { ThemeMode } from '../types/ThemeMode';

export const THEME_MODE_KEY = 'ThemeModeKey';
const PREFERS_DARK_QUERY = '(prefers-color-scheme: dark)';

const isThemeMode = (value: unknown): value is ThemeMode => value === 'light' || value === 'dark';

const readStoredThemeMode = (): ThemeMode | null => {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const storedValue = window.localStorage.getItem(THEME_MODE_KEY);

        if (!storedValue) {
            return null;
        }

        const parsedValue = JSON.parse(storedValue);

        if (isThemeMode(parsedValue)) {
            return parsedValue;
        }

        window.localStorage.removeItem(THEME_MODE_KEY);
    } catch (_error) {
        window.localStorage.removeItem(THEME_MODE_KEY);
    }

    return null;
};

const getSystemThemeMode = (): ThemeMode => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return 'light';
    }

    return window.matchMedia(PREFERS_DARK_QUERY).matches ? 'dark' : 'light';
};

export const useThemeMode = () => {

    const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
        const storedMode = readStoredThemeMode();
        return storedMode ?? getSystemThemeMode();
    });

    useLayoutEffect(() => {
        const storedMode = readStoredThemeMode();

        if (storedMode) {
            setThemeModeState(storedMode);
        }

        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return;
        }

        const mediaQuery = window.matchMedia(PREFERS_DARK_QUERY);

        const handlePreferenceChange = (event: MediaQueryListEvent) => {
            if (readStoredThemeMode()) {
                return;
            }

            setThemeModeState(event.matches ? 'dark' : 'light');
        };

        if (typeof mediaQuery.addEventListener === 'function') {
            mediaQuery.addEventListener('change', handlePreferenceChange);
            return () => mediaQuery.removeEventListener('change', handlePreferenceChange);
        }

        mediaQuery.addListener(handlePreferenceChange);
        return () => mediaQuery.removeListener(handlePreferenceChange);
    }, []);

    const setThemeMode = (mode: ThemeMode, options?: { persist?: boolean }) => {
        if (options?.persist === false) {
            if (typeof window !== 'undefined') {
                window.localStorage.removeItem(THEME_MODE_KEY);
                setThemeModeState(getSystemThemeMode());
            }
            return;
        }

        setThemeModeState(mode);

        if (typeof window !== 'undefined') {
            window.localStorage.setItem(THEME_MODE_KEY, JSON.stringify(mode));
        }
    };

    const toggleTheme = () => {
        const value = themeMode === 'light' ? 'dark' : 'light';
        setThemeMode(value);
    };

    return [themeMode, toggleTheme, setThemeMode] as const;
}
