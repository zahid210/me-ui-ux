let backdropEl = null;
let dialogEl = null;
let lastTrigger = null;
let onConfirmCallback = null;

function getFocusableElements(container) {
    return Array.from(
        container.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
    );
}

function closeModal() {
    if (!backdropEl) return;
    backdropEl.classList.remove('is-open');
    backdropEl.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', handleDocumentKeydown);
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
    }
    lastTrigger = null;
    onConfirmCallback = null;
}

function handleDocumentKeydown(event) {
    if (!backdropEl?.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
    }

    if (event.key === 'Tab' && dialogEl) {
        const focusables = getFocusableElements(dialogEl);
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

function ensureModalHost() {
    if (backdropEl) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const dialog = document.createElement('div');
    dialog.className = 'modal-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    const titleId = `modal-title-${Math.random().toString(36).slice(2, 8)}`;
    dialog.setAttribute('aria-labelledby', titleId);

    const header = document.createElement('div');
    header.className = 'modal-dialog__header';

    const title = document.createElement('h2');
    title.id = titleId;
    title.className = 'modal-dialog__title';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'modal-dialog__close';
    closeBtn.setAttribute('aria-label', 'Cerrar modal');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeModal);

    header.append(title, closeBtn);

    const body = document.createElement('p');
    body.className = 'modal-dialog__body';

    const footer = document.createElement('div');
    footer.className = 'modal-dialog__footer';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'modal-dialog__action modal-dialog__action--ghost';
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.addEventListener('click', closeModal);

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'modal-dialog__action modal-dialog__action--primary';
    confirmBtn.textContent = 'Confirmar';
    confirmBtn.addEventListener('click', () => {
        const cb = onConfirmCallback;
        closeModal();
        if (typeof cb === 'function') cb();
    });

    footer.append(cancelBtn, confirmBtn);
    dialog.append(header, body, footer);
    backdrop.appendChild(dialog);

    backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
            closeModal();
        }
    });

    document.body.appendChild(backdrop);
    backdropEl = backdrop;
    dialogEl = dialog;
}

export function openModal({
                              title = 'Confirmar acción',
                              message = 'Esta ventana superpuesta enfoca una decisión puntual sin perder el contexto.',
                              confirmLabel = 'Confirmar',
                              triggerEl = null,
                              onConfirm = null
                          } = {}) {
    ensureModalHost();
    lastTrigger = triggerEl;
    onConfirmCallback = onConfirm;

    dialogEl.querySelector('.modal-dialog__title').textContent = title;
    dialogEl.querySelector('.modal-dialog__body').textContent = message;
    dialogEl.querySelector('.modal-dialog__action--primary').textContent = confirmLabel;

    backdropEl.setAttribute('aria-hidden', 'false');
    backdropEl.classList.add('is-open');

    document.addEventListener('keydown', handleDocumentKeydown);
    requestAnimationFrame(() => {
        const focusables = getFocusableElements(dialogEl);
        if (focusables[0]) focusables[0].focus();
    });
}

export function createModalBadge({
                                     buttonLabel = 'Abrir modal',
                                     modalTitle = 'Confirmar cambios',
                                     modalMessage = 'Los ajustes del tablero se aplicarán a la sesión actual.',
                                     confirmLabel = 'Aceptar',
                                     onConfirm = null
                                 } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-modal';
    article.setAttribute('aria-label', 'Modal');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-modal__label';
    label.textContent = 'Modal';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'badge-modal__trigger';
    trigger.textContent = buttonLabel;

    trigger.addEventListener('click', () => {
        openModal({
            title: modalTitle,
            message: modalMessage,
            confirmLabel,
            triggerEl: trigger,
            onConfirm
        });
    });

    article.append(label, trigger);
    return article;
}
