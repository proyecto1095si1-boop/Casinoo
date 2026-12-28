# Openora (`blurifycom/openora`)

Análisis estático del commit `99336a2` de la rama `dev`.

## Tecnología y arquitectura

- TypeScript, Node 26.13.1+, pnpm 12.21+, Turbo y pnpm workspaces.
- Backend headless con Hono, oRPC, Zod, Drizzle ORM y SDK React.
- Monorepo con plugin host, inyección de dependencias explícita y adaptadores por ports.
- Módulos: IAM/PAM, wallet, casino gaming/lobby, CMS, compliance, audit, engagement, promo, sportsbook, admin console y analytics.
- No incluye UI de operador; el proyecto consumidor define frontend, branding y adaptadores.

## Infraestructura y APIs

- PostgreSQL 18 con migraciones Drizzle.
- Redis/Valkey para cache, rate limiting y brokers; RabbitMQ opcional.
- API oRPC/Hono con OpenAPI, eventos, workers y servidor MCP de desarrollo.
- Docker Compose incluye PostgreSQL, Redis/Valkey y RabbitMQ.

## Funciones

- Autenticación: Better Auth con IAM/PAM.
- Wallet: libro mayor orientado a dinero real, custody y compliance; no es un libro mayor de créditos virtuales.
- Juegos: gaming/lobby todavía early; no hay frontend de casino incluido.
- Administración: admin console y guards compartidos.
- Auditoría: registro append-only con hash chain.

## Licencia y compatibilidad comercial

- AGPL-3.0-only o licencia comercial.
- La sección 13 puede obligar a ofrecer el código fuente cuando se ofrece el software modificado como servicio de red.
- El uso comercial requiere aceptar copyleft o conseguir una licencia comercial separada.

## Seguridad y mantenimiento

- Estado alpha pre-1.0; el README desaconseja producción sin revisión propia.
- Requiere revisión específica de dinero, cumplimiento, auditoría y servicios sellados.
- Telemetría anónima configurable.
- Actividad reciente verificada en diciembre de 2026.

## Ejecución y Preview

- Requiere Node 26, pnpm 12, Docker, PostgreSQL y Redis.
- El quickstart estima aproximadamente 30 minutos.
- No es adecuado para el Preview solicitado: el backend completo es pesado y el runtime actual es Node 22.

## Clasificación

- **B — Reutilizable con modificaciones**: patrones de plugins, IAM, auditoría y adaptadores, sujetos a licencia.
- **C — Solo referencia**: gaming/lobby y arquitectura headless.
- **D — No reutilizable para esta versión**: wallet y flujos de dinero real.
