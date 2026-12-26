export function createButtonsBadge({
                                       buttons = [
                                           { label: 'Primario', variant: 'primary' },
                                           { label: 'Secundario', variant: 'secondary' },
                                           { label: 'Ghost', variant: 'ghost' }
                                       ],
                                       onAction = null
                                   } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-buttons';
    article.setAttribute('aria-label', 'Botones');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-buttons__label';
    label.textContent = 'Botones';

    const group = document.createElement('div');
    group.className = 'badge-buttons__group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Variantes de botones');

    const btnEls = [];
    let pulseTimer = null;

    function focusAt(index) {
        const total = btnEls.length;
        if (!total) return;
        const next = ((index % total) + total) % total;
        btnEls[next].focus();
    }

    buttons.forEach((item, idx) => {
        const variant = item.variant || 'secondary';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `badge-buttons__btn badge-buttons__btn--${variant}`;
        btn.textContent = item.label;

        btn.addEventListener('click', () => {
            btnEls.forEach((el) => el.classList.remove('is-pressed'));
            btn.classList.add('is-pressed');
            clearTimeout(pulseTimer);
            pulseTimer = setTimeout(() => btn.classList.remove('is-pressed'), 550);

            if (typeof onAction === 'function') {
                onAction(item, idx);
            }
        });

        btn.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                focusAt(idx + 1);
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                focusAt(idx - 1);
            } else if (event.key === 'Home') {
                event.preventDefault();
                focusAt(0);
            } else if (event.key === 'End') {
                event.preventDefault();
                focusAt(btnEls.length - 1);
            }
        });

        btnEls.push(btn);
        group.appendChild(btn);
    });

    article.append(label, group);
    return article;
}
