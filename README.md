# NexoApp — soluciones digitales

Sitio comercial adaptable a móviles para presentar servicios de desarrollo web y aplicaciones, mostrar muestras de cada servicio, publicar precios en USD/CUP, explicar el pago por transferencia y recibir solicitudes que aparecen en el panel privado. Está hecho con React, Vite y Supabase.

## Desarrollo local

```bash
npm install
npm run dev
```

Los precios iniciales son referencias en USD; el precio anual de mantenimiento también es editable. El número de WhatsApp se configura en `src/App.jsx`, en la constante `phoneNumber`. Las muestras del catálogo son ilustraciones de demostración construidas con CSS, no capturas de proyectos reales.

## Catálogo editable con Supabase

1. Crea un proyecto en Supabase.
2. En **SQL Editor**, ejecuta el contenido actualizado de `supabase/setup.sql`. Si ya tenías una versión anterior, vuelve a ejecutar el archivo completo: añade los ajustes de cambio, planes de mantenimiento y solicitudes, y crea las políticas RLS correspondientes.
3. Copia `.env.example` como `.env.local` y completa la URL y la clave pública (anon/publishable) del proyecto:

   ```dotenv
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-publica
   ```

4. En **Authentication → Users**, crea tu cuenta de acceso. No hay registro público desde la web.
5. En **SQL Editor**, asigna el rol de administrador a tu cuenta, reemplazando el correo:

   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'tu-correo@ejemplo.com';
   ```

6. Reinicia Vite con `npm run dev`, abre la página y entra en **Administrar precios** desde el menú principal. Inicia sesión con la cuenta autorizada para administrar:
   - Precio de los servicios, guardado en USD.
   - Tasa de cambio manual en CUP por 1 USD; el público puede cambiar la moneda del catálogo.
   - Precio mensual y anual de mantenimiento. Los proyectos incluyen 3 meses de cambios y mantenimiento básico.
   - Solicitudes del formulario público: contacto, servicio, plan, importe de referencia y estado de seguimiento.

Los clientes pueden dejar una solicitud sin crear una cuenta. Su información queda protegida por RLS: el público solo puede enviar una solicitud y el administrador autenticado puede leerlas y cambiar su estado. Los visitantes también pueden contactarte directamente por WhatsApp. El sitio informa que aceptas transferencias, pero no procesa pagos.

La página pública solo necesita la clave anon/publishable, que está protegida por las políticas RLS. **Nunca** pongas una clave `service_role` en variables `VITE_*` ni en el código del navegador. Si cambias la metadata de una sesión que ya estaba abierta, cierra sesión e inicia de nuevo para renovar el token.

En producción, configura las mismas dos variables de entorno en el servicio de alojamiento y vuelve a generar el sitio. Si Supabase aún no está conectado, se muestran precios de referencia y la opción CUP queda deshabilitada hasta que se configure la tasa. Los cambios guardados en el panel se reflejan en el catálogo público al recargar la página.

## Comprobaciones

```bash
npm run lint
npm run build
```
