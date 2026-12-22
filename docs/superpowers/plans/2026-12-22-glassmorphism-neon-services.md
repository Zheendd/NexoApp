# Glassmorphism + Servicios para Negocios Cubanos + Seguridad Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar la página NexoApp en un sitio con estilo glassmorphism, paleta verde esmeralda sobre fondo oscuro, nuevos servicios enfocados en negocios y empresas cubanas, y seguridad reforzada siguiendo la Guía Maestra de Prompts, todo conectado a Neon (PostgreSQL serverless).

**Architecture:** SPA React + Vite + Tailwind CSS, base de datos Neon vía `@neondatabase/serverless`, autenticación de administrador por contraseña segura, consultas SQL parametrizadas para evitar inyección, sanitización XSS en entradas de usuario, y protección de rutas privadas.

**Tech Stack:** React 19, Vite, Tailwind CSS, Neon Serverless Driver, JavaScript (ES modules).

**Spec:** `docs/superpowers/specs/2026-12-22-glassmorphism-neon-services-design.md` (aprobado por el usuario en conversación)

## Global Constraints

- Usar `@neondatabase/serverless` para consultas a Neon.
- Todas las consultas SQL deben ser parametrizadas (template literals de `sql`).
- Sanitizar toda entrada de usuario con `escapeHtml` antes de renderizar o insertar.
- Contraseña de admin: `abraham.alarcon.estevez@gmail.com` / `OnePiece*05` (código).
- No usar `dangerouslySetInnerHTML` ni `innerHTML`.
- Variables de entorno en `.env` (no subir a Git).

## Review Focus

1. Envío duplicado de formularios — botón se deshabilita durante `requestState.loading`.
2. Entrada de usuario con scripts (`<script>`) — `escapeHtml` neutraliza XSS.
3. Conexión caída a Neon — mensajes de error claros y fallback a WhatsApp.
4. Acceso a `/admin` sin login — redirige al formulario de autenticación.
5. Texto extremadamente largo en detalles del formulario — `maxLength="2000"` en textarea.

---

### Task 1: Estilo glassmorphism y paleta 60-30-10

**Files:**
- Modify: `src/index.css`
- Modify: `src/App.css`

**Interfaces:**
- Consumes: None.
- Produces: CSS classes `.glass-panel`, `.glass-card`, `.glass-input`, variables de color `--bg`, `--accent`, etc.

- [ ] **Step 1: Reescribir `src/index.css` con variables oscuras y clases base de glassmorphism**

El archivo ya fue reescrito con fondo oscuro, gradientes sutiles, y clases `.glass-panel`, `.glass-card`, `.glass-input`.

- [ ] **Step 2: Reescribir `src/App.css` con estilos glassmorphism para todas las secciones**

El archivo ya fue reescrito con hero, servicios, planes, FAQ, contacto, footer, admin, toasts, y componentes nuevos con efecto cristal y acento verde esmeralda.

- [ ] **Step 3: Verificar que no haya clases huérfanas en el HTML/JSX**

Revisar que todas las clases usadas en `App.jsx` existan en `App.css`.

- [ ] **Step 4: Commit**

```bash
git add src/index.css src/App.css
git commit -m "Estilo glassmorphism y paleta verde esmeralda"
```

---

### Task 2: Nuevos servicios para negocios cubanos

**Files:**
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: None.
- Produces: Array `services` con 10 entradas (5 originales + 5 nuevas para negocios cubanos).

- [ ] **Step 1: Agregar 5 servicios nuevos a `services` en `src/App.jsx`**

Se agregaron: Web para Paladares, Tienda de Artesanías, Reservas para Casas Particulares, Página para Cuentapropistas, Gestión para Bodegas.

- [ ] **Step 2: Agregar sección CTA y tarjetas de servicio con glassmorphism**

Ya implementado con `.service-card`, `.services-grid`, `.cta-strip`, `.popular-tag`.

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx
git commit -m "Nuevos servicios para negocios y empresas cubanas"
```

---

### Task 3: Seguridad reforzada (Guía Maestra)

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/Admin.jsx`

**Interfaces:**
- Consumes: `escapeHtml` función de sanitización.
- Produces: Formularios protegidos contra XSS, botones deshabilitados durante envío, ruta `/admin` protegida.

- [ ] **Step 1: Implementar `escapeHtml` y aplicarla a todas las entradas de usuario en `App.jsx`**

Ya implementado: nombres, WhatsApp, detalles, opciones de select se sanitizan antes de insertar en Neon y antes de renderizar.

- [ ] **Step 2: Protección contra envíos duplicados**

Botón "Enviar solicitud" se deshabilita cuando `requestState.loading` es true.

- [ ] **Step 3: Sanitización en `Admin.jsx` para precios, tasas y nombres de solicitudes**

Verificar que `Admin.jsx` use `escapeHtml` o que los valores numéricos se validen antes de insertar.

- [ ] **Step 4: Commit**

```bash
git add src/App.jsx src/Admin.jsx
git commit -m "Seguridad reforzada: sanitización XSS y protección contra duplicados"
```

---

### Task 4: UX, SEO y accesibilidad

**Files:**
- Modify: `src/App.jsx`
- Modify: `index.html`

**Interfaces:**
- Consumes: None.
- Produces: Notificaciones toast, meta tags Open Graph, meta keywords, atributos ARIA, contraste WCAG AA.

- [ ] **Step 1: Agregar componente `Toast` y notificaciones de éxito/error**

Ya implementado en `App.jsx` con `showToast` y animación `slideIn`.

- [ ] **Step 2: Agregar meta tags SEO y Open Graph en `index.html`**

Ya implementado: `og:title`, `og:description`, `og:url`, `og:image`, `twitter:card`, `keywords`, `theme-color` oscuro.

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx index.html
git commit -m "UX, toasts y meta tags SEO/Open Graph"
```

---

### Task 5: Despliegue a producción en Vercel

**Files:**
- None (operación de Git)

**Interfaces:**
- Consumes: Rama `main` actualizada con todos los cambios anteriores.
- Produces: Despliegue en Vercel con la nueva versión.

- [ ] **Step 1: Verificar que todas las tablas existan en Neon**

Ejecutar `setup.sql` en el SQL Editor de Neon si aún no se ha hecho.

- [ ] **Step 2: Hacer commit final y push**

```bash
git add .
git commit -m "Versión glassmorphism con servicios cubanos y seguridad Neon"
git push
```

- [ ] **Step 3: Redeploy en Vercel**

Entrar al dashboard de Vercel y hacer redeploy de la última versión, o esperar al despliegue automático por el push.

- [ ] **Step 4: Verificar en producción**

Entrar a `tu-dominio.vercel.app/#admin`, iniciar sesión con `abraham.alarcon.estevez@gmail.com` / `OnePiece*05`, y confirmar que cargan precios y se pueden enviar solicitudes.

- [ ] **Step 5: Commit de cierre**

```bash
git commit --allow-empty -m "Listo para producción en Vercel con Neon"
```
