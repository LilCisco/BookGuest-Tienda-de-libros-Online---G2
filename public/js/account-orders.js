// Aquí están la comprobación de contraseñas, la vista previa de perfil y los controles del diálogo de pedidos.
// Marca como inválida la confirmación cuando no coincide con la contraseña escrita.
document.querySelectorAll('form[data-password-match]').forEach((form) => {
    const password = form.querySelector('input[name="password"]');
    const confirmation = form.querySelector('input[name="confirmacion"]');
    const helper = form.querySelector('[data-confirmation-error]');
    if (!password || !confirmation) return;

    // Mantiene el error de validación al escribir y espera a que haya texto en la confirmación para mostrar el aviso.
    const validate = () => {
        const mismatch = password.value !== confirmation.value;
        confirmation.setCustomValidity(mismatch ? form.dataset.passwordMatch : '');
        if (helper) helper.hidden = !mismatch || confirmation.value === '';
    };
    password.addEventListener('input', validate);
    confirmation.addEventListener('input', validate);
    // Vuelve a comparar las claves al enviar, por si el navegador completó los campos automáticamente.
    form.addEventListener('submit', (event) => {
        validate();
        if (!form.reportValidity()) event.preventDefault();
    });
});

// Permite revisar la fotografía antes del envío y libera la URL temporal cuando deja de usarse.
const profileImageInput = document.querySelector('#profile-image-input');
if (profileImageInput) {
    const box = document.querySelector('[data-profile-image-box]');
    const fallback = box?.querySelector('[data-profile-fallback]');
    let temporaryImageUrl;
    // Crea o reutiliza la vista previa y sustituye la URL temporal al elegir otra foto.
    profileImageInput.addEventListener('change', () => {
        const file = profileImageInput.files?.[0];
        if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !box) return;
        let preview = box.querySelector('[data-profile-preview]');
        if (!preview) {
            preview = document.createElement('img');
            preview.dataset.profilePreview = '';
            preview.alt = document.documentElement.lang === 'en' ? 'Profile preview' : 'Vista previa del perfil';
            box.prepend(preview);
        }
        if (temporaryImageUrl) URL.revokeObjectURL(temporaryImageUrl);
        temporaryImageUrl = URL.createObjectURL(file);
        preview.src = temporaryImageUrl;
        preview.hidden = false;
        if (fallback) fallback.hidden = true;
    });
    // Libera la última foto que quedó en memoria al salir de la página.
    window.addEventListener('pagehide', () => {
        if (temporaryImageUrl) URL.revokeObjectURL(temporaryImageUrl);
    });
}

// Permite seleccionar un solo pedido para cambiar su estado.
const orderChecks = document.querySelectorAll('input[name="idPedidoSeleccionado"]');
// Al marcar un pedido, desmarca las demás filas de la tabla.
orderChecks.forEach((selected) => selected.addEventListener('change', () => {
    // Si se desmarca la fila actual, la tabla puede quedar sin selección.
    if (selected.checked) orderChecks.forEach((check) => {
        if (check !== selected) check.checked = false;
    });
}));

// Abre la edición del pedido elegido o muestra el aviso si aún no se ha seleccionado una fila.
document.querySelector('[data-edit-order]')?.addEventListener('click', (event) => {
    const button = event.currentTarget;
    const selected = document.querySelector('input[name="idPedidoSeleccionado"]:checked');
    if (!selected) {
        window.alert(button.dataset.message);
        return;
    }
    // Se conserva la ruta que preparó PHP y se le añade el ID de la fila seleccionada.
    const target = new URL(button.dataset.url, window.location.href);
    target.searchParams.set('id', selected.value);
    window.location.assign(target.toString());
});

// Rechaza una selección vacía o equivalente al estado visible antes de enviar la actualización.
document.querySelectorAll('form[data-order-state]').forEach((form) => {
    const selector = form.querySelector('select[name="estado"]');
    const error = form.querySelector('[data-order-error]');
    if (!selector || !error) return;
    // Limpia el error anterior en cuanto se elige otro estado.
    selector.addEventListener('change', () => {
        error.textContent = '';
        selector.setCustomValidity('');
    });
    // Impide el envío si falta el estado o si el cambio dejaría la misma etiqueta en pantalla.
    form.addEventListener('submit', (event) => {
        // La comparación usa el código visible del estado. Pendiente y Pagado se muestran como Abierto.
        const selectedCode = selector.selectedOptions[0]?.dataset.code;
        const message = !selector.value ? form.dataset.stateRequired
            : selectedCode === form.dataset.orderState ? form.dataset.stateEqual : '';
        selector.setCustomValidity(message);
        error.textContent = message;
        if (message) {
            event.preventDefault();
            selector.reportValidity();
        }
    });
});

// Mantiene la navegación con Tab dentro del diálogo abierto para no enfocar controles del fondo.
const accountDialog = document.querySelector('[role="dialog"][aria-modal="true"]');
if (accountDialog) {
    // Busca los controles visibles y habilitados cada vez que se navega por el diálogo.
    const controls = () => Array.from(accountDialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex="0"]'))
        // Excluye elementos deshabilitados y los que no ocupan espacio en la página.
        .filter((element) => !element.disabled && element.getClientRects().length > 0);
    const title = accountDialog.querySelector('h2');
    if (title) {
        title.tabIndex = -1;
        title.focus({preventScroll: true});
    }
    // Al llegar a un extremo del diálogo, Tab o Mayús + Tab lleva el foco al otro extremo.
    accountDialog.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;
        const list = controls();
        const firstControl = list[0];
        const lastControl = list[list.length - 1];
        if (event.shiftKey && document.activeElement === firstControl) {
            event.preventDefault(); lastControl?.focus();
        } else if (!event.shiftKey && document.activeElement === lastControl) {
            event.preventDefault(); firstControl?.focus();
        }
    });
}
