export function createStepperBadge({
                                       steps = ['Datos', 'Pago', 'Listo'],
                                       initialStep = 0
                                   } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-stepper';
    article.setAttribute('aria-label', 'Stepper');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-stepper__label';
    label.textContent = 'Stepper';

    const track = document.createElement('div');
    track.className = 'badge-stepper__track';
    track.setAttribute('role', 'list');
    track.setAttribute('aria-label', 'Etapas del proceso');

    const rail = document.createElement('div');
    rail.className = 'badge-stepper__rail';
    rail.setAttribute('aria-hidden', 'true');

    const liquidFill = document.createElement('div');
    liquidFill.className = 'badge-stepper__liquid-fill';
    liquidFill.setAttribute('aria-hidden', 'true');

    track.append(rail, liquidFill);

    const total = Math.max(steps.length, 1);
    let current = Math.max(0, Math.min(initialStep, total - 1));
    const stepBtns = [];

    function syncLiquidRail() {
        if (total <= 1 || stepBtns.length < 2) {
            track.style.setProperty('--rail-start', '50%');
            track.style.setProperty('--rail-span', '0px');
            track.style.setProperty('--liquid-progress', '0');
            return;
        }

        const firstNode = stepBtns[0].querySelector('.badge-stepper__node');
        const lastNode = stepBtns[total - 1].querySelector('.badge-stepper__node');
        const trackRect = track.getBoundingClientRect();
        if (!firstNode || !lastNode || !trackRect.width) return;

        const firstCenter = firstNode.getBoundingClientRect().left + firstNode.offsetWidth / 2 - trackRect.left;
        const lastCenter = lastNode.getBoundingClientRect().left + lastNode.offsetWidth / 2 - trackRect.left;
        const span = Math.max(0, lastCenter - firstCenter);

        track.style.setProperty('--rail-start', `${firstCenter}px`);
        track.style.setProperty('--rail-span', `${span}px`);
        track.style.setProperty('--liquid-progress', String(current / (total - 1)));
    }

    function setStep(index, { focus = false } = {}) {
        current = Math.max(0, Math.min(index, total - 1));

        stepBtns.forEach((btn, idx) => {
            const isCurrent = idx === current;
            const isDone = idx < current;

            btn.classList.toggle('is-done', isDone);
            if (isCurrent) {
                btn.setAttribute('aria-current', 'step');
            } else {
                btn.removeAttribute('aria-current');
            }
            btn.tabIndex = isCurrent ? 0 : -1;
        });

        requestAnimationFrame(syncLiquidRail);

        if (focus && stepBtns[current]) {
            stepBtns[current].focus();
        }
    }

    steps.forEach((title, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-stepper__step';
        btn.setAttribute('role', 'listitem');
        btn.setAttribute('aria-label', `Paso ${idx + 1}: ${title}`);

        const node = document.createElement('span');
        node.className = 'badge-stepper__node';

        const glyph = document.createElement('span');
        glyph.className = 'badge-stepper__glyph';

        const num = document.createElement('span');
        num.className = 'badge-stepper__num';
        num.textContent = String(idx + 1);

        const check = document.createElement('span');
        check.className = 'badge-stepper__check';
        check.setAttribute('aria-hidden', 'true');
        check.innerHTML = '<svg viewBox="0 0 16 16"><path d="M3.5 8.5L6.5 11.5L12.5 4.5" /></svg>';

        glyph.append(num, check);
        node.appendChild(glyph);

        const text = document.createElement('span');
        text.className = 'badge-stepper__title';
        text.textContent = title;

        btn.addEventListener('click', () => setStep(idx, { focus: true }));
        btn.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                setStep(current + 1, { focus: true });
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                setStep(current - 1, { focus: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                setStep(0, { focus: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                setStep(total - 1, { focus: true });
            }
        });

        stepBtns.push(btn);
        btn.append(node, text);
        track.appendChild(btn);
    });

    setStep(current);
    window.addEventListener('resize', syncLiquidRail);
    article.append(label, track);
    return article;
}
