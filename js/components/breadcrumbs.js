const SEP_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

const DEFAULT_TRAIL = ['Inicio', 'Catálogo', 'Impresoras', 'Gris HD'];

export function createBreadcrumbsBadge({
                                           labelText = 'Breadcrumbs',
                                           items = DEFAULT_TRAIL,
                                           onNavigate = null
                                       } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-breadcrumbs';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-breadcrumbs__label';
    label.textContent = labelText;

    const nav = document.createElement('nav');
    nav.className = 'badge-breadcrumbs__nav';
    nav.setAttribute('aria-label', 'Ruta de navegación');

    const ol = document.createElement('ol');
    ol.className = 'badge-breadcrumbs__list';

    const thumb = document.createElement('span');
    thumb.className = 'badge-breadcrumbs__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    ol.appendChild(thumb);

    let activeIndex = Math.max(0, items.length - 1);
    const btnEls = [];

    function syncThumb() {
        const activeBtn = btnEls[activeIndex];
        if (!activeBtn) return;
        const listRect = ol.getBoundingClientRect();
        const btnRect = activeBtn.getBoundingClientRect();
        if (!btnRect.width) return;
        ol.style.setProperty('--crumb-x', `${btnRect.left - listRect.left}px`);
        ol.style.setProperty('--crumb-w', `${btnRect.width}px`);
    }

    function setActive(idx, { emit = true } = {}) {
        activeIndex = Math.max(0, Math.min(items.length - 1, idx));
        btnEls.forEach((btn, i) => {
            if (i === activeIndex) {
                btn.setAttribute('aria-current', 'page');
            } else {
                btn.removeAttribute('aria-current');
            }
        });
        requestAnimationFrame(syncThumb);
        if (emit && typeof onNavigate === 'function') {
            onNavigate(items[activeIndex], items.slice(0, activeIndex + 1));
        }
    }

    items.forEach((name, idx) => {
        const li = document.createElement('li');
        li.className = 'badge-breadcrumbs__item';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-breadcrumbs__link';
        btn.textContent = name;
        if (idx === activeIndex) {
            btn.setAttribute('aria-current', 'page');
        }
        btn.addEventListener('click', () => {
            if (idx !== activeIndex) setActive(idx, { emit: true });
        });

        btnEls.push(btn);
        li.appendChild(btn);

        if (idx < items.length - 1) {
            const sep = document.createElement('span');
            sep.className = 'badge-breadcrumbs__sep';
            sep.setAttribute('aria-hidden', 'true');
            sep.innerHTML = SEP_SVG;
            li.appendChild(sep);
        }

        ol.appendChild(li);
    });

    requestAnimationFrame(() => {
        syncThumb();
        requestAnimationFrame(() => ol.classList.add('is-ready'));
    });
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncThumb).observe(ol);
    }
    window.addEventListener('resize', syncThumb);

    nav.appendChild(ol);
    article.append(label, nav);
    return article;
}
