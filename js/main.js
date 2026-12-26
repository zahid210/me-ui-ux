import './fluid-bg.js';
import { createFontBadge } from './components/font.js';
import { createPaletteBadge } from './components/palette.js';
import { createToggleBadge } from './components/toggle.js';
import { createInputBadge } from './components/input.js';
import { createToastBadge, showToast } from './components/toast.js';
import { createDotsBadge } from './components/dots.js';
import { createCarouselBadge } from './components/carousel.js';
import { createNavbarBadge } from './components/navbar.js';
import { createStepperBadge } from './components/stepper.js';
import { createCounterBadge } from './components/counter.js';
import { createSidebarBadge } from './components/sidebar.js';
import { createSkeletonBadge } from './components/skeleton.js';
import { createModalBadge, openModal } from './components/modal.js';
import { createButtonsBadge } from './components/buttons.js';
import { createProgressBadge } from './components/progress.js';
import { createTextareaBadge } from './components/textarea.js';
import { createCartDrawerBadge, addToCart } from './components/cart-drawer.js';
import { createRadioBadge } from './components/radio.js';
import { createDropdownBadge } from './components/dropdown.js';
import { createProductCardBadge } from './components/product-card.js';
import { createSearchBadge } from './components/search.js';
import { createDatePickerBadge } from './components/date-picker.js';
import { createDataTableBadge } from './components/data-table.js';
import { createRatingBadge } from './components/rating.js';
import { createFileUploadBadge } from './components/file-upload.js';
import { createMarqueeBadge } from './components/marquee.js';
import { createCheckboxBadge } from './components/checkbox.js';
import { createLinkBadge } from './components/link.js';
import { createTabsBadge } from './components/tabs.js';
import { createAccordionBadge } from './components/accordion.js';
import { createSliderBadge } from './components/slider.js';
import { createChipsBadge } from './components/chips.js';
import { createPopoverBadge } from './components/popover.js';
import { createCommandPaletteBadge } from './components/command-palette.js';
import { createOtpInputBadge } from './components/otp-input.js';
import { createAlertBadge } from './components/alert.js';
import { createAvatarBadge } from './components/avatar.js';
import { createBreadcrumbsBadge } from './components/breadcrumbs.js';
import { createPaginationBadge } from './components/pagination.js';
import { createStatCardBadge } from './components/stat-card.js';
import { createPricingCardBadge } from './components/pricing-card.js';
import { createTimelineBadge } from './components/timeline.js';
import { createEmptyStateBadge } from './components/empty-state.js';
import { createDrawerBadge } from './components/drawer.js';

const boardDock = document.querySelector('.board-dock');

const mountainSlides = [
    {
        src: 'https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcRdwUFFeHfZn-UFa_wduZswB1SVt8cBNJ4pYqPMs4mduxYaeWstMW3UJnNWSlHBy-qsMMHpXjAJ3ehX_7s',
        alt: 'Nevado Huascarán al atardecer'
    },
    {
        src: 'https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcSne4-oHjQwJRnw2O-mhc7TLfohu_IuBSJhaGZ6KeqoZn9TbKJSNoXBuOjWZmmZqWiUZdpTTj0U7szR54s',
        alt: 'Picos de Europa al atardecer'
    },
    {
        src: 'https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQfnE4cbx-X53WJDk6JQUxbhyHnCeRVFFcwL3KlWluDPCUPPxj-U2VbRc0s1vjkQLHAw5iF-QZPZJkM0rk',
        alt: 'Alpes suizos en la región de Jungfrau'
    },
    {
        src: 'https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQQu-gZB35qEX2_UmJeLsBHOxSMRwlcNOM5w0NqGlSTWXx4D54JRiFVjng7dQgwWoSFbLT2cu2x3kEoVj8',
        alt: 'Lago Enol con montañas nevadas'
    },
    {
        src: 'https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcS6TbgrmKWtFWlJZ1-HWm9C93DfLdNDuhLhrChWXugE5I7EsjswTWB5_iC7EW41eSnYYlwX1r-ud8yvYd8',
        alt: 'Cordillera en la niebla'
    }
];

if (boardDock) {
    boardDock.append(
        createFontBadge({ sample: 'Abcd' }),
        createPaletteBadge({
            colors: ['#f2f2f5', '#c8c8ce', '#6e6e73', '#1d1d1f'],
            onCopy: (hex) => showToast(`Copiado ${hex}`)
        }),
        createToggleBadge({
            initialChecked: false,
            onChange: (checked) => showToast(checked ? 'Estado activo' : 'Estado inactivo')
        }),
        createInputBadge({
            labelText: 'Input',
            textPlaceholder: 'Escribe aquí…',
            passwordPlaceholder: 'Contraseña…'
        }),
        createToastBadge({ message: 'Guardado' }),
        createDotsBadge({ count: 4, initialIndex: 0 }),
        createCarouselBadge({ slides: mountainSlides, initialIndex: 0 }),
        createNavbarBadge({ brand: 'mato5', items: ['Inicio', 'Piezas', 'Notas'], initialIndex: 0 }),
        createStepperBadge({ steps: ['Datos', 'Pago', 'Listo'], initialStep: 0 }),
        createCounterBadge({ initialValue: 1, min: 0, max: 12, step: 1 }),
        createSidebarBadge({
            initialIndex: 0,
            onSelect: (item) => showToast(item.label)
        }),
        createSkeletonBadge({
            initialLoading: true,
            avatarText: 'ZR',
            titleText: 'Tablero sincronizado',
            subtitleText: '44 piezas activas'
        }),
        createModalBadge({
            buttonLabel: 'Abrir modal',
            modalTitle: 'Confirmar cambios',
            modalMessage: 'Se aplicará la configuración actual sobre el tablero.',
            confirmLabel: 'Aceptar',
            onConfirm: () => showToast('Cambios confirmados')
        }),
        createButtonsBadge({
            buttons: [
                { label: 'Primario', variant: 'primary' },
                { label: 'Secundario', variant: 'secondary' },
                { label: 'Ghost', variant: 'ghost' }
            ],
            onAction: (btn) => showToast(`Acción: ${btn.label}`)
        }),
        createProgressBadge({
            initialValue: 65,
            step: 15,
            onChange: (val) => {
                if (val === 100) showToast('Progreso completado');
            }
        }),
        createTextareaBadge({
            labelText: 'Textarea',
            placeholder: 'Escribe una nota…',
            maxLength: 140
        }),
        createCartDrawerBadge({
            items: [
                { id: 'kit-a4', name: 'Pack Láminas A4', price: 28, qty: 1 },
                { id: 'grid-ui', name: 'Guía Grid 12 Col', price: 16, qty: 1 }
            ],
            onCheckout: (_items, total) => showToast(`Compra por S/ ${total.toFixed(2)}`)
        }),
        createRadioBadge({
            options: ['Suave', 'Equilibrado', 'Firme'],
            initialIndex: 0,
            onChange: (option) => showToast(`Modo: ${option}`)
        }),
        createDropdownBadge({
            labelText: 'Dropdown',
            options: ['Más reciente', 'Nombre A–Z', 'Mayor uso'],
            initialIndex: 0,
            onChange: (option) => showToast(`Orden: ${option}`)
        }),
        createProductCardBadge({
            tag: 'Láser',
            title: 'Impresora Gris HD',
            description: 'Impresión nítida A4 para láminas UI/UX.',
            price: 690,
            imageSrc: 'https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcQE9wb6u3okI7bd4NJH8Y_Ul1WvLZPPUUutsvTHW5GWbrA21jqNlobkcqdcVN5_VbzmYlYA3GTCqY5v7uY',
            imageAlt: 'Impresora láser gris compacta',
            onAdd: ({ title, price, qty, total }) => {
                addToCart({ id: 'printer-grey-hd', name: title, price, qty });
                showToast(`Agregado: ${qty}× ${title} (S/ ${total.toFixed(2)})`);
            }
        }),
        createSearchBadge({
            labelText: 'Search',
            placeholder: 'Buscar pieza…',
            onSelect: (item) => showToast(`Seleccionado: ${item}`),
            onSubmit: (query) => {
                if (query) showToast(`Buscando: ${query}`);
            }
        }),
        createDatePickerBadge({
            labelText: 'Date Picker',
            initialDate: new Date(),
            onChange: (_date, formatted) => showToast(`Fecha: ${formatted}`)
        }),
        createDataTableBadge({
            labelText: 'Data Table',
            pageSize: 5,
            onRowClick: (row) => showToast(`${row.name} · v${row.version.toFixed(1)}`)
        }),
        createRatingBadge({
            labelText: 'Rating',
            initialStars: 4,
            initialHearts: 3,
            initialEmoji: 4,
            onChange: (_val, _max, variant, formatted) => {
                const names = { stars: 'Estrellas', hearts: 'Favorito', emoji: 'Satisfacción' };
                showToast(`${names[variant] || 'Rating'}: ${formatted}`);
            }
        }),
        createFileUploadBadge({
            labelText: 'File Upload',
            accept: '.pdf,.png,.jpg,.jpeg,.webp',
            multiple: true,
            maxSizeMB: 15,
            onFilesChange: (files) => {
                if (files.length) showToast(`${files.length} archivo(s) listos`);
            },
            onError: (msg) => showToast(msg)
        }),
        createMarqueeBadge({
            labelText: 'Marquee',
            durationSeconds: 26,
            onSelect: (brandName) => showToast(`Marca: ${brandName}`)
        }),
        createCheckboxBadge({
            labelText: 'Checkbox',
            text: 'Recordarme',
            initialChecked: true,
            onChange: (checked) => showToast(checked ? 'Sesión recordada' : 'No recordar sesión')
        }),
        createLinkBadge({
            labelText: 'Link',
            onNavigate: (text) => showToast(text)
        }),
        createTabsBadge({
            labelText: 'Tabs',
            onChange: (tab) => showToast(`Vista: ${tab.label}`)
        }),
        createAccordionBadge({
            labelText: 'Accordion',
            initialOpenIndex: 0
        }),
        createSliderBadge({
            labelText: 'Range Slider',
            initialSingle: 72,
            initialRange: [180, 720],
            onSingleChange: (_val, formatted) => showToast(`Opacidad: ${formatted}`),
            onRangeChange: (_range, formatted) => showToast(`Precio: ${formatted}`)
        }),
        createChipsBadge({
            labelText: 'Chips',
            onFilterChange: (_all, name, active) => showToast(`${name}: ${active ? 'activado' : 'desactivado'}`),
            onTagRemove: (tag) => showToast(`Etiqueta quitada: ${tag}`)
        }),
        createPopoverBadge({
            labelText: 'Tooltip & Popover',
            onAction: (action) => showToast(action.label)
        }),
        createCommandPaletteBadge({
            labelText: 'Command Palette',
            commands: [
                {
                    id: 'open-modal',
                    group: 'Acciones',
                    label: 'Abrir modal de confirmación',
                    icon: 'modal',
                    shortcut: 'M',
                    action: () =>
                        openModal({
                            title: 'Confirmar cambios',
                            message: 'Lanzado directamente desde la paleta de comandos ⌘K.',
                            confirmLabel: 'Aceptar',
                            onConfirm: () => showToast('Cambios confirmados')
                        })
                },
                {
                    id: 'open-cart',
                    group: 'Acciones',
                    label: 'Abrir carrito lateral',
                    icon: 'cart',
                    shortcut: 'C',
                    action: () => document.querySelector('.badge-cart-drawer__trigger')?.click()
                },
                {
                    id: 'copy-ink',
                    group: 'Tokens',
                    label: 'Copiar token --ink (#1D1D1F)',
                    icon: 'copy',
                    shortcut: 'T',
                    action: async () => {
                        try {
                            await navigator.clipboard?.writeText('#1D1D1F');
                        } catch {
                            // Fallback silencioso
                        }
                        showToast('Copiado #1D1D1F');
                    }
                },
                {
                    id: 'jump-table',
                    group: 'Navegación',
                    label: 'Ir a Data Table',
                    icon: 'table',
                    shortcut: 'G D',
                    action: () => {
                        document.querySelector('.badge-data-table')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        showToast('Data Table');
                    }
                },
                {
                    id: 'jump-slider',
                    group: 'Navegación',
                    label: 'Ir a Range Slider',
                    icon: 'spark',
                    shortcut: 'G S',
                    action: () => {
                        document.querySelector('.badge-slider')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        showToast('Range Slider');
                    }
                }
            ]
        }),
        createOtpInputBadge({
            labelText: 'OTP Input',
            expectedCode: '123456',
            onComplete: (_code, valid) => showToast(valid ? 'Código verificado' : 'Código inválido')
        }),
        createAlertBadge({
            labelText: 'Alert',
            onDismiss: (alert) => showToast(`Cerrado: ${alert.title}`)
        }),
        createAvatarBadge({
            labelText: 'Avatar',
            onSelect: (person) => showToast(person.name)
        }),
        createBreadcrumbsBadge({
            labelText: 'Breadcrumbs',
            onNavigate: (item) => showToast(`Ruta: ${item}`)
        }),
        createPaginationBadge({
            labelText: 'Pagination',
            totalPages: 12,
            initialPage: 2,
            onChange: (page, total) => showToast(`Página ${page} de ${total}`)
        }),
        createStatCardBadge({
            labelText: 'Stat Card',
            onPeriodChange: (period) => showToast(`Periodo ${period.key}: ${period.formatted}`)
        }),
        createPricingCardBadge({
            labelText: 'Pricing Card',
            onSelect: ({ planName, price, cycle }) => showToast(`Plan ${planName}: S/ ${price}/mes (${cycle})`)
        }),
        createTimelineBadge({
            labelText: 'Timeline',
            initialIndex: 2,
            onSelect: (ev) => showToast(`Estado: ${ev.title}`)
        }),
        createEmptyStateBadge({
            labelText: 'Empty State',
            onPrimary: () => showToast('Creando nuevo proyecto…'),
            onSecondary: () => showToast('Explorando plantillas')
        }),
        createDrawerBadge({
            labelText: 'Drawer / Sheet',
            onApply: (mode) => showToast(`Filtros aplicados (${mode})`)
        })
    );
}
