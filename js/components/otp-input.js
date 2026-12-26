export function createOtpInputBadge({
                                        labelText = 'OTP Input',
                                        length = 6,
                                        expectedCode = '123456',
                                        onComplete = null
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-otp';
    article.setAttribute('aria-label', labelText);

    const head = document.createElement('div');
    head.className = 'badge-otp__head';

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-otp__label';
    label.textContent = labelText;

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'badge-otp__clear';
    clearBtn.textContent = 'Limpiar';

    head.append(label, clearBtn);

    const cellsWrap = document.createElement('div');
    cellsWrap.className = 'badge-otp__cells';
    cellsWrap.setAttribute('role', 'group');
    cellsWrap.setAttribute('aria-label', `Código de verificación de ${length} dígitos`);

    const meta = document.createElement('div');
    meta.className = 'badge-otp__meta';

    const statusEl = document.createElement('span');
    statusEl.className = 'badge-otp__status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.textContent = 'Ingresa o pega 6 dígitos';

    const hintEl = document.createElement('span');
    hintEl.className = 'badge-otp__hint';
    hintEl.textContent = expectedCode ? `Demo: ${expectedCode}` : '';

    meta.append(statusEl, hintEl);

    const inputs = [];

    function resetValidation() {
        article.classList.remove('is-valid', 'is-error');
        cellsWrap.classList.remove('is-shake');
    }

    function evaluate() {
        const code = inputs.map((el) => el.value).join('');
        inputs.forEach((el) => el.classList.toggle('is-filled', el.value.length > 0));

        if (code.length < length) {
            resetValidation();
            statusEl.textContent = code.length ? `${code.length}/${length} dígitos` : 'Ingresa o pega 6 dígitos';
            return;
        }

        const isValid = !expectedCode || code === expectedCode;
        article.classList.toggle('is-valid', isValid);
        article.classList.toggle('is-error', !isValid);
        statusEl.textContent = isValid ? 'Código verificado' : 'Código incorrecto';

        if (!isValid) {
            cellsWrap.classList.remove('is-shake');
            void cellsWrap.offsetWidth;
            cellsWrap.classList.add('is-shake');
        }

        if (typeof onComplete === 'function') {
            onComplete(code, isValid);
        }
    }

    for (let i = 0; i < length; i += 1) {
        const input = document.createElement('input');
        input.type = 'text';
        input.inputMode = 'numeric';
        input.autocomplete = i === 0 ? 'one-time-code' : 'off';
        input.maxLength = 1;
        input.className = 'badge-otp__cell';
        input.setAttribute('aria-label', `Dígito ${i + 1} de ${length}`);

        input.addEventListener('input', () => {
            const digit = input.value.replace(/\D/g, '').slice(-1);
            input.value = digit;
            if (digit) {
                input.classList.remove('is-pop');
                void input.offsetWidth;
                input.classList.add('is-pop');
                if (i < length - 1) {
                    inputs[i + 1].focus();
                }
            }
            evaluate();
        });

        input.addEventListener('keydown', (event) => {
            if (event.key === 'Backspace') {
                if (!input.value && i > 0) {
                    event.preventDefault();
                    inputs[i - 1].value = '';
                    inputs[i - 1].focus();
                    evaluate();
                }
            } else if (event.key === 'ArrowLeft' && i > 0) {
                event.preventDefault();
                inputs[i - 1].focus();
            } else if (event.key === 'ArrowRight' && i < length - 1) {
                event.preventDefault();
                inputs[i + 1].focus();
            }
        });

        input.addEventListener('paste', (event) => {
            event.preventDefault();
            const pasted = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, length);
            if (!pasted) return;
            for (let k = 0; k < length; k += 1) {
                inputs[k].value = pasted[k] || '';
            }
            const focusIdx = Math.min(pasted.length, length - 1);
            inputs[focusIdx].focus();
            evaluate();
        });

        inputs.push(input);
        cellsWrap.appendChild(input);
    }

    clearBtn.addEventListener('click', () => {
        inputs.forEach((el) => {
            el.value = '';
            el.classList.remove('is-filled');
        });
        resetValidation();
        statusEl.textContent = 'Ingresa o pega 6 dígitos';
        inputs[0]?.focus();
    });

    article.append(head, cellsWrap, meta);
    return article;
}
