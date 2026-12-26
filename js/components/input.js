const EYE_OPEN_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.75"/></svg>';

const EYE_CLOSED_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.6a2.75 2.75 0 0 0 3.8 3.8"/><path d="M6.4 6.7C4.2 8.2 2.5 12 2.5 12s3.5 6.5 9.5 6.5c2.1 0 3.9-.6 5.4-1.5"/><path d="M9.9 5.7A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.7 16.7 0 0 1-2.5 3.6"/></svg>';

export function createInputBadge({
                                     labelText = 'Input',
                                     textPlaceholder = 'Escribe aquí…',
                                     passwordPlaceholder = 'Contraseña…'
                                 } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-input';
    article.setAttribute('aria-label', 'Campos de entrada');

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-input__label';
    label.textContent = labelText;

    const stack = document.createElement('div');
    stack.className = 'badge-input__stack';

    // Campo de texto
    const textId = `input-text-${Math.random().toString(36).slice(2, 8)}`;
    const textWrap = document.createElement('div');
    textWrap.className = 'badge-input__wrap';

    const textInput = document.createElement('input');
    textInput.id = textId;
    textInput.type = 'text';
    textInput.className = 'badge-input__field';
    textInput.placeholder = textPlaceholder;
    textInput.setAttribute('aria-label', 'Texto');

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'badge-input__action badge-input__action--clear';
    clearBtn.setAttribute('aria-label', 'Limpiar texto');
    clearBtn.textContent = '×';

    function syncClearState() {
        clearBtn.classList.toggle('is-visible', textInput.value.length > 0);
    }

    textInput.addEventListener('input', syncClearState);
    clearBtn.addEventListener('click', () => {
        textInput.value = '';
        syncClearState();
        textInput.focus();
    });

    textWrap.append(textInput, clearBtn);

    // Campo de contraseña con ojo
    const passwordId = `input-password-${Math.random().toString(36).slice(2, 8)}`;
    const passwordWrap = document.createElement('div');
    passwordWrap.className = 'badge-input__wrap';

    const passwordInput = document.createElement('input');
    passwordInput.id = passwordId;
    passwordInput.type = 'password';
    passwordInput.className = 'badge-input__field';
    passwordInput.placeholder = passwordPlaceholder;
    passwordInput.setAttribute('aria-label', 'Contraseña');

    const eyeBtn = document.createElement('button');
    eyeBtn.type = 'button';
    eyeBtn.className = 'badge-input__action badge-input__action--eye';
    eyeBtn.setAttribute('aria-label', 'Mostrar contraseña');
    eyeBtn.setAttribute('aria-pressed', 'false');
    eyeBtn.innerHTML = EYE_OPEN_SVG;

    eyeBtn.addEventListener('click', () => {
        const isHidden = passwordInput.type === 'password';
        passwordInput.type = isHidden ? 'text' : 'password';
        eyeBtn.setAttribute('aria-pressed', String(isHidden));
        eyeBtn.setAttribute('aria-label', isHidden ? 'Ocultar contraseña' : 'Mostrar contraseña');
        eyeBtn.innerHTML = isHidden ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
        passwordInput.focus();
    });

    passwordWrap.append(passwordInput, eyeBtn);

    stack.append(textWrap, passwordWrap);
    article.append(label, stack);
    return article;
}
