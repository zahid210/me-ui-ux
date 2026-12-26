const ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg>',
    notes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h9l3 3v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M9 12h6"/><path d="M9 16h4"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
};

const COLLAPSE_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

export function createSidebarBadge({
                                       items = [
                                           { label: 'Resumen', icon: 'home' },
                                           { label: 'Piezas', icon: 'layers' },
                                           { label: 'Notas', icon: 'notes' },
                                           { label: 'Ajustes', icon: 'settings' }
                                       ],
                                       initialIndex = 0,
                                       initialCollapsed = false,
                                       onSelect = null
                                   } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-sidebar';
    article.setAttribute('aria-label', 'Sidebar');

    const header = document.createElement('div');
    header.className = 'badge-sidebar__header';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-sidebar__label';
    label.textContent = 'Sidebar';

    const collapseBtn = document.createElement('button');
    collapseBtn.type = 'button';
    collapseBtn.className = 'badge-sidebar__collapse';
    collapseBtn.innerHTML = COLLAPSE_SVG;

    header.append(label, collapseBtn);

    const rail = document.createElement('nav');
    rail.className = 'badge-sidebar__rail';
    rail.setAttribute('aria-label', 'Navegación lateral');

    const thumb = document.createElement('span');
    thumb.className = 'badge-sidebar__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    rail.appendChild(thumb);

    const total = Math.max(items.length, 1);
    let current = ((initialIndex % total) + total) % total;
    let isCollapsed = Boolean(initialCollapsed);
    const itemEls = [];

    function syncThumb() {
        const active = itemEls[current];
        if (!active) return;
        rail.style.setProperty('--sidebar-thumb-y', `${active.offsetTop}px`);
        rail.style.setProperty('--sidebar-thumb-h', `${active.offsetHeight}px`);
    }

    function setCollapsed(nextCollapsed) {
        isCollapsed = Boolean(nextCollapsed);
        article.classList.toggle('is-collapsed', isCollapsed);
        collapseBtn.setAttribute('aria-expanded', String(!isCollapsed));
        collapseBtn.setAttribute(
            'aria-label',
            isCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'
        );
        requestAnimationFrame(syncThumb);
    }

    function setActive(index, { focus = false } = {}) {
        current = ((index % total) + total) % total;
        itemEls.forEach((btn, idx) => {
            const isCurrent = idx === current;
            btn.setAttribute('aria-current', isCurrent ? 'page' : 'false');
            btn.tabIndex = isCurrent ? 0 : -1;
        });
        requestAnimationFrame(syncThumb);
        if (focus && itemEls[current]) {
            itemEls[current].focus();
        }
        if (typeof onSelect === 'function') {
            onSelect(items[current], current);
        }
    }

    collapseBtn.addEventListener('click', () => setCollapsed(!isCollapsed));

    items.forEach((entry, idx) => {
        const text = typeof entry === 'string' ? entry : entry.label;
        const iconKey = typeof entry === 'string' ? 'layers' : entry.icon;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-sidebar__item';
        btn.dataset.tooltip = text;
        btn.setAttribute('aria-current', idx === current ? 'page' : 'false');
        btn.tabIndex = idx === current ? 0 : -1;

        const icon = document.createElement('span');
        icon.className = 'badge-sidebar__icon';
        icon.innerHTML = ICONS[iconKey] || ICONS.layers;

        const span = document.createElement('span');
        span.className = 'badge-sidebar__text';
        span.textContent = text;

        btn.append(icon, span);

        btn.addEventListener('click', () => setActive(idx, { focus: true }));
        btn.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActive(current + 1, { focus: true });
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActive(current - 1, { focus: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                setActive(0, { focus: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                setActive(total - 1, { focus: true });
            } else if (event.key === 'Escape' && isCollapsed) {
                event.preventDefault();
                setCollapsed(false);
            }
        });

        itemEls.push(btn);
        rail.appendChild(btn);
    });

    setCollapsed(isCollapsed);
    requestAnimationFrame(syncThumb);
    window.addEventListener('resize', syncThumb);

    article.append(header, rail);
    return article;
}
