const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;
const dataFile = path.join(__dirname, 'data', 'visitas.json');

app.use(express.json());
app.use(express.static(path.join(__dirname)));

async function readVisits() {
  try {
    const content = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.mkdir(path.dirname(dataFile), { recursive: true });
      await fs.writeFile(dataFile, '[]', 'utf8');
      return [];
    }
    throw error;
  }
}

async function saveVisits(visits) {
  await fs.writeFile(dataFile, JSON.stringify(visits, null, 2), 'utf8');
}

app.get('/api/visitas', async (req, res) => {
  try {
    const visits = await readVisits();
    res.json(visits);
  } catch (error) {
    res.status(500).json({ error: 'Error leyendo los registros.' });
  }
});

app.post('/api/visitas', async (req, res) => {
  const { nombre, contacto, correo, mensaje } = req.body;
  const contactoFinal = contacto || correo;

  if (!nombre || !contactoFinal || !mensaje) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
  }

  const nuevaVisita = {
    id: Date.now(),
    nombre,
    contacto: contactoFinal,
    mensaje,
    fecha: new Date().toISOString(),
    leido: false
  };

  try {
    const visits = await readVisits();
    visits.push(nuevaVisita);
    await saveVisits(visits);
    res.status(201).json({ message: 'Registro guardado correctamente.' });
  } catch (error) {
    res.status(500).json({ error: 'Error guardando el registro.' });
  }
});

app.patch('/api/visitas/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { leido } = req.body;

  if (typeof leido !== 'boolean') {
    return res.status(400).json({ error: 'Valor inválido para leido.' });
  }

  try {
    const visits = await readVisits();
    const index = visits.findIndex((visita) => visita.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Registro no encontrado.' });
    }

    visits[index].leido = leido;
    await saveVisits(visits);
    res.json({ message: 'Estado actualizado.' });
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando el registro.' });
  }
});

app.delete('/api/visitas/:id', async (req, res) => {
  const id = Number(req.params.id);

  try {
    const visits = await readVisits();
    const index = visits.findIndex((visita) => visita.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Registro no encontrado.' });
    }

    visits.splice(index, 1);
    await saveVisits(visits);
    res.json({ message: 'Registro eliminado.' });
  } catch (error) {
    res.status(500).json({ error: 'Error eliminando el registro.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
