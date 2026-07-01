// ==========================================
// CUSTOM HOOK: TOAST NOTIFICATIONS TRIGGER
// ==========================================

export function useToast() {
    const show = (message, iconName = 'info') => {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <i data-lucide="${iconName}"></i>
            <span>${message}</span>
        `;

        container.appendChild(toast);
        lucide.createIcons();

        setTimeout(() => {
            toast.classList.add('removing');
            toast.addEventListener('animationend', () => toast.remove());
        }, 4000);
    };

    return {
        show
    };
}
export const toast = useToast();
