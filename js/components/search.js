const SEARCH_ICON_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';

export function createSearchBadge({
                                      labelText = 'Search',
                                      placeholder = 'Buscar pieza…',
                                      suggestions = [
                                          'Font',
                                          'Palette',
                                          'Toggle',
                                          'Input',
                                          'Toast',
                                          'Dots',
                                          'Carousel',
                                          'Navbar',
                                          'Stepper',
                                          'Counter',
                                          'Sidebar',
                                          'Skeleton',
                                          'Modal',
                                          'Buttons',
                                          'Progress',
                                          'Textarea',
                                          'Cart Drawer',
                                          'Radio',
                                          'Dropdown',
                                          'Product Card',
                                          'Search',
                                          'Date Picker',
                                          'Data Table',
                                          'Rating',
                                          'File Upload',
                                          'Marquee',
                                          'Checkbox',
                                          'Link',
                                          'Tabs',
                                          'Accordion',
                                          'Range Slider',
                                          'Chips',
                                          'Tooltip & Popover',
                                          'Command Palette',
                                          'OTP Input',
                                          'Alert',
                                          'Avatar',
                                          'Breadcrumbs',
                                          'Pagination',
                                          'Stat Card',
                                          'Pricing Card',
                                          'Timeline',
                                          'Empty State',
                                          'Drawer / Sheet'
                                      ],
                                      onSelect = null,
                                      onSubmit = null
                                  } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-search';
    article.setAttribute('aria-label', labelText);

    const inputId = `search-input-${Math.random().toString(36).slice(2, 8)}`;
    const listId = `search-list-${Math.random().toString(36).slice(2, 8)}`;

    const label = document.createElement('label');
    label.className = 'board-badge__label badge-search__label';
    label.htmlFor = inputId;
    label.textContent = labelText;

    const control = document.createElement('div');
    control.className = 'badge-search__control';

    const wrap = document.createElement('div');
    wrap.className = 'badge-search__wrap';

    const input = document.createElement('input');
    input.id = inputId;
    input.type = 'search';
    input.className = 'badge-search__field';
    input.placeholder = placeholder;
    input.autocomplete = 'off';
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', listId);

    const icon = document.createElement('span');
    icon.className = 'badge-search__icon';
    icon.innerHTML = SEARCH_ICON_SVG;

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'badge-search__clear';
    clearBtn.setAttribute('aria-label', 'Limpiar búsqueda');
    clearBtn.textContent = '×';

    wrap.append(input, icon, clearBtn);

    const results = document.createElement('div');
    results.id = listId;
    results.className = 'badge-search__results';
    results.setAttribute('role', 'listbox');
    results.setAttribute('aria-label', 'Sugerencias de búsqueda');

    let filtered = [...suggestions];
    let activeIndex = -1;
    let isOpen = false;

    function setOpen(nextOpen) {
        isOpen = nextOpen;
        article.classList.toggle('is-open', isOpen);
        input.setAttribute('aria-expanded', String(isOpen));
    }

    function renderResults() {
        const query = input.value.trim().toLowerCase();
        filtered = query
            ? suggestions.filter((item) => item.toLowerCase().includes(query))
            : [...suggestions];

        activeIndex = filtered.length ? 0 : -1;
        results.replaceChildren();

        if (!filtered.length) {
            const empty = document.createElement('div');
            empty.className = 'badge-search__empty';
            empty.textContent = 'Sin coincidencias';
            results.appendChild(empty);
            return;
        }

        filtered.slice(0, 6).forEach((item, idx) => {
            const opt = document.createElement('button');
            opt.type = 'button';
            opt.className = 'badge-search__option';
            opt.setAttribute('role', 'option');
            opt.setAttribute('aria-selected', String(idx === activeIndex));
            opt.classList.toggle('is-active', idx === activeIndex);
            opt.textContent = item;

            opt.addEventListener('pointerenter', () => {
                activeIndex = idx;
                syncActiveOption();
            });

            opt.addEventListener('click', () => {
                input.value = item;
                clearBtn.classList.toggle('is-visible', input.value.length > 0);
                setOpen(false);
                if (typeof onSelect === 'function') {
                    onSelect(item);
                }
                input.focus();
            });

            results.appendChild(opt);
        });
    }

    function syncActiveOption() {
        const opts = Array.from(results.querySelectorAll('.badge-search__option'));
        opts.forEach((opt, idx) => {
            const active = idx === activeIndex;
            opt.classList.toggle('is-active', active);
            opt.setAttribute('aria-selected', String(active));
        });
    }

    input.addEventListener('focus', () => {
        renderResults();
        setOpen(true);
    });

    input.addEventListener('input', () => {
        clearBtn.classList.toggle('is-visible', input.value.length > 0);
        renderResults();
        setOpen(true);
    });

    input.addEventListener('keydown', (event) => {
        const opts = Array.from(results.querySelectorAll('.badge-search__option'));
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (!isOpen) {
                renderResults();
                setOpen(true);
                return;
            }
            if (opts.length) {
                activeIndex = (activeIndex + 1) % opts.length;
                syncActiveOption();
            }
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (isOpen && opts.length) {
                activeIndex = (activeIndex - 1 + opts.length) % opts.length;
                syncActiveOption();
            }
        } else if (event.key === 'Enter') {
            if (isOpen && opts.length && activeIndex >= 0) {
                event.preventDefault();
                opts[activeIndex].click();
            } else if (typeof onSubmit === 'function') {
                event.preventDefault();
                onSubmit(input.value.trim());
                setOpen(false);
            }
        } else if (event.key === 'Escape') {
            setOpen(false);
        }
    });

    clearBtn.addEventListener('click', () => {
        input.value = '';
        clearBtn.classList.remove('is-visible');
        renderResults();
        setOpen(true);
        input.focus();
    });

    document.addEventListener('pointerdown', (event) => {
        if (!article.contains(event.target)) {
            setOpen(false);
        }
    });

    control.append(wrap, results);
    article.append(label, control);
    return article;
}
