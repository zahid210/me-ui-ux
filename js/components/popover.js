const ACTION_ICONS = {
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5"/><path d="M9 4h6l1 6 3 2v2H5v-2l3-2 1-6z"/></svg>',
    export: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M4 19h16"/></svg>',
    reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>'
};

const DEFAULT_ACTIONS = [
    { id: 'duplicate', label: 'Duplicar pieza', icon: 'copy', shortcut: '⌘D' },
    { id: 'pin', label: 'Fijar al inicio', icon: 'pin', shortcut: 'P' },
    { id: 'export', label: 'Copiar tokens', icon: 'export', shortcut: '⌘C' },
    { type: 'divider' },
    { id: 'reset', label: 'Restablecer', icon: 'reset', danger: true }
];

export function createPopoverBadge({
                                       labelText = 'Tooltip & Popover',
                                       actions = DEFAULT_ACTIONS,
                                       onAction = null
                                   } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-popover';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-popover__label';
    label.textContent = labelText;

    const bar = document.createElement('div');
    bar.className = 'badge-popover__bar';

    // 1. Disparadores con Tooltip accesible
    const tipsWrap = document.createElement('div');
    tipsWrap.className = 'badge-popover__tips';

    const tooltips = [
        { glyph: '?', label: 'Información', text: 'Vidrio translúcido sin bordes duros' },
        { glyph: '⌘', label: 'Atajo rápido', text: 'Pulsa ⌘K para abrir la paleta' }
    ];

    tooltips.forEach((entry) => {
        const tipId = `tip-${Math.random().toString(36).slice(2, 8)}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-popover__tip-btn';
        btn.setAttribute('aria-label', entry.label);
        btn.setAttribute('aria-describedby', tipId);

        const glyph = document.createElement('span');
        glyph.setAttribute('aria-hidden', 'true');
        glyph.textContent = entry.glyph;

        const bubble = document.createElement('span');
        bubble.id = tipId;
        bubble.className = 'badge-popover__tooltip';
        bubble.setAttribute('role', 'tooltip');
        bubble.textContent = entry.text;

        btn.append(glyph, bubble);
        tipsWrap.appendChild(btn);
    });

    // 2. Popover Menú de acciones
    const menuWrap = document.createElement('div');
    menuWrap.className = 'badge-popover__menu-wrap';

    const menuId = `popover-menu-${Math.random().toString(36).slice(2, 8)}`;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'badge-popover__trigger';
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menuId);

    const triggerText = document.createElement('span');
    triggerText.textContent = 'Acciones';

    const dots = document.createElement('span');
    dots.className = 'badge-popover__dots';
    dots.setAttribute('aria-hidden', 'true');
    dots.textContent = '⋯';

    trigger.append(triggerText, dots);

    const panel = document.createElement('div');
    panel.id = menuId;
    panel.className = 'badge-popover__panel';
    panel.setAttribute('role', 'menu');
    panel.setAttribute('aria-label', 'Menú de acciones');

    let isOpen = false;
    const itemEls = [];

    function handleOutside(event) {
        if (!article.contains(event.target)) {
            closeMenu({ restoreFocus: false });
        }
    }

    function openMenu() {
        if (isOpen) return;
        isOpen = true;
        article.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        document.addEventListener('pointerdown', handleOutside);
        requestAnimationFrame(() => {
            if (itemEls[0]) itemEls[0].focus();
        });
    }

    function closeMenu({ restoreFocus = true } = {}) {
        if (!isOpen) return;
        isOpen = false;
        article.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        document.removeEventListener('pointerdown', handleOutside);
        if (restoreFocus) trigger.focus();
    }

    trigger.addEventListener('click', () => {
        if (isOpen) {
            closeMenu({ restoreFocus: true });
        } else {
            openMenu();
        }
    });

    trigger.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openMenu();
        } else if (event.key === 'Escape' && isOpen) {
            event.preventDefault();
            closeMenu({ restoreFocus: true });
        }
    });

    actions.forEach((entry) => {
        if (entry.type === 'divider') {
            const divider = document.createElement('div');
            divider.className = 'badge-popover__divider';
            divider.setAttribute('role', 'separator');
            panel.appendChild(divider);
            return;
        }

        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'badge-popover__item';
        if (entry.danger) item.classList.add('badge-popover__item--danger');
        item.setAttribute('role', 'menuitem');

        const left = document.createElement('span');
        left.className = 'badge-popover__item-left';

        const icon = document.createElement('span');
        icon.className = 'badge-popover__item-icon';
        icon.innerHTML = ACTION_ICONS[entry.icon] || ACTION_ICONS.copy;

        const text = document.createElement('span');
        text.textContent = entry.label;

        left.append(icon, text);
        item.appendChild(left);

        if (entry.shortcut) {
            const kbd = document.createElement('span');
            kbd.className = 'badge-popover__kbd';
            kbd.textContent = entry.shortcut;
            item.appendChild(kbd);
        }

        const myIdx = itemEls.length;
        item.addEventListener('click', () => {
            closeMenu({ restoreFocus: true });
            if (typeof onAction === 'function') {
                onAction(entry);
            }
        });

        item.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                itemEls[(myIdx + 1) % itemEls.length].focus();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                itemEls[(myIdx - 1 + itemEls.length) % itemEls.length].focus();
            } else if (event.key === 'Home') {
                event.preventDefault();
                itemEls[0].focus();
            } else if (event.key === 'End') {
                event.preventDefault();
                itemEls[itemEls.length - 1].focus();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                closeMenu({ restoreFocus: true });
            }
        });

        itemEls.push(item);
        panel.appendChild(item);
    });

    menuWrap.append(trigger, panel);
    bar.append(tipsWrap, menuWrap);
    article.append(label, bar);
    return article;
}
