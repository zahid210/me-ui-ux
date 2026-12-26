const DEFAULT_BRANDS = [
    {
        name: 'AURA',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L3 20h4.2l4.8-9.8L16.8 20H21L12 2z"/></svg>'
    },
    {
        name: 'KINETIC',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h4v16H4V4zm6 8l8-8h3.5l-7.2 7.2L22 20h-3.6L10 12z"/></svg>'
    },
    {
        name: 'MONOLITH',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v4H4V4zm0 6h10v4H4v-4zm0 6h16v4H4v-4z"/></svg>'
    },
    {
        name: 'VERDANT',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C7 3 3 7 3 12s4 9 9 9c2.2 0 4.2-.8 5.7-2.1L12 13.2V3zm2 0v8.2l5.7 5.7c.8-1.4 1.3-3.1 1.3-4.9 0-4.6-3.4-8.4-7-9z"/></svg>'
    },
    {
        name: 'ORBIT',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 4a6 6 0 110 12 6 6 0 010-12zm0 3a3 3 0 100 6 3 3 0 000-6z"/></svg>'
    },
    {
        name: 'PRISM',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L2 19h20L12 2zm0 5.4L16.7 16H7.3L12 7.4z"/></svg>'
    }
];

export function createMarqueeBadge({
                                       labelText = 'Marquee',
                                       brands = DEFAULT_BRANDS,
                                       durationSeconds = 26,
                                       onSelect = null
                                   } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-marquee';
    article.setAttribute('aria-label', labelText);

    const top = document.createElement('div');
    top.className = 'badge-marquee__top';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-marquee__label';
    label.textContent = labelText;

    const hint = document.createElement('span');
    hint.className = 'badge-marquee__hint';
    hint.textContent = 'Pausa al pasar';

    top.append(label, hint);

    const viewport = document.createElement('div');
    viewport.className = 'badge-marquee__viewport';
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', 'Marcas en movimiento');

    const track = document.createElement('div');
    track.className = 'badge-marquee__track';
    track.style.setProperty('--marquee-duration', `${Math.max(8, Number(durationSeconds) || 26)}s`);

    function createGroup(isClone) {
        const group = document.createElement('div');
        group.className = 'badge-marquee__group';
        if (isClone) {
            group.setAttribute('aria-hidden', 'true');
        }

        brands.forEach((brand) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'badge-marquee__brand';
            btn.tabIndex = isClone ? -1 : 0;

            const logo = document.createElement('span');
            logo.className = 'badge-marquee__logo';
            logo.innerHTML = brand.svg;

            const name = document.createElement('span');
            name.textContent = brand.name;

            btn.append(logo, name);
            btn.addEventListener('click', () => {
                if (typeof onSelect === 'function') {
                    onSelect(brand.name);
                }
            });

            group.appendChild(btn);
        });

        return group;
    }

    track.append(createGroup(false), createGroup(true));
    viewport.appendChild(track);
    article.append(top, viewport);
    return article;
}
