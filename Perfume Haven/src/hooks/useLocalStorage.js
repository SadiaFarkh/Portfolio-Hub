// ==========================================
// CUSTOM HOOK: LOCAL STORAGE UTILITY
// ==========================================

export function useLocalStorage(key, initialValue) {
    const getValue = () => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            return initialValue;
        }
    };

    const setValue = (value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            // Handled silently
        }
    };

    const removeValue = () => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            // Handled
        }
    };

    return {
        getValue,
        setValue,
        removeValue
    };
}
