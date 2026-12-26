export function createRadioBadge({
                                     options = ['Suave', 'Equilibrado', 'Firme'],
                                     initialIndex = 0,
                                     onChange = null
                                 } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-radio';
    article.setAttribute('aria-label', 'Radio');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-radio__label';
    label.textContent = 'Radio';

    const group = document.createElement('div');
    group.className = 'badge-radio__group';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Opciones de selección');

    const total = Math.max(options.length, 1);
    let current = ((initialIndex % total) + total) % total;
    const optionEls = [];

    function selectOption(index, { focus = false, emit = true } = {}) {
        current = ((index % total) + total) % total;
        optionEls.forEach((btn, idx) => {
            const checked = idx === current;
            btn.setAttribute('aria-checked', String(checked));
            btn.tabIndex = checked ? 0 : -1;
        });
        if (focus && optionEls[current]) {
            optionEls[current].focus();
        }
        if (emit && typeof onChange === 'function') {
            onChange(options[current], current);
        }
    }

    options.forEach((text, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-radio__option';
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(idx === current));
        btn.tabIndex = idx === current ? 0 : -1;

        const circle = document.createElement('span');
        circle.className = 'badge-radio__circle';
        circle.setAttribute('aria-hidden', 'true');

        const textEl = document.createElement('span');
        textEl.textContent = text;

        btn.append(circle, textEl);

        btn.addEventListener('click', () => selectOption(idx, { focus: true, emit: true }));
        btn.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                event.preventDefault();
                selectOption(current + 1, { focus: true, emit: true });
            } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                event.preventDefault();
                selectOption(current - 1, { focus: true, emit: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                selectOption(0, { focus: true, emit: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                selectOption(total - 1, { focus: true, emit: true });
            }
        });

        optionEls.push(btn);
        group.appendChild(btn);
    });

    article.append(label, group);
    return article;
}
