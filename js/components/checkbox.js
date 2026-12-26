const CHECK_SVG =
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 6.3L4.9 9L9.8 3.2"/></svg>';

export function createCheckboxBadge({
                                        labelText = 'Checkbox',
                                        text = 'Recordarme',
                                        initialChecked = true,
                                        onChange = null
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-checkbox';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-checkbox__label';
    label.textContent = labelText;

    let checked = Boolean(initialChecked);

    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'badge-checkbox__row';
    row.setAttribute('role', 'checkbox');
    row.setAttribute('aria-checked', String(checked));

    const box = document.createElement('span');
    box.className = 'badge-checkbox__box';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = CHECK_SVG;

    const title = document.createElement('span');
    title.className = 'badge-checkbox__title';
    title.textContent = text;

    row.append(box, title);

    row.addEventListener('click', () => {
        checked = !checked;
        row.setAttribute('aria-checked', String(checked));
        if (typeof onChange === 'function') {
            onChange(checked);
        }
    });

    article.append(label, row);
    return article;
}
