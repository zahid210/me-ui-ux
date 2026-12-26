import { createCounterBadge } from './counter.js';

function formatCurrency(amount) {
    return `S/ ${amount.toFixed(2)}`;
}

export function createProductCardBadge({
                                           tag = 'Nuevo',
                                           title = 'Pack Láminas A4',
                                           description = '30 piezas UI/UX listas para imprimir y estudiar.',
                                           price = 28,
                                           imageSrc = 'https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcRdwUFFeHfZn-UFa_wduZswB1SVt8cBNJ4pYqPMs4mduxYaeWstMW3UJnNWSlHBy-qsMMHpXjAJ3ehX_7s',
                                           imageAlt = 'Vista previa del producto',
                                           onAdd = null
                                       } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-product-card';
    article.setAttribute('aria-label', `Producto: ${title}`);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-product-card__label';
    label.textContent = 'Product Card';

    const surface = document.createElement('div');
    surface.className = 'badge-product-card__surface';

    const media = document.createElement('div');
    media.className = 'badge-product-card__media';

    const img = document.createElement('img');
    img.className = 'badge-product-card__img';
    img.src = imageSrc;
    img.alt = imageAlt;
    img.loading = 'lazy';

    media.appendChild(img);

    if (tag) {
        const tagEl = document.createElement('span');
        tagEl.className = 'badge-product-card__tag';
        tagEl.textContent = tag;
        media.appendChild(tagEl);
    }

    const body = document.createElement('div');
    body.className = 'badge-product-card__body';

    const row = document.createElement('div');
    row.className = 'badge-product-card__row';

    const titleEl = document.createElement('h3');
    titleEl.className = 'badge-product-card__title';
    titleEl.textContent = title;

    const priceEl = document.createElement('span');
    priceEl.className = 'badge-product-card__price';
    priceEl.textContent = formatCurrency(price);

    row.append(titleEl, priceEl);

    const descEl = document.createElement('p');
    descEl.className = 'badge-product-card__desc';
    descEl.textContent = description;

    body.append(row, descEl);

    const actions = document.createElement('div');
    actions.className = 'badge-product-card__actions';

    let qty = 1;

    const counter = createCounterBadge({
        initialValue: 1,
        min: 1,
        max: 20,
        step: 1,
        onChange: (nextVal) => {
            qty = nextVal;
            priceEl.textContent = formatCurrency(price * qty);
        }
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'badge-product-card__add';
    addBtn.textContent = 'Agregar';

    addBtn.addEventListener('click', () => {
        if (typeof onAdd === 'function') {
            onAdd({ title, price, qty, total: price * qty });
        }
    });

    actions.append(counter, addBtn);
    surface.append(media, body, actions);
    article.append(label, surface);
    return article;
}
