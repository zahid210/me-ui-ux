export function createProgressBadge({
                                        initialValue = 65,
                                        step = 15,
                                        onChange = null
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-progress';
    article.setAttribute('aria-label', 'Barra de progreso');

    const header = document.createElement('div');
    header.className = 'badge-progress__header';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-progress__label';
    label.textContent = 'Progress';

    const valueEl = document.createElement('span');
    valueEl.className = 'badge-progress__value';

    header.append(label, valueEl);

    const rail = document.createElement('div');
    rail.className = 'badge-progress__rail';
    rail.setAttribute('role', 'progressbar');
    rail.setAttribute('aria-valuemin', '0');
    rail.setAttribute('aria-valuemax', '100');
    rail.setAttribute('aria-label', 'Progreso actual');
    rail.tabIndex = 0;

    const fill = document.createElement('div');
    fill.className = 'badge-progress__fill';
    rail.appendChild(fill);

    const actions = document.createElement('div');
    actions.className = 'badge-progress__actions';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'badge-progress__btn';
    minusBtn.textContent = `−${step}%`;

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'badge-progress__btn';
    resetBtn.textContent = 'Reset';

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'badge-progress__btn';
    plusBtn.textContent = `+${step}%`;

    let current = Math.max(0, Math.min(100, initialValue));

    function setProgress(nextValue, { emit = true } = {}) {
        current = Math.max(0, Math.min(100, Math.round(nextValue)));
        const ratio = current / 100;
        rail.style.setProperty('--progress-ratio', String(ratio));
        rail.setAttribute('aria-valuenow', String(current));
        valueEl.textContent = `${current}%`;
        if (emit && typeof onChange === 'function') {
            onChange(current);
        }
    }

    minusBtn.addEventListener('click', () => setProgress(current - step));
    resetBtn.addEventListener('click', () => setProgress(0));
    plusBtn.addEventListener('click', () => setProgress(current + step));

    rail.addEventListener('click', (event) => {
        const rect = rail.getBoundingClientRect();
        if (!rect.width) return;
        const ratio = (event.clientX - rect.left) / rect.width;
        setProgress(ratio * 100);
    });

    rail.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            setProgress(current + step);
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            setProgress(current - step);
        } else if (event.key === 'Home') {
            event.preventDefault();
            setProgress(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            setProgress(100);
        }
    });

    setProgress(current, { emit: false });

    actions.append(minusBtn, resetBtn, plusBtn);
    article.append(header, rail, actions);
    return article;
}
