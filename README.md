# Sistema de Gestión para Taller de Reparación Técnica

Aplicación web full-stack desarrollada con **Node.js**, **Express**, **PostgreSQL**, **HTML5** y **Bootstrap 5** para realizar operaciones **CRUD** (Create, Read, Update, Delete) sobre clientes y órdenes de reparación desde una interfaz gráfica.

## Autor / Asignatura
- **Estudiante:** Jesús Espinoza
- **Asignatura:** Lenguaje de Programación

## Características principales
- **Gestión de Clientes:** registro, consulta individual (modal), edición, listado y eliminación.
- **Gestión de Órdenes de Reparación:** creación de órdenes vinculadas a un cliente, consulta individual, actualización de estado y costo, listado con `JOIN` y eliminación.
- **Integridad referencial:** la tabla `reparaciones` referencia a `clientes(id)` mediante clave foránea (`ON DELETE RESTRICT`), evitando borrar clientes con órdenes activas y mostrando un aviso claro en la interfaz.

## Tecnologías utilizadas
- **Backend:** Node.js, Express, `pg` (PostgreSQL client), `dotenv`
- **Base de datos:** PostgreSQL
- **Frontend:** HTML5, Bootstrap 5, JavaScript (`fetch` API)

## Estructura del proyecto
- `server.js`: servidor Express y rutas de la API REST (`GET`, `POST`, `PUT`, `DELETE`).
- `db.js`: configuración y conexión con PostgreSQL mediante `Pool`.
- `public/index.html`: interfaz gráfica con formularios, tablas y modal de detalle.
- `public/app.js`: lógica del cliente para consumir la API y actualizar la vista.
- `.env`: variables de entorno locales (no se sube al repositorio).
- `.gitignore`: archivos y carpetas excluidos de Git (`node_modules`, `.env`).

## Instalación y ejecución
1. Clonar el repositorio:
   ```bash
   git clone [https://github.com/jesugaming04/taller-reparacion-crud.git](https://github.com/jesugaming04/taller-reparacion-crud.git)
   cd taller-reparacion-crud