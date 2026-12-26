import { createChipsBadge } from './chips.js';
import { createSliderBadge } from './slider.js';

let backdropEl = null;
let panelEl = null;
let lastTrigger = null;
let onPrimaryCallback = null;

function getFocusableElements(container) {
    return Array.from(
        container.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
    );
}

function closeDrawer() {
    if (!backdropEl) return;
    backdropEl.classList.remove('is-open');
    backdropEl.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', handleKeydown);
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
    }
    lastTrigger = null;
    onPrimaryCallback = null;
}

function handleKeydown(event) {
    if (!backdropEl?.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
        return;
    }

    if (event.key === 'Tab' && panelEl) {
        const focusables = getFocusableElements(panelEl);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
}

function ensureSheetHost() {
    if (backdropEl) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'ui-sheet-backdrop is-side';
    backdrop.setAttribute('aria-hidden', 'true');

    const panel = document.createElement('aside');
    panel.className = 'ui-sheet-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');

    const titleId = `sheet-title-${Math.random().toString(36).slice(2, 8)}`;
    panel.setAttribute('aria-labelledby', titleId);

    const handle = document.createElement('div');
    handle.className = 'ui-sheet__handle';
    handle.setAttribute('aria-hidden', 'true');

    const header = document.createElement('div');
    header.className = 'ui-sheet__header';

    const titles = document.createElement('div');
    titles.className = 'ui-sheet__titles';

    const titleEl = document.createElement('h2');
    titleEl.id = titleId;
    titleEl.className = 'ui-sheet__title';

    const subtitleEl = document.createElement('p');
    subtitleEl.className = 'ui-sheet__subtitle';

    titles.append(titleEl, subtitleEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ui-sheet__close';
    closeBtn.setAttribute('aria-label', 'Cerrar panel');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeDrawer);

    header.append(titles, closeBtn);

    const body = document.createElement('div');
    body.className = 'ui-sheet__body';

    const footer = document.createElement('div');
    footer.className = 'ui-sheet__footer';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'ui-sheet__action ui-sheet__action--ghost';
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.addEventListener('click', closeDrawer);

    const primaryBtn = document.createElement('button');
    primaryBtn.type = 'button';
    primaryBtn.className = 'ui-sheet__action ui-sheet__action--primary';
    primaryBtn.textContent = 'Aplicar';
    primaryBtn.addEventListener('click', () => {
        const cb = onPrimaryCallback;
        closeDrawer();
        if (typeof cb === 'function') cb();
    });

    footer.append(cancelBtn, primaryBtn);
    panel.append(handle, header, body, footer);
    backdrop.appendChild(panel);

    backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
            closeDrawer();
        }
    });

    document.body.appendChild(backdrop);
    backdropEl = backdrop;
    panelEl = panel;
}

export function openDrawer({
                               title = 'Filtros del catálogo',
                               subtitle = 'Panel reutilizable con composición de piezas.',
                               side = 'right', // 'right' | 'bottom'
                               content = null,
                               primaryLabel = 'Aplicar filtros',
                               triggerEl = null,
                               onPrimary = null
                           } = {}) {
    ensureSheetHost();
    lastTrigger = triggerEl;
    onPrimaryCallback = onPrimary;

    backdropEl.classList.toggle('is-bottom', side === 'bottom');
    backdropEl.classList.toggle('is-side', side !== 'bottom');

    panelEl.querySelector('.ui-sheet__title').textContent = title;
    panelEl.querySelector('.ui-sheet__subtitle').textContent = subtitle;
    panelEl.querySelector('.ui-sheet__action--primary').textContent = primaryLabel;

    const body = panelEl.querySelector('.ui-sheet__body');
    body.replaceChildren();

    if (content instanceof Node) {
        body.appendChild(content);
    } else if (Array.isArray(content)) {
        content.forEach((node) => {
            if (node instanceof Node) body.appendChild(node);
        });
    }

    backdropEl.setAttribute('aria-hidden', 'false');
    void panelEl.offsetWidth;
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            backdropEl.classList.add('is-open');
            const focusables = getFocusableElements(panelEl);
            if (focusables[0]) focusables[0].focus();
        });
    });

    document.addEventListener('keydown', handleKeydown);
}

export function createDrawerBadge({
                                      labelText = 'Drawer / Sheet',
                                      onApply = null
                                  } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-drawer';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-drawer__label';
    label.textContent = labelText;

    const triggers = document.createElement('div');
    triggers.className = 'badge-drawer__triggers';

    const sideBtn = document.createElement('button');
    sideBtn.type = 'button';
    sideBtn.className = 'badge-drawer__trigger';
    sideBtn.textContent = 'Lateral';

    const bottomBtn = document.createElement('button');
    bottomBtn.type = 'button';
    bottomBtn.className = 'badge-drawer__trigger';
    bottomBtn.textContent = 'Bottom Sheet';

    function buildFilterDemoContent() {
        return [
            createChipsBadge({
                labelText: 'Categorías',
                filters: ['Comercio', 'Control', 'Datos', 'Overlay'],
                initialSelected: ['Comercio', 'Overlay'],
                tags: ['Glass', 'A11y'],
                statuses: []
            }),
            createSliderBadge({
                labelText: 'Presupuesto',
                initialSingle: 80,
                initialRange: [120, 680]
            })
        ];
    }

    sideBtn.addEventListener('click', () => {
        openDrawer({
            title: 'Filtros laterales',
            subtitle: 'Drawer reutilizable para filtros, detalles o ajustes.',
            side: 'right',
            content: buildFilterDemoContent(),
            primaryLabel: 'Aplicar filtros',
            triggerEl: sideBtn,
            onPrimary: () => {
                if (typeof onApply === 'function') onApply('Lateral');
            }
        });
    });

    bottomBtn.addEventListener('click', () => {
        openDrawer({
            title: 'Hoja inferior',
            subtitle: 'Sheet ergonómico ideal para pantallas táctiles.',
            side: 'bottom',
            content: buildFilterDemoContent(),
            primaryLabel: 'Confirmar',
            triggerEl: bottomBtn,
            onPrimary: () => {
                if (typeof onApply === 'function') onApply('Bottom Sheet');
            }
        });
    });

    triggers.append(sideBtn, bottomBtn);
    article.append(label, triggers);
    return article;
}
