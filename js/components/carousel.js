export function createCarouselBadge({
                                        slides = [],
                                        initialIndex = 0
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-carousel';
    article.setAttribute('aria-label', 'Carousel');
    article.tabIndex = 0;

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-carousel__label';
    label.textContent = 'Carousel';

    const stage = document.createElement('div');
    stage.className = 'badge-carousel__stage';

    const track = document.createElement('div');
    track.className = 'badge-carousel__track';

    const dotsRail = document.createElement('div');
    dotsRail.className = 'badge-carousel__dots-rail';

    const dotsTrack = document.createElement('div');
    dotsTrack.className = 'badge-carousel__dots-track';
    dotsTrack.setAttribute('role', 'tablist');
    dotsTrack.setAttribute('aria-label', 'Indicadores de diapositivas');

    const total = Math.max(slides.length, 1);
    let current = ((initialIndex % total) + total) % total;

    const slideEls = [];
    const dotEls = [];

    const VISIBLE_DOTS = 3;
    const DOT_STEP = 18;

    function getCircularDelta(index) {
        let diff = index - current;
        const half = total / 2;
        if (diff > half) diff -= total;
        if (diff < -half) diff += total;
        return diff;
    }

    function updateVisuals() {
        const stageWidth = stage.clientWidth || 256;
        const sideOffset = stageWidth * 0.58;

        slideEls.forEach((el, idx) => {
            const delta = getCircularDelta(idx);
            const isFocus = delta === 0;
            const absDelta = Math.abs(delta);

            el.classList.toggle('is-focus', isFocus);

            if (isFocus) {
                el.style.transform = 'translate(-50%, -50%) translateX(0px) scale(1)';
                el.style.opacity = '1';
                el.style.filter = 'none';
                el.style.zIndex = '3';
                el.style.pointerEvents = 'auto';
            } else if (absDelta === 1) {
                el.style.transform = `translate(-50%, -50%) translateX(${delta * sideOffset}px) scale(0.84)`;
                el.style.opacity = '0.52';
                el.style.filter = 'blur(0.4px)';
                el.style.zIndex = '2';
                el.style.pointerEvents = 'auto';
            } else {
                const direction = delta > 0 ? 1 : -1;
                el.style.transform = `translate(-50%, -50%) translateX(${direction * sideOffset * 1.95}px) scale(0.72)`;
                el.style.opacity = '0';
                el.style.filter = 'blur(1px)';
                el.style.zIndex = '1';
                el.style.pointerEvents = 'none';
            }
        });

        const maxWindowStart = Math.max(0, total - VISIBLE_DOTS);
        const windowStart = Math.max(0, Math.min(current - 1, maxWindowStart));
        const dotShift = -windowStart * DOT_STEP;
        dotsTrack.style.transform = `translate(${dotShift}px, -50%)`;

        dotEls.forEach((dot, idx) => {
            const isSelected = idx === current;
            dot.setAttribute('aria-selected', String(isSelected));
            dot.tabIndex = isSelected ? 0 : -1;
        });
    }

    function goTo(index, { focusDot = false } = {}) {
        current = ((index % total) + total) % total;
        updateVisuals();
        if (focusDot && dotEls[current]) {
            dotEls[current].focus();
        }
    }

    function handleKeyNavigation(event, { fromDot = false } = {}) {
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            goTo(current + 1, { focusDot: fromDot });
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            goTo(current - 1, { focusDot: fromDot });
        } else if (fromDot && event.key === 'Home') {
            event.preventDefault();
            goTo(0, { focusDot: true });
        } else if (fromDot && event.key === 'End') {
            event.preventDefault();
            goTo(total - 1, { focusDot: true });
        }
    }

    article.addEventListener('keydown', (event) => {
        if (event.target === article || event.target === stage) {
            handleKeyNavigation(event, { fromDot: false });
        }
    });

    slides.forEach((item, idx) => {
        const slide = document.createElement('div');
        slide.className = 'badge-carousel__slide';

        const img = document.createElement('img');
        img.className = 'badge-carousel__img';
        img.src = item.src;
        img.alt = item.alt || `Montaña ${idx + 1}`;
        img.loading = 'lazy';

        slide.appendChild(img);
        slide.addEventListener('click', () => goTo(idx));
        slideEls.push(slide);
        track.appendChild(slide);

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'badge-carousel__dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Diapositiva ${idx + 1}`);
        dot.setAttribute('aria-selected', String(idx === current));
        dot.tabIndex = idx === current ? 0 : -1;
        dot.addEventListener('click', () => goTo(idx, { focusDot: true }));
        dot.addEventListener('keydown', (event) => handleKeyNavigation(event, { fromDot: true }));
        dotEls.push(dot);
        dotsTrack.appendChild(dot);
    });

    stage.appendChild(track);
    dotsRail.appendChild(dotsTrack);
    article.append(label, stage, dotsRail);

    requestAnimationFrame(updateVisuals);
    window.addEventListener('resize', updateVisuals);

    return article;
}
