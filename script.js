const toggleButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const yearLabel = document.getElementById('year');
const form = document.getElementById('visit-form');

if (toggleButton && navLinks) {
  toggleButton.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

if (yearLabel) {
  yearLabel.textContent = new Date().getFullYear();
}

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = {
      nombre: form.nombre.value.trim(),
      contacto: form.contacto.value.trim(),
      mensaje: form.mensaje.value.trim(),
    };

    if (!data.nombre || !data.contacto || !data.mensaje) {
      alert('Por favor completa todos los campos.');
      return;
    }

    const origin = window.location.origin;
    const apiUrl = origin && origin !== 'null' ? `${origin}/api/visitas` : 'http://localhost:3000/api/visitas';

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al enviar el formulario');
      }

      alert(result.message || 'Gracias por tu mensaje. Pronto nos comunicaremos contigo.');
      form.reset();
    } catch (error) {
      console.error(error);
      alert(`No se pudo enviar el formulario. Verifica que estás usando http://localhost:3000 y que el servidor está activo. ${error.message}`);
    }
  });
}

const lightbox = document.getElementById('gallery-lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('gallery-close');

function openLightbox(src, alt) {
  if (!lightbox || !lightboxImage || !lightboxCaption) return;
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightboxCaption.textContent = alt;
  lightbox.classList.add('active');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('active');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxImage.src = '';
}

document.querySelectorAll('.gallery-grid img').forEach((image) => {
  image.addEventListener('click', () => {
    openLightbox(image.dataset.full || image.src, image.alt);
  });
});

if (lightboxClose) {
  lightboxClose.addEventListener('click', closeLightbox);
}

if (lightbox) {
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
}
