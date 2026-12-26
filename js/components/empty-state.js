const INBOX_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l2-7h12l2 7"/><path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5z"/></svg>';

export function createEmptyStateBadge({
                                          labelText = 'Empty State',
                                          title = 'Sin proyectos aún',
                                          description = 'Crea tu primer tablero combinando piezas del sistema.',
                                          primaryLabel = 'Crear proyecto',
                                          secondaryLabel = 'Explorar',
                                          onPrimary = null,
                                          onSecondary = null
                                      } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-empty';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-empty__label';
    label.textContent = labelText;

    const surface = document.createElement('div');
    surface.className = 'badge-empty__surface';

    const icon = document.createElement('div');
    icon.className = 'badge-empty__icon';
    icon.innerHTML = INBOX_SVG;

    const heading = document.createElement('h3');
    heading.className = 'badge-empty__title';
    heading.textContent = title;

    const desc = document.createElement('p');
    desc.className = 'badge-empty__desc';
    desc.textContent = description;

    const actions = document.createElement('div');
    actions.className = 'badge-empty__actions';

    const primaryBtn = document.createElement('button');
    primaryBtn.type = 'button';
    primaryBtn.className = 'badge-empty__btn badge-empty__btn--primary';
    primaryBtn.textContent = primaryLabel;
    primaryBtn.addEventListener('click', () => {
        if (typeof onPrimary === 'function') onPrimary();
    });

    actions.appendChild(primaryBtn);

    if (secondaryLabel) {
        const secondaryBtn = document.createElement('button');
        secondaryBtn.type = 'button';
        secondaryBtn.className = 'badge-empty__btn badge-empty__btn--ghost';
        secondaryBtn.textContent = secondaryLabel;
        secondaryBtn.addEventListener('click', () => {
            if (typeof onSecondary === 'function') onSecondary();
        });
        actions.appendChild(secondaryBtn);
    }

    surface.append(icon, heading, desc, actions);
    article.append(label, surface);
    return article;
}
