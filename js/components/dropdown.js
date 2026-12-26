const CHEVRON_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

const CHECK_SVG =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 4.5"/></svg>';

export function createDropdownBadge({
                                        labelText = 'Dropdown',
                                        options = ['Más reciente', 'Nombre A–Z', 'Mayor uso'],
                                        initialIndex = 0,
                                        onChange = null
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-dropdown';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-dropdown__label';
    label.textContent = labelText;

    const control = document.createElement('div');
    control.className = 'badge-dropdown__control';

    const menuId = `dropdown-menu-${Math.random().toString(36).slice(2, 8)}`;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'badge-dropdown__trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menuId);

    const valueText = document.createElement('span');
    valueText.className = 'badge-dropdown__value';

    const chevron = document.createElement('span');
    chevron.className = 'badge-dropdown__chevron';
    chevron.innerHTML = CHEVRON_SVG;

    trigger.append(valueText, chevron);

    const menu = document.createElement('div');
    menu.id = menuId;
    menu.className = 'badge-dropdown__menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', labelText);

    const total = Math.max(options.length, 1);
    let selectedIndex = ((initialIndex % total) + total) % total;
    let activeIndex = selectedIndex;
    let isOpen = false;
    const optionEls = [];

    function syncSelection({ emit = false } = {}) {
        valueText.textContent = options[selectedIndex] || '';
        optionEls.forEach((btn, idx) => {
            btn.setAttribute('aria-selected', String(idx === selectedIndex));
            btn.classList.toggle('is-active', idx === activeIndex);
        });
        if (emit && typeof onChange === 'function') {
            onChange(options[selectedIndex], selectedIndex);
        }
    }

    function handleOutsideClick(event) {
        if (!article.contains(event.target)) {
            closeMenu({ restoreFocus: false });
        }
    }

    function openMenu() {
        if (isOpen) return;
        isOpen = true;
        activeIndex = selectedIndex;
        article.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        syncSelection({ emit: false });
        document.addEventListener('pointerdown', handleOutsideClick);
        requestAnimationFrame(() => {
            if (optionEls[activeIndex]) optionEls[activeIndex].focus();
        });
    }

    function closeMenu({ restoreFocus = true } = {}) {
        if (!isOpen) return;
        isOpen = false;
        article.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        document.removeEventListener('pointerdown', handleOutsideClick);
        if (restoreFocus) trigger.focus();
    }

    function moveActive(nextIndex) {
        activeIndex = ((nextIndex % total) + total) % total;
        optionEls.forEach((btn, idx) => {
            btn.classList.toggle('is-active', idx === activeIndex);
        });
        if (optionEls[activeIndex]) optionEls[activeIndex].focus();
    }

    trigger.addEventListener('click', () => {
        if (isOpen) {
            closeMenu({ restoreFocus: true });
        } else {
            openMenu();
        }
    });

    trigger.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openMenu();
        } else if (event.key === 'Escape' && isOpen) {
            event.preventDefault();
            closeMenu({ restoreFocus: true });
        }
    });

    options.forEach((text, idx) => {
        const opt = document.createElement('button');
        opt.type = 'button';
        opt.className = 'badge-dropdown__option';
        opt.setAttribute('role', 'option');
        opt.setAttribute('aria-selected', String(idx === selectedIndex));

        const textEl = document.createElement('span');
        textEl.textContent = text;

        const check = document.createElement('span');
        check.className = 'badge-dropdown__check';
        check.innerHTML = CHECK_SVG;

        opt.append(textEl, check);

        opt.addEventListener('pointerenter', () => {
            activeIndex = idx;
            optionEls.forEach((el, i) => el.classList.toggle('is-active', i === activeIndex));
        });

        opt.addEventListener('click', () => {
            selectedIndex = idx;
            activeIndex = idx;
            syncSelection({ emit: true });
            closeMenu({ restoreFocus: true });
        });

        opt.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                moveActive(activeIndex + 1);
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                moveActive(activeIndex - 1);
            } else if (event.key === 'Home') {
                event.preventDefault();
                moveActive(0);
            } else if (event.key === 'End') {
                event.preventDefault();
                moveActive(total - 1);
            } else if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selectedIndex = idx;
                activeIndex = idx;
                syncSelection({ emit: true });
                closeMenu({ restoreFocus: true });
            } else if (event.key === 'Escape') {
                event.preventDefault();
                closeMenu({ restoreFocus: true });
            }
        });

        optionEls.push(opt);
        menu.appendChild(opt);
    });

    syncSelection({ emit: false });
    control.append(trigger, menu);
    article.append(label, control);
    return article;
}
