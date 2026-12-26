export function createPaletteBadge({ colors = [], onCopy = null } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-palette';
    article.setAttribute('aria-label', 'Paleta de colores');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-palette__label';
    label.textContent = 'Paleta';

    const swatches = document.createElement('div');
    swatches.className = 'badge-palette__swatches';

    const meta = document.createElement('span');
    meta.className = 'badge-palette__meta';
    meta.setAttribute('role', 'status');
    meta.setAttribute('aria-live', 'polite');
    meta.textContent = colors[0] ? colors[0].toUpperCase() : '';

    let feedbackTimer = null;

    colors.forEach((hex) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'badge-palette__swatch';
        item.style.setProperty('--swatch-color', hex);
        item.setAttribute('aria-label', `Copiar color ${hex}`);
        item.title = `Copiar ${hex}`;

        item.addEventListener('click', async () => {
            const normalized = hex.toUpperCase();
            try {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(normalized);
                }
            } catch {
                // Fallback silencioso si el entorno bloquea clipboard
            }

            swatches.querySelectorAll('.is-copied').forEach((el) => el.classList.remove('is-copied'));
            item.classList.add('is-copied');
            meta.textContent = `Copiado ${normalized}`;

            clearTimeout(feedbackTimer);
            feedbackTimer = setTimeout(() => {
                item.classList.remove('is-copied');
                meta.textContent = normalized;
            }, 1300);

            if (typeof onCopy === 'function') {
                onCopy(normalized);
            }
        });

        swatches.appendChild(item);
    });

    article.append(label, swatches, meta);
    return article;
}
