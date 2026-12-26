const STAR_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.9l2.82 5.72 6.31.92-4.56 4.45 1.08 6.29L12 17.34l-5.65 2.97 1.08-6.29-4.56-4.45 6.31-.92L12 2.9z"/></svg>';

const HEART_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6l-1.45-1.32C5.4 14.62 2 11.54 2 7.75 2 4.66 4.42 2.25 7.5 2.25c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.41 5.5 5.5 0 3.79-3.4 6.87-8.55 11.54L12 20.6z"/></svg>';

const EMOJI_SVGS = [
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 16c1-1.3 2.2-2 3.5-2s2.5.7 3.5 2"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.8 15.6c1-.7 2-1 3.2-1s2.2.3 3.2 1"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 15h7"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 14.3c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 9.8c.5-.6 1.2-.6 1.7 0M13.8 9.8c.5-.6 1.2-.6 1.7 0"/><path d="M8 14c1.1 2 2.5 3 4 3s2.9-1 4-3"/></svg>'
];

const EMOJI_LABELS = ['Malo', 'Regular', 'Normal', 'Bueno', 'Excelente'];

function buildRatingRow({ title, variant, max = 5, initialValue = 4, onChange = null }) {
    const row = document.createElement('div');
    row.className = `badge-rating__row badge-rating__row--${variant}`;

    const top = document.createElement('div');
    top.className = 'badge-rating__row-top';

    const name = document.createElement('span');
    name.className = 'badge-rating__row-name';
    name.textContent = title;

    const score = document.createElement('span');
    score.className = 'badge-rating__score';

    top.append(name, score);

    const group = document.createElement('div');
    group.className = 'badge-rating__group';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', title);

    const safeMax = Math.max(1, Number(max) || 5);
    let value = Math.max(0, Math.min(safeMax, Number(initialValue) || 0));
    let hoverValue = null;
    const buttons = [];

    function formatScore(val) {
        if (variant === 'emoji') {
            return EMOJI_LABELS[Math.max(0, val - 1)] || `${val}/${safeMax}`;
        }
        return `${val}/${safeMax}`;
    }

    function syncVisual(animateIndex = -1) {
        const displayed = hoverValue !== null ? hoverValue : value;
        score.textContent = displayed > 0 ? formatScore(displayed) : `0/${safeMax}`;

        buttons.forEach((btn, idx) => {
            const itemVal = idx + 1;
            const isActive = variant === 'emoji' ? itemVal === value : itemVal <= value;
            const isPreview =
                hoverValue !== null && (variant === 'emoji' ? itemVal === hoverValue : itemVal <= hoverValue);

            btn.classList.toggle('is-active', isActive);
            btn.classList.toggle('is-preview', isPreview);
            btn.setAttribute('aria-checked', String(itemVal === value));
            btn.tabIndex = value > 0 ? (itemVal === value ? 0 : -1) : idx === 0 ? 0 : -1;

            if (animateIndex === idx) {
                btn.classList.remove('is-pop');
                void btn.offsetWidth;
                btn.classList.add('is-pop');
            }
        });
    }

    function setValue(nextVal, { emit = true, focus = false } = {}) {
        const clamped = Math.max(1, Math.min(safeMax, nextVal));
        value = clamped;
        hoverValue = null;
        syncVisual(clamped - 1);

        if (focus && buttons[clamped - 1]) {
            buttons[clamped - 1].focus();
        }

        if (emit && typeof onChange === 'function') {
            onChange(value, safeMax, variant, formatScore(value));
        }
    }

    for (let i = 0; i < safeMax; i += 1) {
        const itemVal = i + 1;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-rating__btn';
        btn.dataset.level = String(itemVal);
        if (variant === 'emoji') {
            btn.classList.add('badge-rating__btn--emoji');
            btn.innerHTML = EMOJI_SVGS[i % EMOJI_SVGS.length];
            btn.setAttribute('aria-label', `${EMOJI_LABELS[i] || itemVal}`);
        } else if (variant === 'hearts') {
            btn.innerHTML = HEART_SVG;
            btn.setAttribute('aria-label', `${itemVal} de ${safeMax} corazones`);
        } else {
            btn.innerHTML = STAR_SVG;
            btn.setAttribute('aria-label', `${itemVal} de ${safeMax} estrellas`);
        }

        btn.setAttribute('role', 'radio');

        btn.addEventListener('pointerenter', () => {
            if (hoverValue !== itemVal) {
                hoverValue = itemVal;
                syncVisual(-1);
            }
        });

        btn.addEventListener('click', () => {
            setValue(itemVal, { emit: true, focus: true });
        });

        btn.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                event.preventDefault();
                setValue(Math.min(safeMax, value + 1), { emit: true, focus: true });
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                event.preventDefault();
                setValue(Math.max(1, value - 1), { emit: true, focus: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                setValue(1, { emit: true, focus: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                setValue(safeMax, { emit: true, focus: true });
            }
        });

        buttons.push(btn);
        group.appendChild(btn);
    }

    group.addEventListener('pointerleave', () => {
        hoverValue = null;
        syncVisual(-1);
    });

    syncVisual(-1);
    row.append(top, group);
    return row;
}

export function createRatingBadge({
                                      labelText = 'Rating',
                                      initialStars = 4,
                                      initialHearts = 3,
                                      initialEmoji = 4,
                                      onChange = null
                                  } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-rating';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-rating__label';
    label.textContent = labelText;

    const list = document.createElement('div');
    list.className = 'badge-rating__list';

    list.append(
        buildRatingRow({
            title: 'Estrellas',
            variant: 'stars',
            max: 5,
            initialValue: initialStars,
            onChange
        }),
        buildRatingRow({
            title: 'Favorito',
            variant: 'hearts',
            max: 5,
            initialValue: initialHearts,
            onChange
        }),
        buildRatingRow({
            title: 'Satisfacción',
            variant: 'emoji',
            max: 5,
            initialValue: initialEmoji,
            onChange
        })
    );

    article.append(label, list);
    return article;
}
