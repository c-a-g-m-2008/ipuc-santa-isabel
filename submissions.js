const yearLabel = document.getElementById('year');
const tableBody = document.querySelector('#visitas-table tbody');

if (yearLabel) {
  yearLabel.textContent = new Date().getFullYear();
}

function sanitizeText(value) {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

function getApiUrl(path) {
  const origin = window.location.origin;
  return `${origin}${path}`;
}

async function cargarVisitas() {
  try {
    const response = await fetch(getApiUrl('/api/visitas'));
    const visitas = await response.json();

    if (!Array.isArray(visitas)) {
      throw new Error('Respuesta inválida del servidor');
    }

    if (visitas.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="6">No hay registros aun.</td></tr>';
      return;
    }

    tableBody.innerHTML = visitas
      .map((visita) => {
        const fecha = new Date(visita.fecha).toLocaleString('es-CO');
        const contacto = sanitizeText(visita.contacto || visita.correo || '');
        const nombre = sanitizeText(visita.nombre || '');
        const mensaje = sanitizeText(visita.mensaje || '');
        const estado = visita.leido ? 'Leído' : 'No leído';
        const estadoClass = visita.leido ? 'badge badge-read' : 'badge badge-unread';

        return `
          <tr class="data-row ${visita.leido ? 'read' : ''}">
            <td>${nombre}</td>
            <td>${contacto}</td>
            <td>${mensaje}</td>
            <td>${fecha}</td>
            <td><span class="${estadoClass}">${estado}</span></td>
            <td>
              <div class="action-buttons">
                <button class="btn-secondary" data-action="toggle-read" data-id="${visita.id}">
                  ${visita.leido ? 'Marcar no leído' : 'Marcar leído'}
                </button>
                <button class="btn-danger" data-action="delete" data-id="${visita.id}">Eliminar</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    addActionListeners();
  } catch (error) {
    tableBody.innerHTML = '<tr><td colspan="6">No se pudo cargar los registros.</td></tr>';
    console.error(error);
  }
}

function addActionListeners() {
  const buttons = document.querySelectorAll('.action-buttons button');
  buttons.forEach((button) => {
    button.addEventListener('click', async () => {
      const action = button.dataset.action;
      const id = button.dataset.id;

      if (action === 'toggle-read') {
        const isRead = button.textContent.includes('no leído');
        await actualizarVisita(id, { leido: !isRead });
      }

      if (action === 'delete') {
        const confirmar = window.confirm('¿Eliminar este registro de visitante? Esta acción no se puede deshacer.');
        if (!confirmar) {
          return;
        }
        await eliminarVisita(id);
      }
    });
  });
}

async function actualizarVisita(id, body) {
  try {
    const response = await fetch(getApiUrl(`/api/visitas/${id}`), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.error || 'No se pudo actualizar el registro.');
    }

    cargarVisitas();
  } catch (error) {
    console.error(error);
    alert('No se pudo actualizar el registro. Intenta de nuevo.');
  }
}

async function eliminarVisita(id) {
  try {
    const response = await fetch(getApiUrl(`/api/visitas/${id}`), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.error || 'No se pudo eliminar el registro.');
    }

    cargarVisitas();
  } catch (error) {
    console.error(error);
    alert('No se pudo eliminar el registro. Intenta de nuevo.');
  }
}

cargarVisitas();
