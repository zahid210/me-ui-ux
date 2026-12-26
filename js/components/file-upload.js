const UPLOAD_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 19h16"/></svg>';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function formatSize(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
}

export function createFileUploadBadge({
                                          labelText = 'File Upload',
                                          accept = '.pdf,.png,.jpg,.jpeg,.webp,.zip',
                                          multiple = true,
                                          maxSizeMB = 15,
                                          onFilesChange = null,
                                          onError = null
                                      } = {}) {
    const article = document.createElement('article');
    article.className = 'board-badge badge-file-upload';
    article.setAttribute('aria-label', labelText);

    const label = document.createElement('span');
    label.className = 'board-badge__label badge-file-upload__label';
    label.textContent = labelText;

    const inputId = `file-upload-${Math.random().toString(36).slice(2, 8)}`;

    const input = document.createElement('input');
    input.id = inputId;
    input.type = 'file';
    input.className = 'badge-file-upload__input';
    input.accept = accept;
    input.multiple = multiple;

    const dropzone = document.createElement('button');
    dropzone.type = 'button';
    dropzone.className = 'badge-file-upload__dropzone';
    dropzone.setAttribute('aria-controls', inputId);

    const icon = document.createElement('span');
    icon.className = 'badge-file-upload__icon';
    icon.innerHTML = UPLOAD_SVG;

    const cta = document.createElement('span');
    cta.className = 'badge-file-upload__cta';
    cta.textContent = 'Arrastra archivos o explora';

    const hint = document.createElement('span');
    hint.className = 'badge-file-upload__hint';
    hint.textContent = `Máx. ${maxSizeMB} MB · ${accept.replace(/\./g, '').toUpperCase()}`;

    dropzone.append(icon, cta, hint);

    const list = document.createElement('div');
    list.className = 'badge-file-upload__list';

    const entries = [];
    const maxBytes = maxSizeMB * 1024 * 1024;

    function emitChange() {
        if (typeof onFilesChange === 'function') {
            onFilesChange(entries.map((entry) => entry.file));
        }
    }

    function simulateUpload(entry, railEl) {
        let progress = 12;
        entry.progress = progress;
        railEl.style.setProperty('--progress-ratio', String(progress / 100));
        railEl.setAttribute('aria-valuenow', String(progress));

        entry.timer = setInterval(() => {
            progress = Math.min(100, progress + Math.floor(18 + Math.random() * 24));
            entry.progress = progress;
            railEl.style.setProperty('--progress-ratio', String(progress / 100));
            railEl.setAttribute('aria-valuenow', String(progress));
            if (progress >= 100) {
                clearInterval(entry.timer);
                entry.timer = null;
            }
        }, 150);
    }

    function addFiles(fileList) {
        const incoming = Array.from(fileList || []);
        if (!incoming.length) return;

        const acceptedFiles = multiple ? incoming : [incoming[0]];

        acceptedFiles.forEach((file) => {
            if (file.size > maxBytes) {
                if (typeof onError === 'function') {
                    onError(`"${file.name}" supera el límite de ${maxSizeMB} MB.`);
                }
                return;
            }

            const entry = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                file,
                progress: 0,
                timer: null
            };
            entries.push(entry);

            const item = document.createElement('div');
            item.className = 'badge-file-upload__item';

            const row = document.createElement('div');
            row.className = 'badge-file-upload__row';

            const meta = document.createElement('div');
            meta.className = 'badge-file-upload__meta';

            const name = document.createElement('span');
            name.className = 'badge-file-upload__name';
            name.textContent = file.name;

            const size = document.createElement('span');
            size.className = 'badge-file-upload__size';
            size.textContent = formatSize(file.size);

            meta.append(name, size);

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'badge-file-upload__remove';
            removeBtn.setAttribute('aria-label', `Quitar ${file.name}`);
            removeBtn.textContent = '×';

            removeBtn.addEventListener('click', () => {
                if (item.classList.contains('is-removing')) return;
                if (entry.timer) {
                    clearInterval(entry.timer);
                    entry.timer = null;
                }
                const idx = entries.indexOf(entry);
                if (idx !== -1) entries.splice(idx, 1);
                emitChange();

                if (prefersReducedMotion()) {
                    item.remove();
                    return;
                }

                let removed = false;
                const finishRemove = () => {
                    if (removed) return;
                    removed = true;
                    item.remove();
                };

                item.classList.add('is-removing');
                item.addEventListener('animationend', finishRemove, { once: true });
                setTimeout(finishRemove, 360);
            });

            row.append(meta, removeBtn);

            // Carril heredando las clases de progress.css
            const rail = document.createElement('div');
            rail.className = 'badge-progress__rail';
            rail.setAttribute('role', 'progressbar');
            rail.setAttribute('aria-valuemin', '0');
            rail.setAttribute('aria-valuemax', '100');
            rail.setAttribute('aria-valuenow', '0');
            rail.setAttribute('aria-label', `Progreso de ${file.name}`);
            rail.style.setProperty('--progress-ratio', '0');

            const fill = document.createElement('div');
            fill.className = 'badge-progress__fill';

            rail.appendChild(fill);
            item.append(row, rail);
            list.appendChild(item);

            simulateUpload(entry, rail);
        });

        emitChange();
    }

    dropzone.addEventListener('click', () => input.click());

    input.addEventListener('change', () => {
        addFiles(input.files);
        input.value = '';
    });

    ['dragenter', 'dragover'].forEach((eventName) => {
        dropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropzone.classList.add('is-dragover');
        });
    });

    ['dragleave', 'drop'].forEach((eventName) => {
        dropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropzone.classList.remove('is-dragover');
        });
    });

    dropzone.addEventListener('drop', (event) => {
        if (event.dataTransfer?.files?.length) {
            addFiles(event.dataTransfer.files);
        }
    });

    article.append(label, input, dropzone, list);
    return article;
}
