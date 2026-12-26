export function createNavbarBadge({
                                      brand = 'mato5',
                                      items = ['Inicio', 'Piezas', 'Notas'],
                                      initialIndex = 0
                                  } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-navbar';
    article.setAttribute('aria-label', 'Navbar');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-navbar__label';
    label.textContent = 'Navbar';

    const bar = document.createElement('nav');
    bar.className = 'badge-navbar__bar';
    bar.setAttribute('aria-label', 'Navegación principal');

    const brandEl = document.createElement('span');
    brandEl.className = 'badge-navbar__brand';
    brandEl.textContent = brand;

    const linksWrap = document.createElement('div');
    linksWrap.className = 'badge-navbar__links';
    linksWrap.setAttribute('role', 'menubar');

    const thumb = document.createElement('span');
    thumb.className = 'badge-navbar__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    linksWrap.appendChild(thumb);

    const total = Math.max(items.length, 1);
    let current = ((initialIndex % total) + total) % total;
    const linkEls = [];

    function syncThumb() {
        const active = linkEls[current];
        if (!active) return;
        linksWrap.style.setProperty('--thumb-x', `${active.offsetLeft}px`);
        linksWrap.style.setProperty('--thumb-w', `${active.offsetWidth}px`);
    }

    function setActive(index, { focus = false } = {}) {
        current = ((index % total) + total) % total;
        linkEls.forEach((btn, idx) => {
            const isCurrent = idx === current;
            btn.setAttribute('aria-current', isCurrent ? 'page' : 'false');
            btn.tabIndex = isCurrent ? 0 : -1;
        });
        requestAnimationFrame(syncThumb);
        if (focus && linkEls[current]) {
            linkEls[current].focus();
        }
    }

    items.forEach((text, idx) => {
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'badge-navbar__link';
        link.setAttribute('role', 'menuitem');
        link.textContent = text;
        link.setAttribute('aria-current', idx === current ? 'page' : 'false');
        link.tabIndex = idx === current ? 0 : -1;

        link.addEventListener('click', () => setActive(idx, { focus: true }));
        link.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                setActive(current + 1, { focus: true });
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                setActive(current - 1, { focus: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                setActive(0, { focus: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                setActive(total - 1, { focus: true });
            }
        });

        linkEls.push(link);
        linksWrap.appendChild(link);
    });

    requestAnimationFrame(syncThumb);
    window.addEventListener('resize', syncThumb);

    bar.append(brandEl, linksWrap);
    article.append(label, bar);
    return article;
}
