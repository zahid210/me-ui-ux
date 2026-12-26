const ALERT_ICONS = {
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    success: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>',
    warning: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4L3 20h18L12 4z"/><path d="M12 10v4"/><path d="M12 17h.01"/></svg>',
    error: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6"/><path d="M9 9l6 6"/></svg>'
};

const DEFAULT_ALERTS = [
    {
        id: 'sync',
        tone: 'success',
        title: 'Tokens sincronizados',
        desc: 'Todas las variables de luz y tipografía están al día.'
    },
    {
        id: 'quota',
        tone: 'warning',
        title: 'Revisión pendiente',
        desc: 'Hay 2 componentes nuevos esperando validación visual.'
    },
    {
        id: 'offline',
        tone: 'error',
        title: 'Conexión interrumpida',
        desc: 'Tus cambios se guardarán localmente hasta reconectar.'
    }
];

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createAlertBadge({
                                     labelText = 'Alert',
                                     alerts = DEFAULT_ALERTS,
                                     onDismiss = null
                                 } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-alert';
    article.setAttribute('aria-label', labelText);

    const head = document.createElement('div');
    head.className = 'badge-alert__head';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-alert__label';
    label.textContent = labelText;

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'badge-alert__restore is-hidden';
    restoreBtn.textContent = 'Restaurar';
    restoreBtn.tabIndex = -1;

    head.append(label, restoreBtn);

    const stack = document.createElement('div');
    stack.className = 'badge-alert__stack';

    let visibleIds = new Set(alerts.map((a) => a.id));

    function syncRestore() {
        const allVisible = visibleIds.size === alerts.length;
        restoreBtn.classList.toggle('is-hidden', allVisible);
        restoreBtn.tabIndex = allVisible ? -1 : 0;
    }

    function renderAlerts({ animateEnter = false } = {}) {
        stack.replaceChildren();
        syncRestore();

        alerts.forEach((entry, idx) => {
            if (!visibleIds.has(entry.id)) return;

            const tone = entry.tone || 'info';
            const banner = document.createElement('div');
            banner.className = `badge-alert__banner badge-alert__banner--${tone}`;
            if (animateEnter) {
                banner.classList.add('is-entering');
                banner.style.animationDelay = `${idx * 45}ms`;
            }
            banner.setAttribute('role', tone === 'error' || tone === 'warning' ? 'alert' : 'status');

            const icon = document.createElement('span');
            icon.className = 'badge-alert__icon';
            icon.innerHTML = ALERT_ICONS[tone] || ALERT_ICONS.info;

            const body = document.createElement('div');
            body.className = 'badge-alert__body';

            const title = document.createElement('span');
            title.className = 'badge-alert__title';
            title.textContent = entry.title;

            const desc = document.createElement('p');
            desc.className = 'badge-alert__desc';
            desc.textContent = entry.desc;

            body.append(title, desc);

            const closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.className = 'badge-alert__close';
            closeBtn.setAttribute('aria-label', `Cerrar aviso: ${entry.title}`);
            closeBtn.textContent = '×';

            closeBtn.addEventListener('click', () => {
                if (banner.classList.contains('is-dismissing') || banner.classList.contains('is-collapsing')) return;
                visibleIds.delete(entry.id);
                syncRestore();

                if (typeof onDismiss === 'function') {
                    onDismiss(entry);
                }

                if (prefersReducedMotion()) {
                    banner.remove();
                    return;
                }

                const height = banner.getBoundingClientRect().height;
                banner.classList.add('is-dismissing');

                let collapseStarted = false;
                const startCollapse = () => {
                    if (collapseStarted) return;
                    collapseStarted = true;

                    banner.style.setProperty('--alert-h', `${height}px`);
                    banner.classList.add('is-collapsing');
                    requestAnimationFrame(() => banner.classList.add('is-collapsed'));

                    let finished = false;
                    const finish = () => {
                        if (finished) return;
                        finished = true;
                        banner.remove();
                    };
                    banner.addEventListener('transitionend', finish, { once: true });
                    setTimeout(finish, 300);
                };

                banner.addEventListener('transitionend', startCollapse, { once: true });
                setTimeout(startCollapse, 260);
            });

            banner.append(icon, body, closeBtn);
            stack.appendChild(banner);
        });
    }

    restoreBtn.addEventListener('click', () => {
        visibleIds = new Set(alerts.map((a) => a.id));
        renderAlerts({ animateEnter: true });
    });

    renderAlerts({ animateEnter: false });
    article.append(head, stack);
    return article;
}
