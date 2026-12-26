const CHECK_SVG =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 4.5"/></svg>';

const DEFAULT_EVENTS = [
    { title: 'Pedido confirmado', time: '09:15', desc: 'Pago verificado y orden generada.' },
    { title: 'Empacado en taller', time: '11:40', desc: 'Láminas A4 listas para despacho.' },
    { title: 'En reparto local', time: '14:20', desc: 'Mensajero en ruta hacia tu dirección.' },
    { title: 'Entregado', time: 'Pendiente', desc: 'Confirmación con firma digital.' }
];

export function createTimelineBadge({
                                        labelText = 'Timeline',
                                        events = DEFAULT_EVENTS,
                                        initialIndex = 2,
                                        onSelect = null
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-timeline';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-timeline__label';
    label.textContent = labelText;

    const list = document.createElement('div');
    list.className = 'badge-timeline__list';
    list.setAttribute('role', 'list');
    list.setAttribute('aria-label', 'Línea de tiempo');

    const rail = document.createElement('div');
    rail.className = 'badge-timeline__rail';
    rail.setAttribute('aria-hidden', 'true');

    const fill = document.createElement('div');
    fill.className = 'badge-timeline__fill';
    fill.setAttribute('aria-hidden', 'true');

    list.append(rail, fill);

    const total = Math.max(events.length, 1);
    let current = Math.max(0, Math.min(total - 1, initialIndex));
    const itemEls = [];

    function syncRail() {
        if (total <= 1 || itemEls.length < 2) {
            list.style.setProperty('--tl-span', '0px');
            list.style.setProperty('--tl-progress', '0');
            return;
        }

        const firstNode = itemEls[0].querySelector('.badge-timeline__node');
        const lastNode = itemEls[total - 1].querySelector('.badge-timeline__node');
        const listRect = list.getBoundingClientRect();
        if (!firstNode || !lastNode || !listRect.height) return;

        const firstRect = firstNode.getBoundingClientRect();
        const lastRect = lastNode.getBoundingClientRect();
        const firstCenterX = firstRect.left + firstRect.width / 2 - listRect.left;
        const firstCenterY = firstRect.top + firstRect.height / 2 - listRect.top;
        const lastCenterY = lastRect.top + lastRect.height / 2 - listRect.top;
        const span = Math.max(0, lastCenterY - firstCenterY);

        list.style.setProperty('--tl-x', `${firstCenterX}px`);
        list.style.setProperty('--tl-start', `${firstCenterY}px`);
        list.style.setProperty('--tl-span', `${span}px`);
        list.style.setProperty('--tl-progress', String(current / (total - 1)));
    }

    function setStep(idx, { focus = false, emit = false } = {}) {
        current = Math.max(0, Math.min(total - 1, idx));
        itemEls.forEach((btn, i) => {
            const isCurrent = i === current;
            const isDone = i < current;
            btn.classList.toggle('is-done', isDone);
            if (isCurrent) {
                btn.setAttribute('aria-current', 'step');
            } else {
                btn.removeAttribute('aria-current');
            }
            btn.tabIndex = isCurrent ? 0 : -1;
        });

        requestAnimationFrame(syncRail);
        if (focus && itemEls[current]) itemEls[current].focus();
        if (emit && typeof onSelect === 'function') onSelect(events[current], current);
    }

    events.forEach((ev, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-timeline__item';
        btn.setAttribute('role', 'listitem');

        const node = document.createElement('span');
        node.className = 'badge-timeline__node';
        node.setAttribute('aria-hidden', 'true');

        const dot = document.createElement('span');
        dot.className = 'badge-timeline__dot';

        const check = document.createElement('span');
        check.className = 'badge-timeline__check';
        check.innerHTML = CHECK_SVG;

        node.append(dot, check);

        const body = document.createElement('span');
        body.className = 'badge-timeline__body';

        const top = document.createElement('span');
        top.className = 'badge-timeline__top';

        const title = document.createElement('span');
        title.className = 'badge-timeline__title';
        title.textContent = ev.title;

        const time = document.createElement('span');
        time.className = 'badge-timeline__time';
        time.textContent = ev.time;

        top.append(title, time);

        const desc = document.createElement('span');
        desc.className = 'badge-timeline__desc';
        desc.textContent = ev.desc;

        body.append(top, desc);
        btn.append(node, body);

        btn.addEventListener('click', () => setStep(idx, { focus: true, emit: true }));
        btn.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setStep(current + 1, { focus: true, emit: true });
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setStep(current - 1, { focus: true, emit: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                setStep(0, { focus: true, emit: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                setStep(total - 1, { focus: true, emit: true });
            }
        });

        itemEls.push(btn);
        list.appendChild(btn);
    });

    setStep(current, { focus: false, emit: false });
    requestAnimationFrame(() => {
        syncRail();
        requestAnimationFrame(() => list.classList.add('is-ready'));
    });
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncRail).observe(list);
    }
    window.addEventListener('resize', syncRail);

    article.append(label, list);
    return article;
}
