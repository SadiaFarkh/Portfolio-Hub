// ==========================================
// CUSTOM HOOK: INFINITE SCROLL DETECTION
// ==========================================

export function useInfiniteScroll(onNearBottom, threshold = 100) {
    let active = true;

    const handleScroll = () => {
        if (!active) return;

        const totalHeight = document.documentElement.scrollHeight;
        const scrolled = window.innerHeight + window.scrollY;

        if (totalHeight - scrolled <= threshold) {
            if (onNearBottom) onNearBottom();
        }
    };

    const start = () => {
        window.addEventListener('scroll', handleScroll);
    };

    const stop = () => {
        window.removeEventListener('scroll', handleScroll);
    };

    const pause = () => {
        active = false;
    };

    const resume = () => {
        active = true;
    };

    return {
        start,
        stop,
        pause,
        resume
    };
}
