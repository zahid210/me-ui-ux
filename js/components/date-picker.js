const CALENDAR_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M3 10h18"/></svg>';

const PREV_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

const NEXT_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];
const MONTHS = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre'
];
const MONTHS_SHORT = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic'
];

function isSameDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

function formatDate(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

export function createDatePickerBadge({
                                          labelText = 'Date Picker',
                                          initialDate = new Date(),
                                          onChange = null
                                      } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-date-picker';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-date-picker__label';
    label.textContent = labelText;

    const control = document.createElement('div');
    control.className = 'badge-date-picker__control';

    const popoverId = `date-popover-${Math.random().toString(36).slice(2, 8)}`;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'badge-date-picker__trigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', popoverId);

    const valueText = document.createElement('span');
    valueText.className = 'badge-date-picker__value';

    const icon = document.createElement('span');
    icon.className = 'badge-date-picker__icon';
    icon.innerHTML = CALENDAR_SVG;

    trigger.append(valueText, icon);

    const popover = document.createElement('div');
    popover.id = popoverId;
    popover.className = 'badge-date-picker__popover';
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-label', 'Selector de fecha');

    // Encabezado fijo y alineado: [ < ]  [ Mes · Año ]  [ > ]
    const header = document.createElement('div');
    header.className = 'badge-date-picker__header';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'badge-date-picker__nav';
    prevBtn.innerHTML = PREV_SVG;

    const selectors = document.createElement('div');
    selectors.className = 'badge-date-picker__selectors';

    const monthBtn = document.createElement('button');
    monthBtn.type = 'button';
    monthBtn.className = 'badge-date-picker__seg-btn';
    monthBtn.setAttribute('aria-pressed', 'false');
    monthBtn.setAttribute('aria-label', 'Ver meses');

    const sep = document.createElement('span');
    sep.className = 'badge-date-picker__sep';
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '·';

    const yearBtn = document.createElement('button');
    yearBtn.type = 'button';
    yearBtn.className = 'badge-date-picker__seg-btn';
    yearBtn.setAttribute('aria-pressed', 'false');
    yearBtn.setAttribute('aria-label', 'Ver años');

    selectors.append(monthBtn, sep, yearBtn);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'badge-date-picker__nav';
    nextBtn.innerHTML = NEXT_SVG;

    header.append(prevBtn, selectors, nextBtn);

    // Escenario único: las 3 vistas ocupan el mismo espacio y solo 1 tiene .is-active
    const stage = document.createElement('div');
    stage.className = 'badge-date-picker__stage';

    // Vista Días
    const calendarView = document.createElement('div');
    calendarView.className = 'badge-date-picker__view badge-date-picker__calendar is-active';

    const weekdaysRow = document.createElement('div');
    weekdaysRow.className = 'badge-date-picker__weekdays';
    WEEKDAYS.forEach((dayName) => {
        const span = document.createElement('span');
        span.className = 'badge-date-picker__weekday';
        span.textContent = dayName;
        weekdaysRow.appendChild(span);
    });

    const grid = document.createElement('div');
    grid.className = 'badge-date-picker__grid';
    grid.setAttribute('role', 'grid');

    calendarView.append(weekdaysRow, grid);

    // Vista Meses (3x4)
    const monthsView = document.createElement('div');
    monthsView.className = 'badge-date-picker__view badge-date-picker__months';

    const monthOptionEls = MONTHS_SHORT.map((shortName, monthIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-date-picker__month-opt';
        btn.textContent = shortName;
        btn.addEventListener('click', () => {
            viewDate = new Date(viewDate.getFullYear(), monthIdx, 1);
            focusedDate = new Date(viewDate.getFullYear(), monthIdx, 1);
            switchMode('days', { focusDay: true });
        });
        monthsView.appendChild(btn);
        return btn;
    });

    // Vista Años (3x4)
    const yearsView = document.createElement('div');
    yearsView.className = 'badge-date-picker__view badge-date-picker__years';

    stage.append(calendarView, monthsView, yearsView);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'badge-date-picker__footer';

    const hintEl = document.createElement('span');
    hintEl.className = 'badge-date-picker__hint';

    const todayBtn = document.createElement('button');
    todayBtn.type = 'button';
    todayBtn.className = 'badge-date-picker__today';
    todayBtn.textContent = 'Hoy';

    footer.append(hintEl, todayBtn);
    popover.append(header, stage, footer);

    const today = new Date();
    let selectedDate = new Date(
        initialDate.getFullYear(),
        initialDate.getMonth(),
        initialDate.getDate()
    );
    let viewDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    let yearPageStart = Math.floor(viewDate.getFullYear() / 12) * 12;
    let focusedDate = new Date(selectedDate);
    let isOpen = false;
    let mode = 'days'; // 'days' | 'months' | 'years'

    function syncTrigger() {
        valueText.textContent = formatDate(selectedDate);
    }

    function syncHeader() {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();

        monthBtn.textContent = MONTHS[month];
        yearBtn.textContent = String(year);

        monthBtn.setAttribute('aria-pressed', String(mode === 'months'));
        yearBtn.setAttribute('aria-pressed', String(mode === 'years'));

        if (mode === 'years') {
            prevBtn.setAttribute('aria-label', 'Bloque anterior de años');
            nextBtn.setAttribute('aria-label', 'Bloque siguiente de años');
            hintEl.textContent = `${yearPageStart} – ${yearPageStart + 11}`;
        } else if (mode === 'months') {
            prevBtn.setAttribute('aria-label', 'Año anterior');
            nextBtn.setAttribute('aria-label', 'Año siguiente');
            hintEl.textContent = `Año ${year}`;
        } else {
            prevBtn.setAttribute('aria-label', 'Mes anterior');
            nextBtn.setAttribute('aria-label', 'Mes siguiente');
            hintEl.textContent = 'Selecciona un día';
        }
    }

    function renderMonthsGrid() {
        const activeMonth = viewDate.getMonth();
        monthOptionEls.forEach((btn, idx) => {
            btn.classList.toggle('is-current', idx === activeMonth);
        });
    }

    function renderYearsGrid() {
        yearsView.replaceChildren();
        const activeYear = viewDate.getFullYear();

        for (let y = yearPageStart; y < yearPageStart + 12; y += 1) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'badge-date-picker__year-opt';
            btn.textContent = String(y);
            btn.classList.toggle('is-current', y === activeYear);

            btn.addEventListener('click', () => {
                viewDate = new Date(y, viewDate.getMonth(), 1);
                focusedDate = new Date(y, viewDate.getMonth(), 1);
                switchMode('months');
            });

            yearsView.appendChild(btn);
        }
    }

    function renderCalendar({ focusDay = false } = {}) {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        grid.replaceChildren();

        const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();

        let buttonToFocus = null;

        for (let i = 0; i < 42; i += 1) {
            let cellDate;
            let outside = false;

            if (i < firstDayIndex) {
                cellDate = new Date(year, month - 1, prevMonthDays - firstDayIndex + 1 + i);
                outside = true;
            } else if (i >= firstDayIndex + daysInMonth) {
                cellDate = new Date(year, month + 1, i - (firstDayIndex + daysInMonth) + 1);
                outside = true;
            } else {
                cellDate = new Date(year, month, i - firstDayIndex + 1);
            }

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'badge-date-picker__day';
            btn.textContent = String(cellDate.getDate());
            btn.setAttribute('aria-label', formatDate(cellDate));

            if (outside) btn.classList.add('is-outside');
            if (isSameDay(cellDate, today)) btn.classList.add('is-today');
            if (isSameDay(cellDate, selectedDate)) {
                btn.classList.add('is-selected');
                btn.setAttribute('aria-pressed', 'true');
            } else {
                btn.setAttribute('aria-pressed', 'false');
            }

            const isFocused = isSameDay(cellDate, focusedDate);
            btn.tabIndex = isFocused ? 0 : -1;
            if (isFocused) buttonToFocus = btn;

            btn.addEventListener('click', () => {
                selectedDate = new Date(cellDate);
                focusedDate = new Date(cellDate);
                syncTrigger();
                if (typeof onChange === 'function') {
                    onChange(new Date(selectedDate), formatDate(selectedDate));
                }
                closePopover({ restoreFocus: true });
            });

            btn.addEventListener('keydown', (event) => {
                const next = new Date(cellDate);
                if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    next.setDate(next.getDate() + 1);
                } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    next.setDate(next.getDate() - 1);
                } else if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    next.setDate(next.getDate() + 7);
                } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    next.setDate(next.getDate() - 7);
                } else if (event.key === 'Home') {
                    event.preventDefault();
                    next.setDate(1);
                } else if (event.key === 'End') {
                    event.preventDefault();
                    next.setMonth(next.getMonth() + 1, 0);
                } else if (event.key === 'Escape') {
                    event.preventDefault();
                    closePopover({ restoreFocus: true });
                    return;
                } else {
                    return;
                }

                focusedDate = next;
                viewDate = new Date(next.getFullYear(), next.getMonth(), 1);
                yearPageStart = Math.floor(viewDate.getFullYear() / 12) * 12;
                syncHeader();
                renderCalendar({ focusDay: true });
            });

            grid.appendChild(btn);
        }

        if (focusDay && buttonToFocus && mode === 'days') {
            buttonToFocus.focus();
        }
    }

    function switchMode(nextMode, { focusDay = false } = {}) {
        mode = nextMode;
        syncHeader();

        calendarView.classList.toggle('is-active', mode === 'days');
        monthsView.classList.toggle('is-active', mode === 'months');
        yearsView.classList.toggle('is-active', mode === 'years');

        if (mode === 'days') renderCalendar({ focusDay });
        if (mode === 'months') renderMonthsGrid();
        if (mode === 'years') renderYearsGrid();
    }

    function handleOutsideClick(event) {
        if (!article.contains(event.target)) {
            closePopover({ restoreFocus: false });
        }
    }

    function openPopover() {
        if (isOpen) return;
        isOpen = true;
        focusedDate = new Date(selectedDate);
        viewDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        yearPageStart = Math.floor(viewDate.getFullYear() / 12) * 12;
        article.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        switchMode('days', { focusDay: false });
        document.addEventListener('pointerdown', handleOutsideClick);
        requestAnimationFrame(() => renderCalendar({ focusDay: true }));
    }

    function closePopover({ restoreFocus = true } = {}) {
        if (!isOpen) return;
        isOpen = false;
        mode = 'days';
        article.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        document.removeEventListener('pointerdown', handleOutsideClick);
        if (restoreFocus) trigger.focus();
    }

    trigger.addEventListener('click', () => {
        if (isOpen) {
            closePopover({ restoreFocus: true });
        } else {
            openPopover();
        }
    });

    popover.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            if (mode !== 'days') {
                switchMode('days', { focusDay: true });
            } else {
                closePopover({ restoreFocus: true });
            }
        }
    });

    monthBtn.addEventListener('click', () => {
        switchMode(mode === 'months' ? 'days' : 'months');
    });

    yearBtn.addEventListener('click', () => {
        if (mode === 'years') {
            switchMode('days', { focusDay: true });
        } else {
            yearPageStart = Math.floor(viewDate.getFullYear() / 12) * 12;
            switchMode('years');
        }
    });

    prevBtn.addEventListener('click', () => {
        if (mode === 'years') {
            yearPageStart -= 12;
            renderYearsGrid();
            syncHeader();
        } else if (mode === 'months') {
            viewDate.setFullYear(viewDate.getFullYear() - 1);
            renderMonthsGrid();
            syncHeader();
        } else {
            viewDate.setMonth(viewDate.getMonth() - 1);
            renderCalendar({ focusDay: false });
            syncHeader();
        }
    });

    nextBtn.addEventListener('click', () => {
        if (mode === 'years') {
            yearPageStart += 12;
            renderYearsGrid();
            syncHeader();
        } else if (mode === 'months') {
            viewDate.setFullYear(viewDate.getFullYear() + 1);
            renderMonthsGrid();
            syncHeader();
        } else {
            viewDate.setMonth(viewDate.getMonth() + 1);
            renderCalendar({ focusDay: false });
            syncHeader();
        }
    });

    todayBtn.addEventListener('click', () => {
        selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        focusedDate = new Date(selectedDate);
        viewDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        yearPageStart = Math.floor(viewDate.getFullYear() / 12) * 12;
        syncTrigger();
        switchMode('days', { focusDay: false });
        if (typeof onChange === 'function') {
            onChange(new Date(selectedDate), formatDate(selectedDate));
        }
        closePopover({ restoreFocus: true });
    });

    syncTrigger();
    control.append(trigger, popover);
    article.append(label, control);
    return article;
}
