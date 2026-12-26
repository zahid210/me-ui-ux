const DEFAULT_SINGLES = [
    { initials: 'ZR', name: 'Zahid R.', status: 'online', size: 'lg', variant: 'dark' },
    { initials: 'AL', name: 'Ana L.', status: 'away', size: 'md', variant: 'light' },
    { initials: 'MC', name: 'Marco C.', status: 'offline', size: 'sm', variant: 'dark' }
];

const DEFAULT_TEAM = [
    { initials: 'ZR', name: 'Zahid R.', variant: 'dark' },
    { initials: 'AL', name: 'Ana L.', variant: 'light' },
    { initials: 'DS', name: 'Diego S.', variant: 'dark' },
    { initials: 'VN', name: 'Valeria N.', variant: 'light' }
];

export function createAvatarBadge({
                                      labelText = 'Avatar',
                                      singles = DEFAULT_SINGLES,
                                      team = DEFAULT_TEAM,
                                      extraCount = 4,
                                      onSelect = null
                                  } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-avatar';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-avatar__label';
    label.textContent = labelText;

    // 1. Avatares individuales con estado
    const row = document.createElement('div');
    row.className = 'badge-avatar__row';

    const singlesWrap = document.createElement('div');
    singlesWrap.className = 'badge-avatar__singles';

    singles.forEach((person) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `badge-avatar__item badge-avatar__item--${person.size || 'md'}`;
        if (person.variant === 'light') btn.classList.add('badge-avatar__item--light');
        btn.setAttribute('aria-label', `${person.name} (${person.status})`);
        btn.title = `${person.name} · ${person.status}`;
        btn.textContent = person.initials;

        if (person.status) {
            const dot = document.createElement('span');
            dot.className = `badge-avatar__status badge-avatar__status--${person.status}`;
            dot.setAttribute('aria-hidden', 'true');
            btn.appendChild(dot);
        }

        btn.addEventListener('click', () => {
            if (typeof onSelect === 'function') onSelect(person);
        });

        singlesWrap.appendChild(btn);
    });

    row.appendChild(singlesWrap);

    // 2. Grupo apilado
    const groupWrap = document.createElement('div');
    groupWrap.className = 'badge-avatar__group-wrap';

    const group = document.createElement('div');
    group.className = 'badge-avatar__group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Miembros activos');

    team.forEach((member) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-avatar__item';
        if (member.variant === 'light') btn.classList.add('badge-avatar__item--light');
        btn.setAttribute('aria-label', member.name);
        btn.title = member.name;
        btn.textContent = member.initials;
        btn.addEventListener('click', () => {
            if (typeof onSelect === 'function') onSelect(member);
        });
        group.appendChild(btn);
    });

    if (extraCount > 0) {
        const overflow = document.createElement('button');
        overflow.type = 'button';
        overflow.className = 'badge-avatar__overflow';
        overflow.setAttribute('aria-label', `Ver ${extraCount} miembros más`);
        overflow.textContent = `+${extraCount}`;
        overflow.addEventListener('click', () => {
            if (typeof onSelect === 'function') {
                onSelect({ name: `${team.length + extraCount} miembros en el equipo`, overflow: true });
            }
        });
        group.appendChild(overflow);
    }

    const meta = document.createElement('span');
    meta.className = 'badge-avatar__meta';
    meta.textContent = `${team.length + extraCount} activos`;

    groupWrap.append(group, meta);
    article.append(label, row, groupWrap);
    return article;
}
