export function createToggleBadge({
                                      initialChecked = false,
                                      onLabel = 'Activo',
                                      offLabel = 'Inactivo',
                                      onChange = null
                                  } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-toggle';
    article.setAttribute('aria-label', 'Interruptor');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-toggle__label';
    label.textContent = 'Toggle';

    const control = document.createElement('div');
    control.className = 'badge-toggle__control';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toggle-switch';
    button.setAttribute('role', 'switch');
    button.setAttribute('aria-checked', String(Boolean(initialChecked)));
    button.setAttribute('aria-label', 'Alternar estado');

    const stateText = document.createElement('span');
    stateText.className = 'badge-toggle__state';
    stateText.textContent = initialChecked ? onLabel : offLabel;

    button.addEventListener('click', () => {
        const nextState = button.getAttribute('aria-checked') !== 'true';
        button.setAttribute('aria-checked', String(nextState));
        stateText.textContent = nextState ? onLabel : offLabel;
        if (typeof onChange === 'function') {
            onChange(nextState);
        }
    });

    control.append(button, stateText);
    article.append(label, control);
    return article;
}
