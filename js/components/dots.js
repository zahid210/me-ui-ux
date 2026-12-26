export function createDotsBadge({ count = 4, initialIndex = 0 } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-dots';
    article.setAttribute('aria-label', 'Indicadores de paginación');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-dots__label';
    label.textContent = 'Dots';

    const group = document.createElement('div');
    group.className = 'badge-dots__group';
    group.setAttribute('role', 'tablist');
    group.setAttribute('aria-label', 'Diapositivas');

    const total = Math.max(count, 1);
    let current = ((initialIndex % total) + total) % total;
    const dots = [];

    function selectDot(index, { focus = false } = {}) {
        current = ((index % total) + total) % total;
        dots.forEach((btn, idx) => {
            const isSelected = idx === current;
            btn.setAttribute('aria-selected', String(isSelected));
            btn.tabIndex = isSelected ? 0 : -1;
        });
        if (focus && dots[current]) {
            dots[current].focus();
        }
    }

    for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'badge-dots__dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Elemento ${i + 1}`);
        dot.setAttribute('aria-selected', String(i === current));
        dot.tabIndex = i === current ? 0 : -1;

        dot.addEventListener('click', () => selectDot(i, { focus: true }));
        dot.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                selectDot(current + 1, { focus: true });
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                selectDot(current - 1, { focus: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                selectDot(0, { focus: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                selectDot(total - 1, { focus: true });
            }
        });

        dots.push(dot);
        group.appendChild(dot);
    }

    article.append(label, group);
    return article;
}
