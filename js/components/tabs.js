const DEFAULT_TABS = [
    {
        label: 'Resumen',
        title: 'Superficie líquida',
        meta: '22px blur',
        desc: 'Capas translúcidas sin bordes duros, definidas por luz especular y contraste tipográfico.'
    },
    {
        label: 'Física',
        title: 'Curvas elásticas',
        meta: '0.38s',
        desc: 'El indicador responde con resorte suave y desaceleración limpia al cambiar de vista.'
    },
    {
        label: 'Teclado',
        title: 'Navegación ARIA',
        meta: '← →',
        desc: 'Control completo con flechas, Home y End respetando foco visible y reducción de movimiento.'
    }
];

export function createTabsBadge({
                                    labelText = 'Tabs',
                                    tabs = DEFAULT_TABS,
                                    initialIndex = 0,
                                    onChange = null
                                } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-tabs';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-tabs__label';
    label.textContent = labelText;

    const uid = Math.random().toString(36).slice(2, 8);

    const tablist = document.createElement('div');
    tablist.className = 'badge-tabs__list';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', 'Pestañas de vista');

    const thumb = document.createElement('span');
    thumb.className = 'badge-tabs__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    tablist.appendChild(thumb);

    const panelsWrap = document.createElement('div');
    panelsWrap.className = 'badge-tabs__panels';

    const total = Math.max(tabs.length, 1);
    let current = ((initialIndex % total) + total) % total;
    const tabEls = [];
    const panelEls = [];

    function syncThumb() {
        const active = tabEls[current];
        if (!active) return;
        tablist.style.setProperty('--tabs-thumb-x', `${active.offsetLeft}px`);
        tablist.style.setProperty('--tabs-thumb-w', `${active.offsetWidth}px`);
    }

    function setActive(index, { focus = false, emit = true } = {}) {
        current = ((index % total) + total) % total;

        tabEls.forEach((btn, idx) => {
            const selected = idx === current;
            btn.setAttribute('aria-selected', String(selected));
            btn.tabIndex = selected ? 0 : -1;
        });

        panelEls.forEach((panel, idx) => {
            const active = idx === current;
            panel.classList.toggle('is-active', active);
            panel.setAttribute('aria-hidden', String(!active));
        });

        requestAnimationFrame(syncThumb);

        if (focus && tabEls[current]) {
            tabEls[current].focus();
        }

        if (emit && typeof onChange === 'function') {
            onChange(tabs[current], current);
        }
    }

    tabs.forEach((entry, idx) => {
        const tabId = `tabs-${uid}-t-${idx}`;
        const panelId = `tabs-${uid}-p-${idx}`;

        const btn = document.createElement('button');
        btn.id = tabId;
        btn.type = 'button';
        btn.className = 'badge-tabs__tab';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-controls', panelId);
        btn.setAttribute('aria-selected', String(idx === current));
        btn.tabIndex = idx === current ? 0 : -1;
        btn.textContent = entry.label;

        btn.addEventListener('click', () => setActive(idx, { focus: true, emit: true }));
        btn.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                setActive(current + 1, { focus: true, emit: true });
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                setActive(current - 1, { focus: true, emit: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                setActive(0, { focus: true, emit: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                setActive(total - 1, { focus: true, emit: true });
            }
        });

        tabEls.push(btn);
        tablist.appendChild(btn);

        const panel = document.createElement('div');
        panel.id = panelId;
        panel.className = 'badge-tabs__panel';
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tabId);
        panel.classList.toggle('is-active', idx === current);
        panel.setAttribute('aria-hidden', String(idx !== current));

        const top = document.createElement('div');
        top.className = 'badge-tabs__panel-top';

        const title = document.createElement('span');
        title.className = 'badge-tabs__panel-title';
        title.textContent = entry.title;

        top.appendChild(title);

        if (entry.meta) {
            const meta = document.createElement('span');
            meta.className = 'badge-tabs__panel-meta';
            meta.textContent = entry.meta;
            top.appendChild(meta);
        }

        const desc = document.createElement('p');
        desc.className = 'badge-tabs__panel-desc';
        desc.textContent = entry.desc;

        panel.append(top, desc);
        panelEls.push(panel);
        panelsWrap.appendChild(panel);
    });

    requestAnimationFrame(() => {
        syncThumb();
        requestAnimationFrame(() => tablist.classList.add('is-ready'));
    });
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncThumb).observe(tablist);
    }
    window.addEventListener('resize', syncThumb);

    article.append(label, tablist, panelsWrap);
    return article;
}
