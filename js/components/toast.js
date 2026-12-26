const TOAST_DURATION_MS = 2800;

let liveToastEl = null;
let rafId = null;
let startTime = 0;
let remainingMs = TOAST_DURATION_MS;
let isPaused = false;

function hideToast() {
    cancelAnimationFrame(rafId);
    rafId = null;
    remainingMs = TOAST_DURATION_MS;
    isPaused = false;
    if (liveToastEl) {
        liveToastEl.classList.remove('is-visible');
        liveToastEl.style.setProperty('--toast-life', '0');
    }
}

function tickToast(now) {
    if (!liveToastEl || isPaused) return;
    const elapsed = now - startTime;
    const left = Math.max(0, remainingMs - elapsed);
    const ratio = left / TOAST_DURATION_MS;
    liveToastEl.style.setProperty('--toast-life', String(ratio));

    if (left <= 0) {
        hideToast();
        return;
    }
    rafId = requestAnimationFrame(tickToast);
}

function ensureLiveToast() {
    if (liveToastEl) return liveToastEl;

    const el = document.createElement('div');
    el.className = 'toast-live';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');

    const row = document.createElement('div');
    row.className = 'toast-live__row';

    const dot = document.createElement('span');
    dot.className = 'badge-toast__dot';

    const text = document.createElement('span');
    text.className = 'toast-live__text';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'badge-toast__close';
    closeBtn.setAttribute('aria-label', 'Cerrar notificación');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', hideToast);

    const bar = document.createElement('div');
    bar.className = 'toast-live__bar';

    row.append(dot, text, closeBtn);
    el.append(row, bar);

    el.addEventListener('pointerenter', () => {
        if (!el.classList.contains('is-visible') || isPaused) return;
        isPaused = true;
        remainingMs = Math.max(0, remainingMs - (performance.now() - startTime));
        cancelAnimationFrame(rafId);
    });

    el.addEventListener('pointerleave', () => {
        if (!el.classList.contains('is-visible') || !isPaused) return;
        isPaused = false;
        startTime = performance.now();
        rafId = requestAnimationFrame(tickToast);
    });

    document.body.appendChild(el);
    liveToastEl = el;
    return el;
}

export function showToast(message = 'Guardado') {
    const toast = ensureLiveToast();
    const label = toast.querySelector('.toast-live__text');
    label.textContent = message;

    cancelAnimationFrame(rafId);
    remainingMs = TOAST_DURATION_MS;
    isPaused = false;
    startTime = performance.now();
    toast.style.setProperty('--toast-life', '1');
    toast.classList.add('is-visible');
    rafId = requestAnimationFrame(tickToast);
}

export function createToastBadge({ message = 'Guardado' } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-toast';
    article.setAttribute('aria-label', 'Toast');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-toast__label';
    label.textContent = 'Toast';

    const pill = document.createElement('div');
    pill.className = 'badge-toast__pill';

    const dot = document.createElement('span');
    dot.className = 'badge-toast__dot';

    const text = document.createElement('span');
    text.className = 'badge-toast__text';
    text.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'badge-toast__close';
    closeBtn.setAttribute('aria-label', 'Cerrar notificación');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        hideToast();
    });

    pill.addEventListener('click', () => showToast(message));

    pill.append(dot, text, closeBtn);
    article.append(label, pill);
    return article;
}
