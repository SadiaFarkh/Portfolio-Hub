// ==========================================
// CUSTOM HOOK: OFFLINE STATE TRACKING
// ==========================================

export function useOffline(onStatusChange) {
    const handleOnline = () => {
        if (onStatusChange) onStatusChange(true);
    };

    const handleOffline = () => {
        if (onStatusChange) onStatusChange(false);
    };

    // Attach listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial status
    const isOnline = navigator.onLine;

    // Return unsubscribe function
    return {
        isOnline,
        unsubscribe: () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        }
    };
}
