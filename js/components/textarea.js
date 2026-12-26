export function createTextareaBadge({
                                        labelText = 'Textarea',
                                        placeholder = 'Escribe una nota…',
                                        maxLength = 140
                                    } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-textarea';
    article.setAttribute('aria-label', 'Área de texto');

    const fieldId = `textarea-${Math.random().toString(36).slice(2, 8)}`;

    const label = document.createElement('label');
    label.className = 'board-badge__label badge-textarea__label';
    label.htmlFor = fieldId;
    label.textContent = labelText;

    const wrap = document.createElement('div');
    wrap.className = 'badge-textarea__wrap';

    const textarea = document.createElement('textarea');
    textarea.id = fieldId;
    textarea.className = 'badge-textarea__field';
    textarea.placeholder = placeholder;
    textarea.maxLength = maxLength;
    textarea.rows = 3;

    wrap.appendChild(textarea);

    const footer = document.createElement('div');
    footer.className = 'badge-textarea__footer';

    const counter = document.createElement('span');
    counter.className = 'badge-textarea__counter';
    counter.setAttribute('aria-live', 'polite');

    footer.appendChild(counter);

    function syncState() {
        const len = textarea.value.length;
        counter.textContent = `${len}/${maxLength}`;
        counter.classList.toggle('is-near-limit', len >= Math.floor(maxLength * 0.85));

        textarea.style.height = 'auto';
        const nextHeight = Math.min(Math.max(textarea.scrollHeight, 76), 160);
        textarea.style.height = `${nextHeight}px`;
    }

    textarea.addEventListener('input', syncState);

    syncState();
    article.append(label, wrap, footer);
    return article;
}
