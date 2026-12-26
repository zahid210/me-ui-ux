const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createChipsBadge({
                                     labelText = 'Chips',
                                     filters = ['Glass', 'Motion', 'A11y', 'Grid'],
                                     initialSelected = ['Glass', 'Motion'],
                                     tags = ['UI Kit', 'Tokens', 'WebGL'],
                                     statuses = [
                                         { label: 'Activo', tone: 'active' },
                                         { label: 'Revisión', tone: 'review' },
                                         { label: 'Pausa', tone: 'idle' }
                                     ],
                                     onFilterChange = null,
                                     onTagRemove = null
                                 } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-chips';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-chips__label';
    label.textContent = labelText;

    // 1. Filtros seleccionables
    const filterSection = document.createElement('div');
    filterSection.className = 'badge-chips__section';

    const filterSub = document.createElement('span');
    filterSub.className = 'badge-chips__sublabel';
    filterSub.textContent = 'Filtros';

    const filterGroup = document.createElement('div');
    filterGroup.className = 'badge-chips__group';
    filterGroup.setAttribute('role', 'group');
    filterGroup.setAttribute('aria-label', 'Filtros seleccionables');

    const selected = new Set(initialSelected);

    filters.forEach((name) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-chips__filter';
        btn.setAttribute('aria-pressed', String(selected.has(name)));
        btn.textContent = name;

        btn.addEventListener('click', () => {
            const isSelected = !selected.has(name);
            if (isSelected) {
                selected.add(name);
            } else {
                selected.delete(name);
            }
            btn.setAttribute('aria-pressed', String(isSelected));
            if (typeof onFilterChange === 'function') {
                onFilterChange(Array.from(selected), name, isSelected);
            }
        });

        filterGroup.appendChild(btn);
    });

    filterSection.append(filterSub, filterGroup);

    // 2. Tags removibles
    const tagSection = document.createElement('div');
    tagSection.className = 'badge-chips__section';

    const tagHead = document.createElement('div');
    tagHead.className = 'badge-chips__head';

    const tagSub = document.createElement('span');
    tagSub.className = 'badge-chips__sublabel';
    tagSub.textContent = 'Etiquetas';

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'badge-chips__restore is-hidden';
    restoreBtn.textContent = 'Restaurar';
    restoreBtn.tabIndex = -1;

    tagHead.append(tagSub, restoreBtn);

    const tagGroup = document.createElement('div');
    tagGroup.className = 'badge-chips__group';

    let activeTags = [...tags];

    function syncRestore() {
        const allPresent = activeTags.length === tags.length;
        restoreBtn.classList.toggle('is-hidden', allPresent);
        restoreBtn.tabIndex = allPresent ? -1 : 0;
    }

    function renderTags({ animateEnter = false } = {}) {
        tagGroup.replaceChildren();
        syncRestore();

        activeTags.forEach((tagName, idx) => {
            const pill = document.createElement('span');
            pill.className = 'badge-chips__tag';
            if (animateEnter) {
                pill.classList.add('is-entering');
                pill.style.animationDelay = `${idx * 35}ms`;
            }

            const text = document.createElement('span');
            text.textContent = tagName;

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'badge-chips__remove';
            removeBtn.setAttribute('aria-label', `Quitar etiqueta ${tagName}`);
            removeBtn.textContent = '×';

            removeBtn.addEventListener('click', () => {
                if (pill.classList.contains('is-removing')) return;
                activeTags = activeTags.filter((item) => item !== tagName);
                syncRestore();

                if (typeof onTagRemove === 'function') {
                    onTagRemove(tagName, [...activeTags]);
                }

                if (prefersReducedMotion()) {
                    pill.remove();
                    return;
                }

                let done = false;
                const finish = () => {
                    if (done) return;
                    done = true;
                    pill.remove();
                };

                pill.style.maxWidth = `${pill.getBoundingClientRect().width}px`;
                void pill.offsetWidth;
                pill.classList.add('is-removing');
                pill.addEventListener('transitionend', finish, { once: true });
                setTimeout(finish, 300);
            });

            pill.append(text, removeBtn);
            tagGroup.appendChild(pill);
        });
    }

    restoreBtn.addEventListener('click', () => {
        activeTags = [...tags];
        renderTags({ animateEnter: true });
    });

    renderTags({ animateEnter: false });
    tagSection.append(tagHead, tagGroup);

    // 3. Píldoras de estado
    article.append(label, filterSection, tagSection);

    if (statuses.length) {
        const statusGroup = document.createElement('div');
        statusGroup.className = 'badge-chips__group';

        statuses.forEach(({ label: statusLabel, tone }) => {
            const pill = document.createElement('span');
            pill.className = 'badge-chips__status';

            const dot = document.createElement('span');
            dot.className = `badge-chips__dot badge-chips__dot--${tone || 'idle'}`;
            dot.setAttribute('aria-hidden', 'true');

            const text = document.createElement('span');
            text.textContent = statusLabel;

            pill.append(dot, text);
            statusGroup.appendChild(pill);
        });

        article.appendChild(statusGroup);
    }

    return article;
}
