const SEARCH_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';

const CMD_ICONS = {
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z"/></svg>',
    modal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 8H7"/></svg>',
    table: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 4v16"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
};

const DEFAULT_COMMANDS = [
    { id: 'open-modal', group: 'Acciones', label: 'Abrir modal de confirmación', icon: 'modal', shortcut: 'M' },
    { id: 'open-cart', group: 'Acciones', label: 'Abrir carrito lateral', icon: 'cart', shortcut: 'C' },
    { id: 'copy-ink', group: 'Tokens', label: 'Copiar token --ink (#1D1D1F)', icon: 'copy', shortcut: 'T' },
    { id: 'jump-table', group: 'Navegación', label: 'Ir a Data Table', icon: 'table', shortcut: 'G D' },
    { id: 'jump-slider', group: 'Navegación', label: 'Ir a Range Slider', icon: 'spark', shortcut: 'G S' }
];

let backdropEl = null;
let dialogEl = null;
let inputEl = null;
let listEl = null;
let lastTrigger = null;
let currentCommands = DEFAULT_COMMANDS;
let onExecuteCallback = null;
let filteredCommands = [];
let activeIndex = 0;
let shortcutBound = false;

function closePalette({ restoreFocus = true } = {}) {
    if (!backdropEl) return;
    backdropEl.classList.remove('is-open');
    backdropEl.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', handleOpenKeydown);
    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
    }
    lastTrigger = null;
}

function executeCommand(cmd) {
    if (!cmd) return;
    const cb = onExecuteCallback;
    closePalette({ restoreFocus: false });
    if (typeof cmd.action === 'function') {
        cmd.action();
    }
    if (typeof cb === 'function') {
        cb(cmd);
    }
}

function syncActiveItem() {
    const items = Array.from(listEl.querySelectorAll('.cmd-dialog__item'));
    items.forEach((btn, idx) => {
        const isActive = idx === activeIndex;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
        if (isActive) {
            btn.scrollIntoView({ block: 'nearest' });
        }
    });
}

function renderCommands() {
    const query = inputEl.value.trim().toLowerCase();
    filteredCommands = query
        ? currentCommands.filter(
            (cmd) =>
                cmd.label.toLowerCase().includes(query) ||
                (cmd.group || '').toLowerCase().includes(query)
        )
        : [...currentCommands];

    activeIndex = filteredCommands.length ? 0 : -1;
    listEl.replaceChildren();

    if (!filteredCommands.length) {
        const empty = document.createElement('div');
        empty.className = 'cmd-dialog__empty';
        empty.textContent = `Sin comandos para "${inputEl.value.trim()}"`;
        listEl.appendChild(empty);
        return;
    }

    const groups = new Map();
    filteredCommands.forEach((cmd) => {
        const groupName = cmd.group || 'General';
        if (!groups.has(groupName)) groups.set(groupName, []);
        groups.get(groupName).push(cmd);
    });

    let flatIdx = 0;
    groups.forEach((entries, groupName) => {
        const heading = document.createElement('div');
        heading.className = 'cmd-dialog__group-title';
        heading.textContent = groupName;
        listEl.appendChild(heading);

        entries.forEach((cmd) => {
            const idx = flatIdx;
            flatIdx += 1;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cmd-dialog__item';
            btn.setAttribute('role', 'option');
            btn.setAttribute('aria-selected', String(idx === activeIndex));
            if (idx === activeIndex) btn.classList.add('is-active');

            const main = document.createElement('span');
            main.className = 'cmd-dialog__item-main';

            const icon = document.createElement('span');
            icon.className = 'cmd-dialog__item-icon';
            icon.innerHTML = CMD_ICONS[cmd.icon] || CMD_ICONS.spark;

            const text = document.createElement('span');
            text.textContent = cmd.label;

            main.append(icon, text);
            btn.appendChild(main);

            if (cmd.shortcut) {
                const kbd = document.createElement('span');
                kbd.className = 'cmd-dialog__item-shortcut';
                kbd.textContent = cmd.shortcut;
                btn.appendChild(kbd);
            }

            btn.addEventListener('pointerenter', () => {
                activeIndex = idx;
                syncActiveItem();
            });

            btn.addEventListener('click', () => executeCommand(cmd));
            listEl.appendChild(btn);
        });
    });
}

function getFocusableElements(container) {
    return Array.from(
        container.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
    );
}

function handleOpenKeydown(event) {
    if (!backdropEl?.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
        event.preventDefault();
        closePalette({ restoreFocus: true });
        return;
    }

    if (event.key === 'Tab' && dialogEl) {
        const focusables = getFocusableElements(dialogEl);
        if (focusables.length) {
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
        return;
    }

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (filteredCommands.length) {
            activeIndex = (activeIndex + 1) % filteredCommands.length;
            syncActiveItem();
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (filteredCommands.length) {
            activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
            syncActiveItem();
        }
    } else if (event.key === 'Enter') {
        if (activeIndex >= 0 && filteredCommands[activeIndex]) {
            event.preventDefault();
            executeCommand(filteredCommands[activeIndex]);
        }
    }
}

function ensurePaletteHost() {
    if (backdropEl) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'cmd-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const dialog = document.createElement('div');
    dialog.className = 'cmd-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', 'Paleta de comandos');

    const searchRow = document.createElement('div');
    searchRow.className = 'cmd-dialog__search';

    const icon = document.createElement('span');
    icon.className = 'cmd-dialog__search-icon';
    icon.innerHTML = SEARCH_SVG;

    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'cmd-dialog__input';
    input.placeholder = 'Escribe un comando o busca una pieza…';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'Buscar comandos');

    const escBtn = document.createElement('button');
    escBtn.type = 'button';
    escBtn.className = 'cmd-dialog__esc';
    escBtn.textContent = 'ESC';
    escBtn.addEventListener('click', () => closePalette({ restoreFocus: true }));

    searchRow.append(icon, input, escBtn);

    const list = document.createElement('div');
    list.className = 'cmd-dialog__list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Comandos disponibles');

    const footer = document.createElement('div');
    footer.className = 'cmd-dialog__footer';
    footer.innerHTML = '<span>↑↓ navegar · ↵ ejecutar</span><span>⌘K</span>';

    dialog.append(searchRow, list, footer);
    backdrop.appendChild(dialog);

    input.addEventListener('input', renderCommands);
    backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
            closePalette({ restoreFocus: true });
        }
    });

    document.body.appendChild(backdrop);
    backdropEl = backdrop;
    dialogEl = dialog;
    inputEl = input;
    listEl = list;
}

export function openCommandPalette({
                                       commands = DEFAULT_COMMANDS,
                                       triggerEl = null,
                                       onExecute = null
                                   } = {}) {
    ensurePaletteHost();
    currentCommands = commands;
    onExecuteCallback = onExecute;
    lastTrigger = triggerEl;

    inputEl.value = '';
    renderCommands();

    backdropEl.setAttribute('aria-hidden', 'false');
    void backdropEl.offsetWidth;
    requestAnimationFrame(() => {
        backdropEl.classList.add('is-open');
        inputEl.focus();
    });
    document.addEventListener('keydown', handleOpenKeydown);
}

export function createCommandPaletteBadge({
                                              labelText = 'Command Palette',
                                              placeholder = 'Comandos…',
                                              commands = DEFAULT_COMMANDS,
                                              onExecute = null
                                          } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-command';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-command__label';
    label.textContent = labelText;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'badge-command__trigger';
    trigger.setAttribute('aria-haspopup', 'dialog');

    const left = document.createElement('span');
    left.className = 'badge-command__trigger-left';

    const icon = document.createElement('span');
    icon.className = 'badge-command__trigger-icon';
    icon.innerHTML = SEARCH_SVG;

    const text = document.createElement('span');
    text.textContent = placeholder;

    left.append(icon, text);

    const keycap = document.createElement('span');
    keycap.className = 'badge-command__keycap';
    keycap.textContent = '⌘K';

    trigger.append(left, keycap);

    const openSelf = () => {
        openCommandPalette({
            commands,
            triggerEl: trigger,
            onExecute
        });
    };

    trigger.addEventListener('click', openSelf);

    if (!shortcutBound) {
        shortcutBound = true;
        document.addEventListener('keydown', (event) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                if (backdropEl?.classList.contains('is-open')) {
                    closePalette({ restoreFocus: true });
                } else {
                    openSelf();
                }
            }
        });
    }

    article.append(label, trigger);
    return article;
}
