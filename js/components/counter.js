const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createCounterBadge({
                                       initialValue = 1,
                                       min = 0,
                                       max = 99,
                                       step = 1,
                                       onChange = null
                                   } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-counter';
    article.setAttribute('aria-label', 'Counter');
    article.tabIndex = 0;

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-counter__label';
    label.textContent = 'Counter';

    const control = document.createElement('div');
    control.className = 'badge-counter__control';

    const decrementBtn = document.createElement('button');
    decrementBtn.type = 'button';
    decrementBtn.className = 'badge-counter__btn';
    decrementBtn.setAttribute('aria-label', 'Disminuir valor');
    decrementBtn.textContent = '−';

    const viewport = document.createElement('div');
    viewport.className = 'badge-counter__viewport';
    viewport.setAttribute('role', 'status');
    viewport.setAttribute('aria-live', 'polite');

    const incrementBtn = document.createElement('button');
    incrementBtn.type = 'button';
    incrementBtn.className = 'badge-counter__btn';
    incrementBtn.setAttribute('aria-label', 'Aumentar valor');
    incrementBtn.textContent = '+';

    let current = Math.max(min, Math.min(max, initialValue));
    let activeSlot = null;

    function renderValue(nextValue, direction = null, emitChange = false) {
        const clamped = Math.max(min, Math.min(max, nextValue));
        const changed = clamped !== current || !activeSlot;
        current = clamped;

        decrementBtn.disabled = current <= min;
        incrementBtn.disabled = current >= max;

        if (!changed) return;

        const nextSlot = document.createElement('span');
        nextSlot.className = 'badge-counter__value';
        nextSlot.textContent = String(current);

        if (activeSlot && direction && !prefersReducedMotion()) {
            const prevSlot = activeSlot;
            const enterClass = direction === 'up' ? 'is-enter-up' : 'is-enter-down';
            const exitClass = direction === 'up' ? 'is-exit-up' : 'is-exit-down';

            let removed = false;
            const removePrev = () => {
                if (removed) return;
                removed = true;
                prevSlot.remove();
            };

            prevSlot.classList.remove('is-enter-up', 'is-enter-down');
            prevSlot.classList.add(exitClass);
            prevSlot.addEventListener('animationend', removePrev, { once: true });
            setTimeout(removePrev, 340);

            nextSlot.classList.add(enterClass);
            viewport.appendChild(nextSlot);
        } else {
            viewport.replaceChildren(nextSlot);
        }

        activeSlot = nextSlot;

        if (emitChange && typeof onChange === 'function') {
            onChange(current);
        }
    }

    function stepTo(nextValue) {
        const clamped = Math.max(min, Math.min(max, nextValue));
        if (clamped === current) return;
        const direction = clamped > current ? 'up' : 'down';
        renderValue(clamped, direction, true);
    }

    decrementBtn.addEventListener('click', () => stepTo(current - step));
    incrementBtn.addEventListener('click', () => stepTo(current + step));

    article.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            stepTo(current + step);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            stepTo(current - step);
        } else if (event.key === 'Home') {
            event.preventDefault();
            stepTo(min);
        } else if (event.key === 'End') {
            event.preventDefault();
            stepTo(max);
        }
    });

    renderValue(current, null, false);

    control.append(decrementBtn, viewport, incrementBtn);
    article.append(label, control);
    return article;
}
