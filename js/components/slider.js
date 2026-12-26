function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

function snapToStep(val, min, max, step) {
    const snapped = Math.round((val - min) / step) * step + min;
    return clamp(Number(snapped.toFixed(4)), min, max);
}

function buildSingleSlider({
                               name = 'Opacidad',
                               min = 0,
                               max = 100,
                               step = 1,
                               initialValue = 72,
                               format = (v) => `${v}%`,
                               onChange = null
                           }) {
    const block = document.createElement('div');
    block.className = 'badge-slider__block';

    const top = document.createElement('div');
    top.className = 'badge-slider__row-top';

    const nameEl = document.createElement('span');
    nameEl.className = 'badge-slider__name';
    nameEl.textContent = name;

    const readout = document.createElement('span');
    readout.className = 'badge-slider__readout';

    top.append(nameEl, readout);

    const trackWrap = document.createElement('div');
    trackWrap.className = 'badge-slider__track-wrap';

    const rail = document.createElement('div');
    rail.className = 'badge-slider__rail';

    const fill = document.createElement('div');
    fill.className = 'badge-slider__fill';
    rail.appendChild(fill);

    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'badge-slider__thumb';
    thumb.setAttribute('role', 'slider');
    thumb.setAttribute('aria-label', name);
    thumb.setAttribute('aria-valuemin', String(min));
    thumb.setAttribute('aria-valuemax', String(max));

    trackWrap.append(rail, thumb);
    block.append(top, trackWrap);

    let value = snapToStep(initialValue, min, max, step);

    function syncVisual() {
        const pct = ((value - min) / Math.max(1, max - min)) * 100;
        fill.style.setProperty('--fill-start', '0%');
        fill.style.setProperty('--fill-span', `${pct}%`);
        thumb.style.setProperty('--thumb-pos', `${pct}%`);
        thumb.setAttribute('aria-valuenow', String(value));
        thumb.setAttribute('aria-valuetext', format(value));
        readout.textContent = format(value);
    }

    function setValue(nextVal, { emit = false } = {}) {
        const snapped = snapToStep(nextVal, min, max, step);
        if (snapped === value && !emit) return;
        const changed = snapped !== value;
        value = snapped;
        syncVisual();
        if (emit && changed && typeof onChange === 'function') {
            onChange(value, format(value));
        }
    }

    function valueFromClientX(clientX) {
        const rect = trackWrap.getBoundingClientRect();
        if (!rect.width) return value;
        const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
        return min + ratio * (max - min);
    }

    trackWrap.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        thumb.focus();
        setValue(valueFromClientX(event.clientX), { emit: false });

        let hasMoved = false;
        const onMove = (moveEvent) => {
            if (!hasMoved) {
                hasMoved = true;
                trackWrap.classList.add('is-dragging');
                thumb.classList.add('is-dragging');
            }
            setValue(valueFromClientX(moveEvent.clientX), { emit: false });
        };

        const onUp = () => {
            trackWrap.classList.remove('is-dragging');
            thumb.classList.remove('is-dragging');
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            if (typeof onChange === 'function') {
                onChange(value, format(value));
            }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    });

    thumb.addEventListener('keydown', (event) => {
        const bigStep = step * 10;
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            setValue(value + step, { emit: true });
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            setValue(value - step, { emit: true });
        } else if (event.key === 'PageUp') {
            event.preventDefault();
            setValue(value + bigStep, { emit: true });
        } else if (event.key === 'PageDown') {
            event.preventDefault();
            setValue(value - bigStep, { emit: true });
        } else if (event.key === 'Home') {
            event.preventDefault();
            setValue(min, { emit: true });
        } else if (event.key === 'End') {
            event.preventDefault();
            setValue(max, { emit: true });
        }
    });

    syncVisual();
    return block;
}

function buildRangeSlider({
                              name = 'Rango de precio',
                              min = 0,
                              max = 1000,
                              step = 20,
                              initialStart = 180,
                              initialEnd = 720,
                              format = (v) => `S/ ${v}`,
                              onChange = null
                          }) {
    const block = document.createElement('div');
    block.className = 'badge-slider__block';

    const top = document.createElement('div');
    top.className = 'badge-slider__row-top';

    const nameEl = document.createElement('span');
    nameEl.className = 'badge-slider__name';
    nameEl.textContent = name;

    const readout = document.createElement('span');
    readout.className = 'badge-slider__readout';

    top.append(nameEl, readout);

    const trackWrap = document.createElement('div');
    trackWrap.className = 'badge-slider__track-wrap';

    const rail = document.createElement('div');
    rail.className = 'badge-slider__rail';

    const fill = document.createElement('div');
    fill.className = 'badge-slider__fill';
    rail.appendChild(fill);

    const startThumb = document.createElement('button');
    startThumb.type = 'button';
    startThumb.className = 'badge-slider__thumb';
    startThumb.setAttribute('role', 'slider');
    startThumb.setAttribute('aria-label', `${name} mínimo`);

    const endThumb = document.createElement('button');
    endThumb.type = 'button';
    endThumb.className = 'badge-slider__thumb';
    endThumb.setAttribute('role', 'slider');
    endThumb.setAttribute('aria-label', `${name} máximo`);

    trackWrap.append(rail, startThumb, endThumb);
    block.append(top, trackWrap);

    let startVal = snapToStep(initialStart, min, max - step, step);
    let endVal = snapToStep(Math.max(initialEnd, startVal + step), min + step, max, step);

    function formatRange() {
        return `${format(startVal)} – ${format(endVal)}`;
    }

    function syncVisual() {
        const spanTotal = Math.max(1, max - min);
        const startPct = ((startVal - min) / spanTotal) * 100;
        const endPct = ((endVal - min) / spanTotal) * 100;

        fill.style.setProperty('--fill-start', `${startPct}%`);
        fill.style.setProperty('--fill-span', `${Math.max(0, endPct - startPct)}%`);

        startThumb.style.setProperty('--thumb-pos', `${startPct}%`);
        startThumb.setAttribute('aria-valuemin', String(min));
        startThumb.setAttribute('aria-valuemax', String(endVal - step));
        startThumb.setAttribute('aria-valuenow', String(startVal));
        startThumb.setAttribute('aria-valuetext', format(startVal));

        endThumb.style.setProperty('--thumb-pos', `${endPct}%`);
        endThumb.setAttribute('aria-valuemin', String(startVal + step));
        endThumb.setAttribute('aria-valuemax', String(max));
        endThumb.setAttribute('aria-valuenow', String(endVal));
        endThumb.setAttribute('aria-valuetext', format(endVal));

        readout.textContent = formatRange();
    }

    function updateHandle(which, nextVal, { emit = false } = {}) {
        let changed = false;
        if (which === 'start') {
            const clamped = snapToStep(nextVal, min, endVal - step, step);
            changed = clamped !== startVal;
            startVal = clamped;
        } else {
            const clamped = snapToStep(nextVal, startVal + step, max, step);
            changed = clamped !== endVal;
            endVal = clamped;
        }
        syncVisual();
        if (emit && changed && typeof onChange === 'function') {
            onChange([startVal, endVal], formatRange());
        }
    }

    function valueFromClientX(clientX) {
        const rect = trackWrap.getBoundingClientRect();
        if (!rect.width) return startVal;
        const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
        return min + ratio * (max - min);
    }

    trackWrap.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        let activeHandle;
        if (event.target === startThumb) {
            activeHandle = 'start';
        } else if (event.target === endThumb) {
            activeHandle = 'end';
        } else {
            const raw = valueFromClientX(event.clientX);
            activeHandle = Math.abs(raw - startVal) <= Math.abs(raw - endVal) ? 'start' : 'end';
        }

        const activeEl = activeHandle === 'start' ? startThumb : endThumb;
        activeEl.focus();
        updateHandle(activeHandle, valueFromClientX(event.clientX), { emit: false });

        let hasMoved = false;
        const onMove = (moveEvent) => {
            if (!hasMoved) {
                hasMoved = true;
                trackWrap.classList.add('is-dragging');
                activeEl.classList.add('is-dragging');
            }
            updateHandle(activeHandle, valueFromClientX(moveEvent.clientX), { emit: false });
        };

        const onUp = () => {
            trackWrap.classList.remove('is-dragging');
            activeEl.classList.remove('is-dragging');
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            if (typeof onChange === 'function') {
                onChange([startVal, endVal], formatRange());
            }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    });

    function bindKeyNav(thumbEl, which) {
        thumbEl.addEventListener('keydown', (event) => {
            const cur = which === 'start' ? startVal : endVal;
            if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                event.preventDefault();
                updateHandle(which, cur + step, { emit: true });
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                event.preventDefault();
                updateHandle(which, cur - step, { emit: true });
            } else if (event.key === 'Home') {
                event.preventDefault();
                updateHandle(which, which === 'start' ? min : startVal + step, { emit: true });
            } else if (event.key === 'End') {
                event.preventDefault();
                updateHandle(which, which === 'start' ? endVal - step : max, { emit: true });
            }
        });
    }

    bindKeyNav(startThumb, 'start');
    bindKeyNav(endThumb, 'end');

    syncVisual();
    return block;
}

export function createSliderBadge({
                                      labelText = 'Range Slider',
                                      initialSingle = 72,
                                      initialRange = [180, 720],
                                      onSingleChange = null,
                                      onRangeChange = null
                                  } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-slider';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-slider__label';
    label.textContent = labelText;

    const stack = document.createElement('div');
    stack.className = 'badge-slider__stack';

    stack.append(
        buildSingleSlider({
            name: 'Opacidad',
            min: 0,
            max: 100,
            step: 1,
            initialValue: initialSingle,
            format: (v) => `${v}%`,
            onChange: onSingleChange
        }),
        buildRangeSlider({
            name: 'Precio',
            min: 0,
            max: 1000,
            step: 20,
            initialStart: initialRange[0],
            initialEnd: initialRange[1],
            format: (v) => `S/ ${v}`,
            onChange: onRangeChange
        })
    );

    article.append(label, stack);
    return article;
}
