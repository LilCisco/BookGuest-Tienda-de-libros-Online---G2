// Estas interacciones se comparten entre las pantallas que las necesitan.
// Gestiona los avisos, el menú de cuenta, la navegación, los contadores y las confirmaciones de formularios.
// Mantiene el aviso disponible mientras se lee con el puntero o se navega con el teclado.
function showNotice(notice) {
    let timeout;
    // Cancela el cierre automático mientras el usuario lee el aviso.
    const pause = () => window.clearTimeout(timeout);
    // Oculta el aviso y cancela cualquier cierre pendiente.
    const close = () => {
        pause();
        notice.hidden = true;
    };
    // Reinicia el plazo de cierre solo si el puntero y el foco están fuera del aviso.
    const schedule = () => {
        pause();
        if (!notice.hidden && !notice.matches(':hover, :focus-within')) {
            timeout = window.setTimeout(close, 4500);
        }
    };
    notice.hidden = false;
    notice.querySelector('[data-close-notice]').addEventListener('click', close);
    notice.addEventListener('mouseenter', pause);
    notice.addEventListener('mouseleave', schedule);
    notice.addEventListener('focusin', pause);
    // Espera al cambio de foco antes de comprobar si el usuario sigue dentro del aviso.
    notice.addEventListener('focusout', () => window.setTimeout(schedule, 0));
    schedule();
}

document.querySelectorAll('[data-bookguest-notice]').forEach(showNotice);

// Usa la URL de cada opción para cambiar de idioma sin perder la página actual.
document.querySelectorAll('select[data-navigate]').forEach((select) => {
    // Navega a la ruta que generó PHP con los filtros actuales.
    select.addEventListener('change', () => window.location.assign(select.value));
});

// El menú se cierra al salir con el foco o pulsar fuera. Escape devuelve el foco al botón.
const accountMenu = document.querySelector('[data-account-menu]');
if (accountMenu) {
    const trigger = accountMenu.querySelector('button[aria-controls]');
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    // Sincroniza la visibilidad del menú con el estado que anuncia el botón a los lectores de pantalla.
    const setOpen = (open) => {
        panel.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
    };

    // Alterna el menú de la cuenta desde el botón del avatar.
    trigger.addEventListener('click', () => setOpen(panel.hidden));
    // Cierra el menú si se pulsa fuera de la cuenta.
    document.addEventListener('click', (event) => {
        if (!accountMenu.contains(event.target)) setOpen(false);
    });
    // Deja el menú abierto mientras el foco pase de un elemento del menú a otro.
    accountMenu.addEventListener('focusout', (event) => {
        if (!accountMenu.contains(event.relatedTarget)) setOpen(false);
    });
    // Al cerrar con Escape, devuelve el foco al botón que abrió el menú.
    accountMenu.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || panel.hidden) return;
        event.preventDefault();
        setOpen(false);
        trigger.focus();
    });
}

// Ajusta la cantidad del detalle entre uno y las existencias indicadas por el servidor.
document.querySelectorAll('[data-quantity]').forEach((control) => {
    const input = control.querySelector('input');
    // Cada botón aporta un paso con signo para sumar o restar unidades.
    control.querySelectorAll('button[data-step]').forEach((button) => {
        // Aplica el incremento del botón dentro de los límites del campo, incluso si se borró la cantidad.
        button.addEventListener('click', () => {
            const current = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : 1;
            input.value = Math.min(Number(input.max), Math.max(Number(input.min), current + Number(button.dataset.step)));
        });
    });
});

// Las flechas desplazan un ancho visible. Al llegar a un extremo, vuelven al otro.
document.querySelectorAll('[data-scroll-track]').forEach((button) => {
    // Calcula el destino con el ancho actual de la lista para admitir cambios de tamaño de la ventana.
    button.addEventListener('click', () => {
        const track = document.getElementById(button.dataset.scrollTrack);
        const direction = Number(button.dataset.direction);
        const end = track.scrollWidth - track.clientWidth;
        let target = track.scrollLeft + direction * track.clientWidth;
        if (direction > 0 && track.scrollLeft >= end - 1) {
            target = 0;
        } else if (direction < 0 && track.scrollLeft <= 1) {
            target = end;
        }
        track.scrollTo({ left: target, behavior: 'smooth' });
    });
});

// Cada contador usa la fecha de fin que recibe de la vista.
document.querySelectorAll('[data-countdown]').forEach((timer) => {
    const digits = timer.querySelectorAll('strong');
    // Recalcula días, horas, minutos y segundos a partir del reloj para evitar desfases entre actualizaciones.
    const update = () => {
        const remaining = Math.max(0, Math.floor((Number(timer.dataset.countdown) - Date.now()) / 1000));
        const units = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
            Math.floor(remaining / 60) % 60, remaining % 60];
        // Muestra al menos dos cifras por unidad para mantener estable el ancho del contador.
        digits.forEach((digit, index) => { digit.textContent = String(units[index]).padStart(2, '0'); });
    };
    update();
    window.setInterval(update, 1000);
});

// Cada formulario define su propio mensaje para pedir confirmación antes del envío.
document.querySelectorAll('form[data-confirm]').forEach((form) => {
    // Cancela el envío si el usuario rechaza la confirmación.
    form.addEventListener('submit', (event) => {
        if (!window.confirm(form.dataset.confirm)) {
            event.preventDefault();
        }
    });
});

// Deshabilita el botón al confirmar la compra y lo restaura si se regresa con el navegador.
document.querySelectorAll('form[data-once]').forEach((form) => {
    const button = form.querySelector('button');
    // Bloquea el botón tras el primer envío para evitar compras duplicadas por un doble clic.
    form.addEventListener('submit', () => {
        button.disabled = true;
    });
    // Reactiva el botón si el navegador restaura la página desde su caché.
    window.addEventListener('pageshow', () => {
        button.disabled = false;
    });
});

// Sustituye un avatar que no pudo cargarse por el icono de usuario.
document.querySelectorAll('[data-avatar-image]').forEach((image) => {
    // Oculta la imagen dañada y revela el icono que PHP dejó a su lado.
    const fallback = () => {
        image.hidden = true;
        const sibling = image.nextElementSibling;
        if (sibling) sibling.hidden = false;
    };
    image.addEventListener('error', fallback);
    if (image.complete && !image.naturalWidth) fallback();
});
