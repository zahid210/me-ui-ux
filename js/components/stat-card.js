const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const DEFAULT_PERIODS = [
    {
        key: '7D',
        numeric: 4820,
        formatted: 'S/ 4,820',
        trend: '+12.4%',
        positive: true,
        caption: 'Ingresos últimos 7 días',
        points: [26, 31, 28, 35, 39, 36, 44]
    },
    {
        key: '30D',
        numeric: 18940,
        formatted: 'S/ 18,940',
        trend: '+18.2%',
        positive: true,
        caption: 'Ingresos últimos 30 días',
        points: [18, 22, 25, 21, 30, 34, 42]
    },
    {
        key: '90D',
        numeric: 52100,
        formatted: 'S/ 52,100',
        trend: '-2.1%',
        positive: false,
        caption: 'Ingresos último trimestre',
        points: [40, 38, 42, 35, 36, 33, 34]
    }
];

function buildSmoothCurve(coords) {
    if (coords.length < 2) return '';
    let d = `M${coords[0][0]},${coords[0][1]}`;
    for (let i = 0; i < coords.length - 1; i += 1) {
        const p0 = coords[Math.max(0, i - 1)];
        const p1 = coords[i];
        const p2 = coords[i + 1];
        const p3 = coords[Math.min(coords.length - 1, i + 2)];

        const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
        const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
        const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
        const cp2y = p2[1] - (p3[1] - p1[1]) / 6;

        d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d;
}

function buildSparkline(points, gradId, animate) {
    const w = 208;
    const h = 52;
    const padX = 6;
    const padY = 8;
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = Math.max(1, max - min);

    const coords = points.map((val, idx) => {
        const x = padX + (idx / Math.max(1, points.length - 1)) * (w - padX * 2);
        const y = h - padY - ((val - min) / range) * (h - padY * 2);
        return [Number(x.toFixed(1)), Number(y.toFixed(1))];
    });

    const linePath = buildSmoothCurve(coords);
    const areaPath = `${linePath} L${coords[coords.length - 1][0]},${h} L${coords[0][0]},${h} Z`;
    const [lastX, lastY] = coords[coords.length - 1];

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'badge-stat__spark');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(ns, 'defs');
    const grad = document.createElementNS(ns, 'linearGradient');
    grad.setAttribute('id', gradId);
    grad.setAttribute('x1', '0');
    grad.setAttribute('y1', '0');
    grad.setAttribute('x2', '0');
    grad.setAttribute('y2', '1');

    const stop1 = document.createElementNS(ns, 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('stop-color', 'rgba(29, 29, 31, 0.16)');

    const stop2 = document.createElementNS(ns, 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('stop-color', 'rgba(29, 29, 31, 0)');

    grad.append(stop1, stop2);
    defs.appendChild(grad);

    const area = document.createElementNS(ns, 'path');
    area.setAttribute('class', 'badge-stat__spark-area');
    area.setAttribute('d', areaPath);
    area.setAttribute('fill', `url(#${gradId})`);

    const line = document.createElementNS(ns, 'path');
    line.setAttribute('class', 'badge-stat__spark-line');
    line.setAttribute('d', linePath);

    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('class', 'badge-stat__spark-dot');
    dot.setAttribute('cx', String(lastX));
    dot.setAttribute('cy', String(lastY));
    dot.setAttribute('r', '3.6');

    svg.append(defs, area, line, dot);

    if (animate && !prefersReducedMotion()) {
        area.classList.add('is-entering');
        requestAnimationFrame(() => {
            const len = typeof line.getTotalLength === 'function' ? line.getTotalLength() : 260;
            line.style.transition = 'none';
            line.style.strokeDasharray = `${len}`;
            line.style.strokeDashoffset = `${len}`;
            line.getBoundingClientRect();
            line.style.transition = '';
            line.style.strokeDashoffset = '0';
            area.classList.remove('is-entering');
        });
    }

    return svg;
}

export function createStatCardBadge({
                                        labelText = 'Stat Card',
                                        periods = DEFAULT_PERIODS,
                                        initialIndex = 1,
                                        onPeriodChange = null
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-stat';
    article.setAttribute('aria-label', labelText);

    const head = document.createElement('div');
    head.className = 'badge-stat__head';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-stat__label';
    label.textContent = labelText;

    const periodsWrap = document.createElement('div');
    periodsWrap.className = 'badge-stat__periods';
    periodsWrap.setAttribute('role', 'group');
    periodsWrap.setAttribute('aria-label', 'Periodo de métricas');

    const thumb = document.createElement('span');
    thumb.className = 'badge-stat__period-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    periodsWrap.appendChild(thumb);

    head.append(label, periodsWrap);

    const surface = document.createElement('div');
    surface.className = 'badge-stat__surface';

    const metricRow = document.createElement('div');
    metricRow.className = 'badge-stat__metric-row';

    const viewport = document.createElement('div');
    viewport.className = 'badge-stat__viewport';

    const trendEl = document.createElement('span');
    trendEl.className = 'badge-stat__trend';

    metricRow.append(viewport, trendEl);

    const captionEl = document.createElement('span');
    captionEl.className = 'badge-stat__caption';

    const sparkWrap = document.createElement('div');
    sparkWrap.className = 'badge-stat__spark-wrap';

    surface.append(metricRow, captionEl, sparkWrap);

    const gradId = `stat-grad-${Math.random().toString(36).slice(2, 8)}`;
    let currentIdx = Math.max(0, Math.min(periods.length - 1, initialIndex));
    let activeSlot = null;
    let lastNumeric = null;
    const periodBtns = [];

    function syncThumb() {
        const active = periodBtns[currentIdx];
        if (!active) return;
        periodsWrap.style.setProperty('--stat-thumb-x', `${active.offsetLeft}px`);
        periodsWrap.style.setProperty('--stat-thumb-w', `${active.offsetWidth}px`);
    }

    function renderValue(entry, animate) {
        if (!activeSlot || !animate || prefersReducedMotion() || lastNumeric === entry.numeric) {
            const next = document.createElement('span');
            next.className = 'badge-stat__value';
            next.textContent = entry.formatted;
            viewport.replaceChildren(next);
            activeSlot = next;
            lastNumeric = entry.numeric;
            return;
        }

        const dir = entry.numeric > lastNumeric ? 'up' : 'down';
        const enterCls = dir === 'up' ? 'is-enter-up' : 'is-enter-down';
        const exitCls = dir === 'up' ? 'is-exit-up' : 'is-exit-down';
        const prev = activeSlot;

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
        next.className = `badge-stat__value ${enterCls}`;
        next.textContent = entry.formatted;
        viewport.appendChild(next);

        activeSlot = next;
        lastNumeric = entry.numeric;
    }

    function selectPeriod(idx, { animate = true, emit = true } = {}) {
        currentIdx = idx;
        const entry = periods[currentIdx];

        periodBtns.forEach((btn, i) => {
            btn.setAttribute('aria-pressed', String(i === currentIdx));
        });

        requestAnimationFrame(syncThumb);
        renderValue(entry, animate);
        trendEl.textContent = entry.trend;
        trendEl.classList.toggle('is-down', !entry.positive);
        captionEl.textContent = entry.caption;
        sparkWrap.replaceChildren(buildSparkline(entry.points, gradId, animate));

        if (emit && typeof onPeriodChange === 'function') {
            onPeriodChange(entry);
        }
    }

    periods.forEach((entry, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-stat__period';
        btn.textContent = entry.key;
        btn.addEventListener('click', () => {
            if (idx !== currentIdx) selectPeriod(idx, { animate: true, emit: true });
        });
        periodBtns.push(btn);
        periodsWrap.appendChild(btn);
    });

    selectPeriod(currentIdx, { animate: false, emit: false });
    requestAnimationFrame(() => {
        syncThumb();
        requestAnimationFrame(() => periodsWrap.classList.add('is-ready'));
    });
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncThumb).observe(periodsWrap);
    }

    article.append(head, surface);
    return article;
}
