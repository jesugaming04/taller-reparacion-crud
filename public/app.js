const alerta = document.getElementById('alerta');
const modalDetalle = new bootstrap.Modal(document.getElementById('modalDetalle'));

function mostrarAlerta(mensaje, tipo = 'success') {
  alerta.className = `alert alert-${tipo}`;
  alerta.textContent = mensaje;
  alerta.classList.remove('d-none');
  setTimeout(() => alerta.classList.add('d-none'), 4000);
}

// ==========================================
// CLIENTES
// ==========================================
async function cargarClientes() {
  const res = await fetch('/api/clientes');
  const clientes = await res.json();

  const lista = document.getElementById('listaClientes');
  const select = document.getElementById('repClienteId');

  lista.innerHTML = '';
  select.innerHTML = '<option value="">Seleccione un cliente...</option>';

  clientes.forEach((cli) => {
    select.innerHTML += `<option value="${cli.id}">${cli.nombre} (${cli.cedula})</option>`;
    lista.innerHTML += `
      <li class="list-group-item d-flex justify-content-between align-items-center px-0">
        <div>
          <strong>${cli.nombre}</strong> <span class="text-muted">(${cli.cedula})</span><br />
          <small class="text-muted">${cli.telefono}</small>
        </div>
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-info" onclick="verCliente(${cli.id})">Ver</button>
          <button class="btn btn-outline-primary" onclick="editarCliente(${cli.id})">Editar</button>
          <button class="btn btn-outline-danger" onclick="eliminarCliente(${cli.id})">Borrar</button>
        </div>
      </li>
    `;
  });
}

document.getElementById('formCliente').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('cliId').value;
  const payload = {
    cedula: document.getElementById('cliCedula').value,
    nombre: document.getElementById('cliNombre').value,
    telefono: document.getElementById('cliTelefono').value,
    correo: document.getElementById('cliCorreo').value,
  };

  const url = id ? `/api/clientes/${id}` : '/api/clientes';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();

  if (!res.ok) return mostrarAlerta(data.error, 'danger');
  mostrarAlerta(id ? 'Cliente actualizado' : 'Cliente registrado');
  limpiarCliente();
  cargarClientes();
  cargarReparaciones();
});

async function verCliente(id) {
  const res = await fetch(`/api/clientes/${id}`);
  const cli = await res.json();
  document.getElementById('tituloDetalle').textContent = `Cliente #${cli.id}`;
  document.getElementById('cuerpoDetalle').innerHTML = `
    <p><strong>Cédula:</strong> ${cli.cedula}</p>
    <p><strong>Nombre:</strong> ${cli.nombre}</p>
    <p><strong>Teléfono:</strong> ${cli.telefono}</p>
    <p><strong>Correo:</strong> ${cli.correo || 'No registrado'}</p>
  `;
  modalDetalle.show();
}

async function editarCliente(id) {
  const res = await fetch(`/api/clientes/${id}`);
  const cli = await res.json();
  document.getElementById('cliId').value = cli.id;
  document.getElementById('cliCedula').value = cli.cedula;
  document.getElementById('cliNombre').value = cli.nombre;
  document.getElementById('cliTelefono').value = cli.telefono;
  document.getElementById('cliCorreo').value = cli.correo || '';
}

async function eliminarCliente(id) {
  const res = await fetch(`/api/clientes/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (!res.ok) return mostrarAlerta(data.error, 'warning');
  mostrarAlerta(data.mensaje);
  cargarClientes();
}

function limpiarCliente() {
  document.getElementById('formCliente').reset();
  document.getElementById('cliId').value = '';
}
document.getElementById('btnLimpiarCliente').addEventListener('click', limpiarCliente);

// ==========================================
// REPARACIONES
// ==========================================
function badgeEstado(estado) {
  const colores = {
    'Recibido': 'secondary',
    'En revisión': 'info',
    'En reparación': 'warning',
    'Reparado': 'success',
    'Entregado': 'dark',
  };
  return `<span class="badge bg-${colores[estado] || 'secondary'}">${estado}</span>`;
}

async function cargarReparaciones() {
  const res = await fetch('/api/reparaciones');
  const reparaciones = await res.json();
  const tbody = document.getElementById('tablaReparaciones');
  tbody.innerHTML = '';

  reparaciones.forEach((rep) => {
    tbody.innerHTML += `
      <tr>
        <td>${rep.id}</td>
        <td>${rep.cliente_nombre}</td>
        <td>${rep.equipo}</td>
        <td>${badgeEstado(rep.estado)}</td>
        <td>$${Number(rep.costo).toFixed(2)}</td>
        <td>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-info text-white" onclick="verReparacion(${rep.id})">Ver</button>
            <button class="btn btn-warning" onclick="editarReparacion(${rep.id})">Editar</button>
            <button class="btn btn-danger" onclick="eliminarReparacion(${rep.id})">Borrar</button>
          </div>
        </td>
      </tr>
    `;
  });
}

document.getElementById('formReparacion').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('repId').value;
  const payload = {
    cliente_id: Number(document.getElementById('repClienteId').value),
    equipo: document.getElementById('repEquipo').value,
    falla: document.getElementById('repFalla').value,
    estado: document.getElementById('repEstado').value,
    costo: Number(document.getElementById('repCosto').value),
  };

  const url = id ? `/api/reparaciones/${id}` : '/api/reparaciones';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();

  if (!res.ok) return mostrarAlerta(data.error, 'danger');
  mostrarAlerta(id ? 'Orden actualizada' : 'Orden creada');
  limpiarReparacion();
  cargarReparaciones();
});

async function verReparacion(id) {
  const res = await fetch(`/api/reparaciones/${id}`);
  const rep = await res.json();
  document.getElementById('tituloDetalle').textContent = `Orden de Reparación #${rep.id}`;
  document.getElementById('cuerpoDetalle').innerHTML = `
    <p><strong>Cliente:</strong> ${rep.cliente_nombre} (${rep.cliente_cedula})</p>
    <p><strong>Teléfono:</strong> ${rep.cliente_telefono}</p>
    <p><strong>Equipo:</strong> ${rep.equipo}</p>
    <p><strong>Falla:</strong> ${rep.falla}</p>
    <p><strong>Estado:</strong> ${rep.estado}</p>
    <p><strong>Costo:</strong> $${Number(rep.costo).toFixed(2)}</p>
  `;
  modalDetalle.show();
}

async function editarReparacion(id) {
  const res = await fetch(`/api/reparaciones/${id}`);
  const rep = await res.json();
  document.getElementById('repId').value = rep.id;
  document.getElementById('repClienteId').value = rep.cliente_id;
  document.getElementById('repEquipo').value = rep.equipo;
  document.getElementById('repFalla').value = rep.falla;
  document.getElementById('repEstado').value = rep.estado;
  document.getElementById('repCosto').value = rep.costo;
}

async function eliminarReparacion(id) {
  const res = await fetch(`/api/reparaciones/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (!res.ok) return mostrarAlerta(data.error, 'danger');
  mostrarAlerta(data.mensaje);
  cargarReparaciones();
}

function limpiarReparacion() {
  document.getElementById('formReparacion').reset();
  document.getElementById('repId').value = '';
}
document.getElementById('btnLimpiarReparacion').addEventListener('click', limpiarReparacion);

cargarClientes();
cargarReparaciones();