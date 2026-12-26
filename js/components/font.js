export function createFontBadge({ sample = 'Abcd' } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-font';
    article.setAttribute('aria-label', 'Tipografía');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-font__label';
    label.textContent = 'Font';

    const preview = document.createElement('span');
    preview.className = 'badge-font__sample';
    preview.textContent = sample;

    article.append(label, preview);
    return article;
}
