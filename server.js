const express = require('express');
const path = require('path');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// RUTAS CRUD: CLIENTES
// ==========================================

// Read (Listado completo)
app.get('/api/clientes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clientes ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al consultar clientes' });
  }
});

// Read (Consulta individual por ID)
app.get('/api/clientes/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clientes WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al consultar el cliente' });
  }
});

// Create (Insertar cliente)
app.post('/api/clientes', async (req, res) => {
  const { cedula, nombre, telefono, correo } = req.body;
  if (!cedula || !nombre || !telefono) {
    return res.status(400).json({ error: 'Cédula, nombre y teléfono son obligatorios' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO clientes (cedula, nombre, telefono, correo)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [cedula.trim(), nombre.trim(), telefono.trim(), correo ? correo.trim() : null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Ya existe un cliente con esa cédula' });
    }
    res.status(500).json({ error: 'Error al registrar cliente' });
  }
});

// Update (Modificar cliente)
app.put('/api/clientes/:id', async (req, res) => {
  const { cedula, nombre, telefono, correo } = req.body;
  if (!cedula || !nombre || !telefono) {
    return res.status(400).json({ error: 'Cédula, nombre y teléfono son obligatorios' });
  }

  try {
    const result = await pool.query(
      `UPDATE clientes
       SET cedula = $1, nombre = $2, telefono = $3, correo = $4
       WHERE id = $5 RETURNING *`,
      [cedula.trim(), nombre.trim(), telefono.trim(), correo ? correo.trim() : null, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Esa cédula ya pertenece a otro cliente' });
    }
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
});

// Delete (Eliminar cliente con manejo de relación con reparaciones)
app.delete('/api/clientes/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM clientes WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json({ mensaje: 'Cliente eliminado correctamente' });
  } catch (err) {
    // Código 23503 en PostgreSQL: violación de llave foránea (ON DELETE RESTRICT)
    if (err.code === '23503') {
      return res.status(409).json({
        error: 'No se puede eliminar el cliente porque tiene reparaciones asociadas',
      });
    }
    res.status(500).json({ error: 'Error al eliminar cliente' });
  }
});

// ==========================================
// RUTAS CRUD: REPARACIONES
// ==========================================

// Read (Listado completo con datos del cliente)
app.get('/api/reparaciones', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, c.nombre AS cliente_nombre, c.cedula AS cliente_cedula, c.telefono AS cliente_telefono
      FROM reparaciones r
      JOIN clientes c ON r.cliente_id = c.id
      ORDER BY r.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al consultar reparaciones' });
  }
});

// Read (Consulta individual por ID de orden)
app.get('/api/reparaciones/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, c.nombre AS cliente_nombre, c.cedula AS cliente_cedula, c.telefono AS cliente_telefono, c.correo AS cliente_correo
      FROM reparaciones r
      JOIN clientes c ON r.cliente_id = c.id
      WHERE r.id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Orden de reparación no encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al consultar la reparación' });
  }
});

// Create (Insertar nueva orden de reparación)
app.post('/api/reparaciones', async (req, res) => {
  const { equipo, falla, estado, costo, cliente_id } = req.body;
  if (!equipo || !falla || !cliente_id) {
    return res.status(400).json({ error: 'Equipo, falla y cliente son obligatorios' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO reparaciones (equipo, falla, estado, costo, cliente_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [equipo.trim(), falla.trim(), estado || 'Recibido', Number(costo) || 0, Number(cliente_id)]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: 'No se pudo crear la reparación (verifica el cliente)' });
  }
});

// Update (Modificar orden de reparación)
app.put('/api/reparaciones/:id', async (req, res) => {
  const { equipo, falla, estado, costo, cliente_id } = req.body;
  if (!equipo || !falla || !cliente_id) {
    return res.status(400).json({ error: 'Equipo, falla y cliente son obligatorios' });
  }

  try {
    const result = await pool.query(
      `UPDATE reparaciones
       SET equipo = $1, falla = $2, estado = $3, costo = $4, cliente_id = $5
       WHERE id = $6 RETURNING *`,
      [equipo.trim(), falla.trim(), estado || 'Recibido', Number(costo) || 0, Number(cliente_id), req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Orden de reparación no encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: 'Error al actualizar la reparación' });
  }
});

// Delete (Eliminar orden de reparación)
app.delete('/api/reparaciones/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM reparaciones WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Orden de reparación no encontrada' });
    }
    res.json({ mensaje: 'Orden de reparación eliminada' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar la reparación' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});