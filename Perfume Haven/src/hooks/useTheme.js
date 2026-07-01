// ==========================================
// CUSTOM HOOK: DARK / LIGHT THEME TOGGLE
// ==========================================

import { useLocalStorage } from './useLocalStorage.js';

export function useTheme(defaultTheme = 'dark') {
    const { getValue, setValue } = useLocalStorage('ph_theme', defaultTheme);
    
    // Initial load
    const currentTheme = getValue();
    document.documentElement.setAttribute('data-theme', currentTheme);

    const toggleTheme = () => {
        const active = document.documentElement.getAttribute('data-theme');
        const next = active === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        setValue(next);
        return next;
    };

    return {
        theme: currentTheme,
        toggleTheme
    };
}
