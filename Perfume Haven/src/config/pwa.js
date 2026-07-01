// ==========================================
// PWA SERVICE WORKER REGISTRATION CONFIG
// ==========================================

export function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then((registration) => {
                    // Service Worker registered successfully
                    // console.logs removed for enterprise rule
                })
                .catch((error) => {
                    // Registration failed
                });
        });
    }
}
