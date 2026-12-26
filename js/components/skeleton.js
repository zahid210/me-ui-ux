export function createSkeletonBadge({
                                        initialLoading = true,
                                        avatarText = 'ZR',
                                        titleText = 'Contenido listo',
                                        subtitleText = 'Sincronizado ahora'
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-skeleton';
    article.setAttribute('aria-label', 'Skeleton');

    const header = document.createElement('div');
    header.className = 'badge-skeleton__header';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-skeleton__label';
    label.textContent = 'Skeleton';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'badge-skeleton__toggle';

    header.append(label, toggleBtn);

    const card = document.createElement('div');
    card.className = 'badge-skeleton__card';
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');

    const avatar = document.createElement('div');
    avatar.className = 'badge-skeleton__avatar';

    const lines = document.createElement('div');
    lines.className = 'badge-skeleton__lines';

    const titleLine = document.createElement('div');
    titleLine.className = 'badge-skeleton__line badge-skeleton__line--title';

    const subLine = document.createElement('div');
    subLine.className = 'badge-skeleton__line badge-skeleton__line--sub';

    lines.append(titleLine, subLine);
    card.append(avatar, lines);

    let isLoading = Boolean(initialLoading);

    function renderState() {
        article.classList.toggle('is-loading', isLoading);
        card.setAttribute('aria-busy', String(isLoading));
        toggleBtn.setAttribute('aria-pressed', String(!isLoading));
        toggleBtn.textContent = isLoading ? 'Cargar' : 'Cargando';

        if (isLoading) {
            avatar.textContent = '';
            titleLine.textContent = '';
            subLine.textContent = '';
        } else {
            avatar.textContent = avatarText;
            titleLine.textContent = titleText;
            subLine.textContent = subtitleText;
        }
    }

    toggleBtn.addEventListener('click', () => {
        isLoading = !isLoading;
        renderState();
    });

    toggleBtn.addEventListener('keydown', (event) => {
        if (event.key === 'r' || event.key === 'R') {
            event.preventDefault();
            isLoading = true;
            renderState();
        }
    });

    renderState();
    article.append(header, card);
    return article;
}
