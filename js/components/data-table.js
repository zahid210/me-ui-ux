import { createSearchBadge } from './search.js';
import { createDropdownBadge } from './dropdown.js';

const DEFAULT_COLUMNS = [
    { key: 'name', label: 'Pieza' },
    { key: 'category', label: 'Categoría', muted: true },
    { key: 'status', label: 'Estado', type: 'pill' },
    { key: 'version', label: 'Versión', type: 'num' }
];

const DEFAULT_ROWS = [
    { name: 'Font', category: 'Base', status: 'Listo', version: 1.0 },
    { name: 'Palette', category: 'Base', status: 'Listo', version: 1.0 },
    { name: 'Toggle', category: 'Control', status: 'Listo', version: 1.2 },
    { name: 'Counter', category: 'Control', status: 'Listo', version: 1.4 },
    { name: 'Cart Drawer', category: 'Comercio', status: 'Listo', version: 1.5 },
    { name: 'Product Card', category: 'Comercio', status: 'Listo', version: 1.3 },
    { name: 'Date Picker', category: 'Entrada', status: 'Listo', version: 1.6 },
    { name: 'Search Bar', category: 'Entrada', status: 'Listo', version: 1.1 },
    { name: 'Dropdown', category: 'Control', status: 'Listo', version: 1.1 },
    { name: 'Data Table', category: 'Datos', status: 'Nuevo', version: 1.0 }
];

export function createDataTableBadge({
                                         labelText = 'Data Table',
                                         columns = DEFAULT_COLUMNS,
                                         rows = DEFAULT_ROWS,
                                         pageSize = 5,
                                         onRowClick = null
                                     } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-data-table';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-data-table__label';
    label.textContent = labelText;

    let query = '';
    let statusFilter = 'Todos';
    let sortKey = columns[0]?.key || 'name';
    let sortDir = 'asc'; // 'asc' | 'desc'
    let currentPage = 1;

    // Toolbar heredando Search Bar y Dropdown del tablero
    const toolbar = document.createElement('div');
    toolbar.className = 'badge-data-table__toolbar';

    const searchBadge = createSearchBadge({
        labelText: 'Filtrar',
        placeholder: 'Filtrar tabla…',
        suggestions: []
    });
    const searchInput = searchBadge.querySelector('.badge-search__field');
    const searchClear = searchBadge.querySelector('.badge-search__clear');

    searchInput.addEventListener('input', () => {
        query = searchInput.value.trim().toLowerCase();
        currentPage = 1;
        renderTable();
    });

    if (searchClear) {
        searchClear.addEventListener('click', () => {
            query = '';
            currentPage = 1;
            renderTable();
        });
    }

    const uniqueStatuses = ['Todos', ...new Set(rows.map((r) => r.status).filter(Boolean))];

    const filterDropdown = createDropdownBadge({
        labelText: 'Estado',
        options: uniqueStatuses,
        initialIndex: 0,
        onChange: (value) => {
            statusFilter = value;
            currentPage = 1;
            renderTable();
        }
    });

    // Eleva el z-index del card mientras el dropdown está abierto
    const dropdownTrigger = filterDropdown.querySelector('.badge-dropdown__trigger');
    const syncDropdownElevation = () => {
        const open = filterDropdown.classList.contains('is-open');
        article.classList.toggle('has-open-menu', open);
    };
    dropdownTrigger?.addEventListener('click', () => requestAnimationFrame(syncDropdownElevation));
    document.addEventListener('pointerdown', () => requestAnimationFrame(syncDropdownElevation));
    document.addEventListener('keydown', () => requestAnimationFrame(syncDropdownElevation));

    toolbar.append(searchBadge, filterDropdown);

    // Tabla
    const scroll = document.createElement('div');
    scroll.className = 'badge-data-table__scroll';

    const table = document.createElement('table');
    table.className = 'badge-data-table__table';

    const thead = document.createElement('thead');
    thead.className = 'badge-data-table__thead';
    const headRow = document.createElement('tr');
    const sortButtons = new Map();

    columns.forEach((col) => {
        const th = document.createElement('th');
        th.scope = 'col';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'badge-data-table__sort-btn';

        const text = document.createElement('span');
        text.textContent = col.label;

        const indicator = document.createElement('span');
        indicator.className = 'badge-data-table__sort-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        indicator.textContent = '↕';

        btn.append(text, indicator);

        btn.addEventListener('click', () => {
            if (sortKey === col.key) {
                sortDir = sortDir === 'asc' ? 'desc' : 'asc';
            } else {
                sortKey = col.key;
                sortDir = 'asc';
            }
            currentPage = 1;
            renderTable();
        });

        sortButtons.set(col.key, { btn, indicator, th });
        th.appendChild(btn);
        headRow.appendChild(th);
    });

    thead.appendChild(headRow);

    const tbody = document.createElement('tbody');
    tbody.className = 'badge-data-table__tbody';

    table.append(thead, tbody);
    scroll.appendChild(table);

    // Footer con paginación
    const footer = document.createElement('div');
    footer.className = 'badge-data-table__footer';

    const metaEl = document.createElement('span');
    metaEl.className = 'badge-data-table__meta';

    const pager = document.createElement('div');
    pager.className = 'badge-data-table__pager';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'badge-data-table__page-btn';
    prevBtn.setAttribute('aria-label', 'Página anterior');
    prevBtn.textContent = '‹';

    const pageInfo = document.createElement('span');
    pageInfo.className = 'badge-data-table__page-info';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'badge-data-table__page-btn';
    nextBtn.setAttribute('aria-label', 'Página siguiente');
    nextBtn.textContent = '›';

    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage -= 1;
            renderTable();
        }
    });

    nextBtn.addEventListener('click', () => {
        const totalPages = Math.max(1, Math.ceil(getFilteredAndSorted().length / pageSize));
        if (currentPage < totalPages) {
            currentPage += 1;
            renderTable();
        }
    });

    pager.append(prevBtn, pageInfo, nextBtn);
    footer.append(metaEl, pager);

    function getFilteredAndSorted() {
        const filtered = rows.filter((row) => {
            const matchesStatus = statusFilter === 'Todos' || row.status === statusFilter;
            if (!matchesStatus) return false;
            if (!query) return true;
            return columns.some((col) => String(row[col.key] ?? '').toLowerCase().includes(query));
        });

        return filtered.sort((a, b) => {
            const valA = a[sortKey];
            const valB = b[sortKey];
            let cmp = 0;

            if (typeof valA === 'number' && typeof valB === 'number') {
                cmp = valA - valB;
            } else {
                cmp = String(valA ?? '').localeCompare(String(valB ?? ''), 'es', { sensitivity: 'base' });
            }
            return sortDir === 'asc' ? cmp : -cmp;
        });
    }

    function renderTable() {
        sortButtons.forEach(({ btn, indicator, th }, key) => {
            const isSorted = key === sortKey;
            btn.classList.toggle('is-sorted', isSorted);
            if (isSorted) {
                indicator.textContent = sortDir === 'asc' ? '↑' : '↓';
                th.setAttribute('aria-sort', sortDir === 'asc' ? 'ascending' : 'descending');
            } else {
                indicator.textContent = '↕';
                th.setAttribute('aria-sort', 'none');
            }
        });

        const data = getFilteredAndSorted();
        const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
        currentPage = Math.max(1, Math.min(currentPage, totalPages));

        const start = (currentPage - 1) * pageSize;
        const pageRows = data.slice(start, start + pageSize);

        tbody.replaceChildren();

        if (!pageRows.length) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = columns.length;
            td.className = 'badge-data-table__empty';
            td.textContent = 'Sin resultados para ese filtro.';
            tr.appendChild(td);
            tbody.appendChild(tr);
        } else {
            pageRows.forEach((row) => {
                const tr = document.createElement('tr');
                if (typeof onRowClick === 'function') {
                    tr.style.cursor = 'pointer';
                    tr.addEventListener('click', () => onRowClick(row));
                }

                columns.forEach((col) => {
                    const td = document.createElement('td');
                    const raw = row[col.key];

                    if (col.type === 'pill') {
                        const pill = document.createElement('span');
                        pill.className = 'badge-data-table__pill';
                        if (String(raw).toLowerCase() === 'listo') {
                            pill.classList.add('is-ready');
                        }
                        pill.textContent = String(raw ?? '');
                        td.appendChild(pill);
                    } else {
                        td.textContent = col.type === 'num' && typeof raw === 'number' ? raw.toFixed(1) : String(raw ?? '');
                        if (col.type === 'num') td.classList.add('badge-data-table__cell--num');
                        if (col.muted) td.classList.add('badge-data-table__cell--muted');
                    }

                    tr.appendChild(td);
                });

                tbody.appendChild(tr);
            });
        }

        const from = data.length ? start + 1 : 0;
        const to = Math.min(start + pageSize, data.length);
        metaEl.textContent = `${from}–${to} de ${data.length}`;
        pageInfo.textContent = `${currentPage}/${totalPages}`;
        prevBtn.disabled = currentPage <= 1;
        nextBtn.disabled = currentPage >= totalPages;
    }

    renderTable();

    article.append(label, toolbar, scroll, footer);
    return article;
}
