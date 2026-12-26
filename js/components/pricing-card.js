import { createToggleBadge } from './toggle.js';

const CHECK_SVG =
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 6.3L4.9 9L9.8 3.2"/></svg>';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createPricingCardBadge({
                                           labelText = 'Pricing Card',
                                           planName = 'Pro',
                                           monthlyPrice = 49,
                                           annualPrice = 39,
                                           features = [
                                               '40+ piezas UI/UX en vidrio',
                                               'Tokens de luz y cinética',
                                               'Soporte para proyectos ilimitados'
                                           ],
                                           ctaLabel = 'Elegir plan Pro',
                                           onSelect = null
                                       } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-pricing';
    article.setAttribute('aria-label', `${labelText}: ${planName}`);

    const head = document.createElement('div');
    head.className = 'badge-pricing__head';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-pricing__label';
    label.textContent = labelText;

    const pill = document.createElement('span');
    pill.className = 'badge-pricing__pill';
    pill.textContent = planName;

    head.append(label, pill);

    const surface = document.createElement('div');
    surface.className = 'badge-pricing__surface';

    let isAnnual = false;
    let activePriceSlot = null;
    let lastPrice = monthlyPrice;

    const billing = document.createElement('div');
    billing.className = 'badge-pricing__billing';

    const savePill = document.createElement('span');
    savePill.className = 'badge-pricing__save';
    savePill.textContent = '−20%';

    const priceRow = document.createElement('div');
    priceRow.className = 'badge-pricing__price-row';

    const priceViewport = document.createElement('div');
    priceViewport.className = 'badge-pricing__price-viewport';

    const unitEl = document.createElement('span');
    unitEl.className = 'badge-pricing__unit';
    unitEl.textContent = '/ mes';

    priceRow.append(priceViewport, unitEl);

    function renderPrice(amount, animate) {
        const formatted = `S/ ${amount}`;
        if (!activePriceSlot || !animate || prefersReducedMotion() || amount === lastPrice) {
            const first = document.createElement('span');
            first.className = 'badge-pricing__price-slot';
            first.textContent = formatted;
            priceViewport.replaceChildren(first);
            activePriceSlot = first;
            lastPrice = amount;
            return;
        }

        const dir = amount > lastPrice ? 'up' : 'down';
        const enterCls = dir === 'up' ? 'is-enter-up' : 'is-enter-down';
        const exitCls = dir === 'up' ? 'is-exit-up' : 'is-exit-down';
        const prev = activePriceSlot;

        let removed = false;
        const removePrev = () => {
            if (removed) return;
            removed = true;
            prev.remove();
        };

        prev.classList.remove('is-enter-up', 'is-enter-down');
        prev.classList.add(exitCls);
        prev.addEventListener('animationend', removePrev, { once: true });
        setTimeout(removePrev, 320);

        const next = document.createElement('span');
        next.className = `badge-pricing__price-slot ${enterCls}`;
        next.textContent = formatted;
        priceViewport.appendChild(next);

        activePriceSlot = next;
        lastPrice = amount;
    }

    const billingToggle = createToggleBadge({
        initialChecked: false,
        offLabel: 'Mensual',
        onLabel: 'Anual',
        onChange: (annual) => {
            isAnnual = annual;
            article.classList.toggle('is-annual', isAnnual);
            renderPrice(isAnnual ? annualPrice : monthlyPrice, true);
        }
    });

    billing.append(billingToggle, savePill);

    const list = document.createElement('ul');
    list.className = 'badge-pricing__features';

    features.forEach((feat) => {
        const li = document.createElement('li');
        li.className = 'badge-pricing__feature';

        const check = document.createElement('span');
        check.className = 'badge-pricing__check';
        check.setAttribute('aria-hidden', 'true');
        check.innerHTML = CHECK_SVG;

        const text = document.createElement('span');
        text.textContent = feat;

        li.append(check, text);
        list.appendChild(li);
    });

    const cta = document.createElement('button');
    cta.type = 'button';
    cta.className = 'badge-pricing__cta';
    cta.textContent = ctaLabel;

    cta.addEventListener('click', () => {
        const price = isAnnual ? annualPrice : monthlyPrice;
        const cycle = isAnnual ? 'anual' : 'mensual';
        if (typeof onSelect === 'function') {
            onSelect({ planName, price, cycle });
        }
    });

    renderPrice(monthlyPrice, false);
    surface.append(billing, priceRow, list, cta);
    article.append(head, surface);
    return article;
}
