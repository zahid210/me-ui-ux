const CHEVRON_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

const DEFAULT_ITEMS = [
    {
        title: '¿Cómo se integran estas piezas?',
        content: 'Cada componente es un módulo JS + CSS autónomo que comparte los mismos tokens de luz y tipografía.'
    },
    {
        title: '¿Por qué no hay bordes sólidos?',
        content: 'La jerarquía visual nace de capas translúcidas, reflejos especulares internos y sombras difusas.'
    },
    {
        title: '¿Funciona con teclado?',
        content: 'Sí, puedes recorrer los encabezados con flechas, Home y End, y expandir con Enter o Espacio.'
    }
];

export function createAccordionBadge({
                                         labelText = 'Accordion',
                                         items = DEFAULT_ITEMS,
                                         initialOpenIndex = 0,
                                         allowMultiple = false,
                                         onToggle = null
                                     } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-accordion';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-accordion__label';
    label.textContent = labelText;

    const list = document.createElement('div');
    list.className = 'badge-accordion__list';

    const uid = Math.random().toString(36).slice(2, 8);
    const triggers = [];
    const itemEls = [];
    const openSet = new Set();

    if (initialOpenIndex >= 0 && initialOpenIndex < items.length) {
        openSet.add(initialOpenIndex);
    }

    function syncVisuals() {
        itemEls.forEach((itemEl, idx) => {
            const isOpen = openSet.has(idx);
            itemEl.classList.toggle('is-open', isOpen);
            triggers[idx].setAttribute('aria-expanded', String(isOpen));
        });
    }

    function toggleIndex(idx) {
        const willOpen = !openSet.has(idx);
        if (!allowMultiple) {
            openSet.clear();
        }
        if (willOpen) {
            openSet.add(idx);
        } else {
            openSet.delete(idx);
        }
        syncVisuals();
        if (typeof onToggle === 'function') {
            onToggle(items[idx], willOpen, idx);
        }
    }

    function focusAt(index) {
        const total = triggers.length;
        if (!total) return;
        const next = ((index % total) + total) % total;
        triggers[next].focus();
    }

    items.forEach((entry, idx) => {
        const triggerId = `acc-${uid}-t-${idx}`;
        const panelId = `acc-${uid}-p-${idx}`;

        const itemEl = document.createElement('div');
        itemEl.className = 'badge-accordion__item';

        const trigger = document.createElement('button');
        trigger.id = triggerId;
        trigger.type = 'button';
        trigger.className = 'badge-accordion__trigger';
        trigger.setAttribute('aria-controls', panelId);
        trigger.setAttribute('aria-expanded', String(openSet.has(idx)));

        const title = document.createElement('span');
        title.textContent = entry.title;

        const chevron = document.createElement('span');
        chevron.className = 'badge-accordion__chevron';
        chevron.innerHTML = CHEVRON_SVG;

        trigger.append(title, chevron);

        trigger.addEventListener('click', () => toggleIndex(idx));
        trigger.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                focusAt(idx + 1);
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                focusAt(idx - 1);
            } else if (event.key === 'Home') {
                event.preventDefault();
                focusAt(0);
            } else if (event.key === 'End') {
                event.preventDefault();
                focusAt(triggers.length - 1);
            }
        });

        const collapse = document.createElement('div');
        collapse.id = panelId;
        collapse.className = 'badge-accordion__collapse';
        collapse.setAttribute('role', 'region');
        collapse.setAttribute('aria-labelledby', triggerId);

        const inner = document.createElement('div');
        inner.className = 'badge-accordion__inner';

        const content = document.createElement('p');
        content.className = 'badge-accordion__content';
        content.textContent = entry.content;

        inner.appendChild(content);
        collapse.appendChild(inner);
        itemEl.append(trigger, collapse);

        triggers.push(trigger);
        itemEls.push(itemEl);
        list.appendChild(itemEl);
    });

    syncVisuals();
    article.append(label, list);
    return article;
}
