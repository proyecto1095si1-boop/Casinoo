# Despliegue

La configuración actual es exclusivamente de desarrollo local.

- API: bind a `127.0.0.1`.
- Web y admin Vite: bind a `127.0.0.1`.
- PostgreSQL compose: publica en `127.0.0.1`.
- Secretos: variables de entorno del backend, nunca en frontend.

Un despliegue de producción requiere revisión de TLS, secretos, copias de seguridad, limitación de tasa, registros, permisos y exposición de red. No se incluye configuración pública en este repositorio.
