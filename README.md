# POC Ecommerce

Prueba de concepto: tienda online + panel admin (single-tenant). Backend en Go (arquitectura hexagonal), frontend en React + Tailwind, SQLite.

## Cómo correr

### Backend

```bash
# Crear DB y cargar datos de prueba (10 categorías, ~150 productos, 3 banners, admin, 200 ventas)
go run ./cmd/seed

# Iniciar API (puerto 8080)
go run ./cmd/api
```

Variables de entorno opcionales: `DB_PATH` (default: `data.db`), `PORT` (default: `8080`), `JWT_SECRET`.

### Frontend

```bash
frontend/npm install
frontend/npm run dev
```

Abre http://localhost:5173. La API se usa por proxy en `/api` → `http://localhost:8080`.

### Admin

- URL: http://localhost:5173/admin (o /admin/login)
- Usuario: `admin@tienda.com` / `admin123`

## Funcionalidades

- **Storefront:** Home con banners, novedades, destacados, productos por categoría; búsqueda; detalle de producto; carrito persistente; checkout (pago simulado).
- **Admin:** Login; dashboard con métricas (ventas día a día y mensual); listado de órdenes y cambio de estado (pendiente → pagada → en preparación → enviada); listado de productos y categorías; ABM de categorías y usuarios.

---

## Deploy en Railway

El proyecto puede desplegarse en [Railway](https://railway.app) con un solo servicio (API + frontend servidos desde el mismo origen).

1. **Conectar el repo** en Railway y crear un servicio desde este repositorio.
2. **Usar el Dockerfile** del repo (Railway lo detecta automáticamente).
3. **Variables de entorno** (opcionales):
   - `JWT_SECRET`: clave para JWT (recomendado en producción).
   - `DB_PATH`: ruta del SQLite. Para **persistencia**, crear un **Volume** en el servicio, montarlo (ej. `/data`) y definir `DB_PATH=/data/data.db`.
4. El **seed** se ejecuta al arrancar; si la DB ya tiene datos, se omite (idempotente).
5. 

Tras el deploy, la URL que asigne Railway sirve tienda + admin. Admin: `/admin`, usuario `admin@tienda.com` / `admin123`.

### PR automático develop → main

Con Railway conectado a GitHub, cada merge a `develop` dispara un deploy. Cuando ese deploy termina **correctamente**, un workflow de GitHub Actions crea (o reutiliza) un PR de `develop` hacia `main`.

- **Workflow:** `.github/workflows/pr-develop-to-main.yml`
- **Requisito:** Que Railway reporte el estado del deployment a GitHub (deployment status). Con la integración estándar Railway ↔ GitHub suele estar cubierto; si no, en el proyecto de Railway revisar que la rama desplegada sea `develop` y que los deployment status se envíen a GitHub.
- Si ya existe un PR abierto develop → main, no se crea otro.
