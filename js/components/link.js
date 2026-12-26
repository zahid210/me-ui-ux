const DEFAULT_LINKS = [
    {
        text: '¿Olvidaste tu contraseña?',
        href: '#recuperar-password',
        variant: 'primary'
    },
    {
        text: 'Reenviar código de verificación',
        href: '#reenviar-codigo',
        variant: 'muted'
    },
    {
        prefix: '¿Aún no tienes cuenta? ',
        text: 'Crear cuenta',
        href: '#crear-cuenta',
        variant: 'inline'
    },
    {
        text: 'Términos y privacidad',
        href: '#legal',
        variant: 'muted'
    }
];

export function createLinkBadge({
                                    labelText = 'Link',
                                    links = DEFAULT_LINKS,
                                    onNavigate = null
                                } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-link';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-link__label';
    label.textContent = labelText;

    const list = document.createElement('div');
    list.className = 'badge-link__list';

    links.forEach((entry) => {
        const anchor = document.createElement('a');
        anchor.className = 'badge-link__item';
        anchor.href = entry.href || '#';
        anchor.textContent = entry.text;

        if (entry.variant === 'muted') {
            anchor.classList.add('badge-link__item--muted');
        }

        anchor.addEventListener('click', (event) => {
            if ((entry.href || '#').startsWith('#')) {
                event.preventDefault();
            }
            if (typeof onNavigate === 'function') {
                onNavigate(entry.text, entry.href || '#');
            }
        });

        if (entry.prefix) {
            const prompt = document.createElement('span');
            prompt.className = 'badge-link__inline-prompt';
            prompt.append(document.createTextNode(entry.prefix), anchor);
            list.appendChild(prompt);
        } else {
            list.appendChild(anchor);
        }
    });

    article.append(label, list);
    return article;
}
