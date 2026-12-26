import { createCounterBadge } from './counter.js';

let backdropEl = null;
let panelEl = null;
let lastTrigger = null;
let currentItems = [];
let onCheckoutCallback = null;

let lastSubtotalValue = null;
let activeSubtotalSlot = null;

// Store compartido para sincronizar Product Card -> Cart Drawer
const sharedItems = [
    { id: 'kit-a4', name: 'Pack Láminas A4', price: 28, qty: 1 },
    { id: 'grid-ui', name: 'Guía Grid 12 Col', price: 16, qty: 1 }
];
const countListeners = new Set();
const changeListeners = new Set();

function notifyCountListeners() {
    const totalQty = sharedItems.reduce((acc, item) => acc + Math.max(0, item.qty), 0);
    countListeners.forEach((fn) => fn(totalQty));
}

function notifyChangeListeners() {
    const snapshot = sharedItems.map((item) => ({ ...item }));
    changeListeners.forEach((fn) => fn(snapshot));
}

export function addToCart({ id, name, price, qty = 1 }) {
    const safeQty = Math.max(1, Number(qty) || 1);
    const key = id || name.toLowerCase().replace(/\s+/g, '-');
    const existing = sharedItems.find((item) => item.id === key || item.name === name);

    if (existing) {
        existing.qty += safeQty;
    } else {
        sharedItems.push({ id: key, name, price: Number(price) || 0, qty: safeQty });
    }

    if (backdropEl?.classList.contains('is-open')) {
        currentItems = sharedItems;
        renderDrawerContent({ animateSubtotal: true, emitChange: true });
    } else {
        notifyCountListeners();
        notifyChangeListeners();
    }
}

function formatCurrency(amount) {
    return `S/ ${amount.toFixed(2)}`;
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animatePriceSlot(viewport, prevSlotRef, amount, prevAmountRef, slotClass) {
    const formatted = formatCurrency(amount);
    const currentSlot = prevSlotRef.current;

    if (!currentSlot) {
        const first = document.createElement('span');
        first.className = slotClass;
        first.textContent = formatted;
        viewport.replaceChildren(first);
        prevSlotRef.current = first;
        prevAmountRef.current = amount;
        return;
    }

    if (prevAmountRef.current === amount) return;

    if (prefersReducedMotion()) {
        const next = document.createElement('span');
        next.className = slotClass;
        next.textContent = formatted;
        viewport.replaceChildren(next);
        prevSlotRef.current = next;
        prevAmountRef.current = amount;
        return;
    }

    const direction = amount > prevAmountRef.current ? 'up' : 'down';
    const enterClass = direction === 'up' ? 'is-price-enter-up' : 'is-price-enter-down';
    const exitClass = direction === 'up' ? 'is-price-exit-up' : 'is-price-exit-down';

    let removed = false;
    const removeOld = () => {
        if (removed) return;
        removed = true;
        currentSlot.remove();
    };

    currentSlot.classList.remove('is-price-enter-up', 'is-price-enter-down');
    currentSlot.classList.add(exitClass);
    currentSlot.addEventListener('animationend', removeOld, { once: true });
    setTimeout(removeOld, 320);

    const next = document.createElement('span');
    next.className = `${slotClass} ${enterClass}`;
    next.textContent = formatted;
    viewport.appendChild(next);

    prevSlotRef.current = next;
    prevAmountRef.current = amount;
}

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

function syncSummary({ animate = true, emitChange = true } = {}) {
    if (!panelEl) return;
    const viewport = panelEl.querySelector('.cart-drawer__subtotal-viewport');
    const checkoutBtn = panelEl.querySelector('.cart-drawer__checkout');
    const subtotal = currentItems.reduce((acc, item) => acc + item.price * item.qty, 0);

    const slotRef = { current: activeSubtotalSlot };
    const amountRef = { current: animate ? lastSubtotalValue : subtotal };

    if (!animate) {
        activeSubtotalSlot = null;
        slotRef.current = null;
    }

    animatePriceSlot(viewport, slotRef, subtotal, amountRef, 'cart-drawer__subtotal-slot');
    activeSubtotalSlot = slotRef.current;
    lastSubtotalValue = subtotal;

    checkoutBtn.disabled = currentItems.length === 0;

    notifyCountListeners();
    if (emitChange) {
        notifyChangeListeners();
    }
}

function renderDrawerContent({ animateSubtotal = false, emitChange = false } = {}) {
    if (!panelEl) return;
    const listEl = panelEl.querySelector('.cart-drawer__items');
    listEl.replaceChildren();

    if (!currentItems.length) {
        const empty = document.createElement('p');
        empty.className = 'cart-drawer__empty';
        empty.textContent = 'Tu carrito está vacío.';
        listEl.appendChild(empty);
        syncSummary({ animate: animateSubtotal, emitChange });
        return;
    }

    currentItems.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'cart-drawer__item';

        const meta = document.createElement('div');
        meta.className = 'cart-drawer__meta';

        const name = document.createElement('span');
        name.className = 'cart-drawer__name';
        name.textContent = item.name;

        const priceViewport = document.createElement('div');
        priceViewport.className = 'cart-drawer__price-viewport';

        const priceSlotRef = { current: null };
        const priceAmountRef = { current: item.price * item.qty };
        animatePriceSlot(
            priceViewport,
            priceSlotRef,
            item.price * item.qty,
            priceAmountRef,
            'cart-drawer__price-slot'
        );

        meta.append(name, priceViewport);

        const controls = document.createElement('div');
        controls.className = 'cart-drawer__controls';

        const counterBadge = createCounterBadge({
            initialValue: Math.max(1, item.qty),
            min: 1,
            max: 99,
            step: 1,
            onChange: (nextQty) => {
                item.qty = nextQty;
                animatePriceSlot(
                    priceViewport,
                    priceSlotRef,
                    item.price * item.qty,
                    priceAmountRef,
                    'cart-drawer__price-slot'
                );
                syncSummary({ animate: true });
            }
        });

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'cart-drawer__remove';
        removeBtn.setAttribute('aria-label', `Quitar ${item.name} del carrito`);
        removeBtn.title = 'Quitar producto';
        removeBtn.textContent = '×';
        removeBtn.addEventListener('click', () => {
            if (row.classList.contains('is-removing') || row.classList.contains('is-collapsing')) return;

            const idx = currentItems.indexOf(item);
            if (idx !== -1) {
                currentItems.splice(idx, 1);
            }
            syncSummary({ animate: true });

            const showEmptyIfNeeded = () => {
                if (!currentItems.length && !listEl.querySelector('.cart-drawer__empty')) {
                    const empty = document.createElement('p');
                    empty.className = 'cart-drawer__empty';
                    empty.textContent = 'Tu carrito está vacío.';
                    listEl.appendChild(empty);
                }
            };

            if (prefersReducedMotion()) {
                row.remove();
                showEmptyIfNeeded();
                return;
            }

            const itemHeight = row.getBoundingClientRect().height;
            row.classList.add('is-removing');

            let collapseStarted = false;
            const startCollapse = () => {
                if (collapseStarted) return;
                collapseStarted = true;

                row.classList.remove('is-removing');
                row.style.setProperty('--item-h', `${itemHeight}px`);
                row.classList.add('is-collapsing');

                requestAnimationFrame(() => {
                    row.classList.add('is-collapsed');
                });

                let finished = false;
                const finishCollapse = () => {
                    if (finished) return;
                    finished = true;
                    row.remove();
                    showEmptyIfNeeded();
                };

                row.addEventListener('transitionend', finishCollapse, { once: true });
                setTimeout(finishCollapse, 300);
            };

            row.addEventListener('animationend', startCollapse, { once: true });
            setTimeout(startCollapse, 380);
        });

        controls.append(counterBadge, removeBtn);
        row.append(meta, controls);
        listEl.appendChild(row);
    });

    syncSummary({ animate: animateSubtotal, emitChange });
}

function ensureDrawerHost() {
    if (backdropEl) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'cart-drawer-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const panel = document.createElement('aside');
    panel.className = 'cart-drawer-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Carrito de compras');

    const header = document.createElement('div');
    header.className = 'cart-drawer__header';

    const title = document.createElement('h2');
    title.className = 'cart-drawer__title';
    title.textContent = 'Tu carrito';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cart-drawer__close';
    closeBtn.setAttribute('aria-label', 'Cerrar carrito');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeDrawer);

    header.append(title, closeBtn);

    const itemsList = document.createElement('div');
    itemsList.className = 'cart-drawer__items';

    const footer = document.createElement('div');
    footer.className = 'cart-drawer__footer';

    const subtotalRow = document.createElement('div');
    subtotalRow.className = 'cart-drawer__subtotal';

    const subtotalLabel = document.createElement('span');
    subtotalLabel.textContent = 'Subtotal';

    const subtotalViewport = document.createElement('div');
    subtotalViewport.className = 'cart-drawer__subtotal-viewport';

    subtotalRow.append(subtotalLabel, subtotalViewport);

    const checkoutBtn = document.createElement('button');
    checkoutBtn.type = 'button';
    checkoutBtn.className = 'cart-drawer__checkout';
    checkoutBtn.textContent = 'Continuar compra';
    checkoutBtn.addEventListener('click', () => {
        const total = currentItems.reduce((acc, item) => acc + item.price * item.qty, 0);
        const snapshot = currentItems.map((item) => ({ ...item }));
        closeDrawer();
        if (typeof onCheckoutCallback === 'function') {
            onCheckoutCallback(snapshot, total);
        }
    });

    footer.append(subtotalRow, checkoutBtn);
    panel.append(header, itemsList, footer);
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

export function createCartDrawerBadge({
                                          items = null,
                                          onChange = null,
                                          onCheckout = null
                                      } = {}) {
    if (Array.isArray(items) && items.length) {
        sharedItems.splice(0, sharedItems.length, ...items.map((item) => ({ ...item, qty: Math.max(1, item.qty || 1) })));
    }

    if (typeof onChange === 'function') {
        changeListeners.add(onChange);
    }

    const article = document.createElement('article');
    article.className = 'board-badge badge-cart-drawer';
    article.setAttribute('aria-label', 'Cart Drawer');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-cart-drawer__label';
    label.textContent = 'Cart Drawer';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'badge-cart-drawer__trigger';

    const triggerText = document.createElement('span');
    triggerText.textContent = 'Abrir carrito';

    const countBadge = document.createElement('span');
    countBadge.className = 'badge-cart-drawer__count';

    function syncCount(totalQty) {
        countBadge.textContent = String(totalQty);
    }

    countListeners.add(syncCount);
    notifyCountListeners();

    trigger.addEventListener('click', () => {
        ensureDrawerHost();
        currentItems = sharedItems;
        onCheckoutCallback = (activeItems, total) => {
            if (typeof onCheckout === 'function') {
                onCheckout(activeItems, total);
            }
        };
        activeSubtotalSlot = null;
        lastSubtotalValue = currentItems.reduce((acc, item) => acc + item.price * item.qty, 0);
        renderDrawerContent({ animateSubtotal: false, emitChange: false });
        lastTrigger = trigger;

        backdropEl.setAttribute('aria-hidden', 'false');
        backdropEl.classList.add('is-open');
        document.addEventListener('keydown', handleKeydown);

        requestAnimationFrame(() => {
            const focusables = getFocusableElements(panelEl);
            if (focusables[0]) focusables[0].focus();
        });
    });

    trigger.append(triggerText, countBadge);
    article.append(label, trigger);
    return article;
}
