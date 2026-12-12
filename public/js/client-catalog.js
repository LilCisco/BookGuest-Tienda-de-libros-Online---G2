// El catálogo se dibuja en PHP. Este script se ocupa de las portadas que fallan, el contador y el carrusel.
// Actualiza el tiempo restante y recarga al vencer la oferta para volver a consultar su precio.
document.querySelectorAll('[data-offer-end]').forEach((timer) => {
    const digits = timer.querySelectorAll('[data-offer-digit]');
    const end = Number(timer.dataset.offerEnd);
    if (!Number.isFinite(end) || end <= 0) return;
    let expired = false;
    // Calcula la cuenta regresiva desde la hora de fin y programa una sola recarga al llegar a cero.
    const update = () => {
        const remaining = Math.max(0, Math.floor((end - Date.now()) / 1000));
        const units = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
            Math.floor(remaining / 60) % 60, remaining % 60];
        // Rellena con un cero a la izquierda las cantidades de una sola cifra.
        digits.forEach((digit, index) => { digit.textContent = String(units[index]).padStart(2, '0'); });
        if (remaining === 0 && !expired) {
            expired = true;
            // Deja el contador en cero un instante antes de volver a consultar la oferta.
            window.setTimeout(() => window.location.reload(), 1200);
        }
    };
    update();
    window.setInterval(update, 1000);
});

// Muestra el título como respaldo si la descarga de una portada falla.
document.querySelectorAll('.book-cover, .product-image, .favorite-cover').forEach((image) => {
    // Reutiliza el texto alternativo de la portada y aplica el estilo de la ficha, la tarjeta o los favoritos.
    const showFallback = () => {
        const fallback = document.createElement('div');
        fallback.className = image.classList.contains('product-image') ? 'product-placeholder'
            : (image.classList.contains('favorite-cover') ? 'favorite-cover-empty' : 'book-cover-placeholder visible');
        fallback.textContent = image.alt;
        image.replaceWith(fallback);
    };
    image.addEventListener('error', showFallback, { once: true });
    if (image.complete && image.naturalWidth === 0) showFallback();
});

// Cambia el grupo de ofertas con los botones, las flechas del teclado o un gesto horizontal.
document.querySelectorAll('[data-offers-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('.offers-slides');
    const slides = [...track.children];
    if (slides.length < 2) return;

    let current = 0;
    let moving = false;
    let touchStart;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Avanza o retrocede de forma circular e ignora nuevas órdenes mientras dura la transición.
    const move = (direction) => {
        if (moving) return;
        const previous = slides[current];
        current = (current + direction + slides.length) % slides.length;
        const next = slides[current];
        next.hidden = false;
        // Con movimiento reducido se cambia de grupo sin desplazar las tarjetas.
        if (reducedMotion.matches) {
            previous.hidden = true;
            return;
        }

        moving = true;
        // Mientras sale, el grupo anterior sigue en pantalla pero sus enlaces ya no reciben foco.
        previous.inert = true;
        previous.classList.add('offers-slide-leaving');
        const timing = { duration: 600, easing: 'ease-in-out' };
        next.animate([{ transform: `translateX(${direction * 100}%)` }, { transform: 'translateX(0)' }], timing);
        const transition = previous.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-direction * 100}%)` }], timing);
        // Oculta el grupo anterior y lo deja listo para la próxima vuelta del carrusel.
        transition.onfinish = () => {
            previous.hidden = true;
            previous.inert = false;
            previous.classList.remove('offers-slide-leaving');
            moving = false;
        };
    };

    // Lee la dirección de avance de cada botón para reutilizar el mismo movimiento en ambos sentidos.
    carousel.querySelectorAll('[data-offers-step]').forEach((button) => {
        // El signo del paso determina si se muestra el grupo anterior o el siguiente.
        button.addEventListener('click', () => move(Number(button.dataset.offersStep)));
    });
    // Usa las flechas izquierda y derecha para cambiar de grupo sin desplazar la página.
    carousel.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    // Guarda la posición inicial del dedo para medir el gesto horizontal.
    track.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch') touchStart = event.clientX;
    });
    // Cambia de grupo solo si el dedo recorrió más de 40 píxeles en horizontal.
    track.addEventListener('pointerup', (event) => {
        if (event.pointerType !== 'touch' || touchStart === undefined) return;
        const distance = event.clientX - touchStart;
        touchStart = undefined;
        if (Math.abs(distance) > 40) move(distance > 0 ? -1 : 1);
    });
    // Descarta el punto de inicio si el navegador interrumpe el gesto.
    track.addEventListener('pointercancel', () => { touchStart = undefined; });
    // La rotación automática se pausa si se está leyendo o usando el carrusel, o cuando la pestaña queda oculta.
    window.setInterval(() => {
        if (!document.hidden && !carousel.matches(':hover, :focus-within')) move(1);
    }, 5000);
});
