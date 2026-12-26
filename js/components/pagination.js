function getVisiblePages(current, total) {
    if (total <= 5) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }
    if (current <= 3) {
        return [1, 2, 3, '…', total];
    }
    if (current >= total - 2) {
        return [1, '…', total - 2, total - 1, total];
    }
    return [1, '…', current - 1, current, current + 1, '…', total];
}

export function createPaginationBadge({
                                          labelText = 'Pagination',
                                          totalPages = 12,
                                          initialPage = 2,
                                          onChange = null
                                      } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-pagination';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-pagination__label';
    label.textContent = labelText;

    const nav = document.createElement('nav');
    nav.className = 'badge-pagination__nav';
    nav.setAttribute('aria-label', 'Paginación numérica');

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'badge-pagination__btn badge-pagination__btn--nav';
    prevBtn.setAttribute('aria-label', 'Página anterior');
    prevBtn.textContent = '‹';

    const pagesWrap = document.createElement('div');
    pagesWrap.className = 'badge-pagination__pages';

    const thumb = document.createElement('span');
    thumb.className = 'badge-pagination__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    pagesWrap.appendChild(thumb);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'badge-pagination__btn badge-pagination__btn--nav';
    nextBtn.setAttribute('aria-label', 'Página siguiente');
    nextBtn.textContent = '›';

    nav.append(prevBtn, pagesWrap, nextBtn);

    const safeTotal = Math.max(1, Number(totalPages) || 1);
    let current = Math.max(1, Math.min(safeTotal, Number(initialPage) || 1));

    function syncThumb() {
        const activeBtn = pagesWrap.querySelector('[aria-current="page"]');
        if (!activeBtn) return;
        pagesWrap.style.setProperty('--pg-x', `${activeBtn.offsetLeft}px`);
        pagesWrap.style.setProperty('--pg-w', `${activeBtn.offsetWidth}px`);
    }

    function render({ focusCurrent = false } = {}) {
        prevBtn.disabled = current <= 1;
        nextBtn.disabled = current >= safeTotal;

        Array.from(pagesWrap.children).forEach((child) => {
            if (child !== thumb) child.remove();
        });

        let activeBtn = null;

        getVisiblePages(current, safeTotal).forEach((entry) => {
            if (entry === '…') {
                const ell = document.createElement('span');
                ell.className = 'badge-pagination__ellipsis';
                ell.setAttribute('aria-hidden', 'true');
                ell.textContent = '…';
                pagesWrap.appendChild(ell);
                return;
            }

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'badge-pagination__btn';
            btn.textContent = String(entry);
            btn.setAttribute('aria-label', `Página ${entry}`);
            if (entry === current) {
                btn.setAttribute('aria-current', 'page');
                activeBtn = btn;
            }
            btn.addEventListener('click', () => goTo(entry, { focusCurrent: true }));
            pagesWrap.appendChild(btn);
        });

        requestAnimationFrame(syncThumb);
        if (focusCurrent && activeBtn) {
            activeBtn.focus();
        }
    }

    function goTo(nextPage, { emit = true, focusCurrent = false } = {}) {
        const clamped = Math.max(1, Math.min(safeTotal, nextPage));
        if (clamped === current && emit) return;
        current = clamped;
        render({ focusCurrent });
        if (emit && typeof onChange === 'function') {
            onChange(current, safeTotal);
        }
    }

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    render({ focusCurrent: false });
    requestAnimationFrame(() => {
        syncThumb();
        requestAnimationFrame(() => pagesWrap.classList.add('is-ready'));
    });
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncThumb).observe(pagesWrap);
    }

    article.append(label, nav);
    return article;
}
