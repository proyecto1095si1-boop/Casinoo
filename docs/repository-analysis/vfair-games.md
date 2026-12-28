# vFair Games (`vfairgames/vfair-games`)

Análisis estático del commit `ccdb1b2` de la rama `main`.

## Tecnología

- TypeScript 5.9, Node 24, pnpm 11 y Nx 22.
- React 19, Vite 8, Radix, NestJS 11, Socket.IO.
- Prisma 7, PostgreSQL 18, Redis 8 y RabbitMQ 4.3.

## Arquitectura

- Monorepo Nx con apps para cada juego, admin, partner simulado, games API, verification y KPI worker.
- Librerías compartidas: `game-math`, `game-contracts`, `games-web-shell`, `app-common`, `nest-utils` y `radix-palette`.
- Separación entre matemáticas de juegos, UI, transporte y wallet externa.

## APIs y servicios

- Games API con WebSockets para sesiones, bets, launch y fairness.
- Admin API/web, partner simulado API/web, verification web y KPI worker.
- PostgreSQL con Prisma; Redis para Socket.IO; RabbitMQ para KPI.
- Autenticación por session token y JWT de partner.

## Wallet y juegos

- Wallet externa con operaciones DEBIT, CREDIT y ROLLBACK y `requestId`.
- El operador sigue siendo responsable de los balances.
- Juegos: Dice, Mines, Limbo, Plinko y Keno.
- Resultados provably fair con seeds y HMAC; RTP configurable.
- Admin y reporting incluidos.

## Licencia y compatibilidad comercial

- Apache License 2.0.
- Compatible con reutilización comercial conservando licencia, avisos y cambios.

## Seguridad y mantenimiento

- El frontend demo devuelve un balance constante; no debe usarse como libro mayor real.
- Las credenciales de seed son solo para uso local.
- El compose expone puertos de RabbitMQ en todas las interfaces; debe limitarse a loopback o a una red controlada.
- La wallet externa usa importes numéricos; una adaptación a créditos debe usar importes enteros y transacciones atómicas.
- Actividad reciente verificada en septiembre de 2026.

## Requisitos y Preview

- Node 24, pnpm 11, Docker, PostgreSQL, Redis y RabbitMQ.
- El entorno actual tiene Node 22.
- El stack completo no es adecuado para el Preview solicitado.
- Las matemáticas y contratos pueden estudiarse o reutilizarse de forma aislada.

## Clasificación

- **A — Reutilizable**: `game-math`, contratos y pruebas, conservando Apache-2.0 y avisos.
- **B — Reutilizable con modificaciones**: games web shell y API, adaptándolos a créditos virtuales y infraestructura loopback.
- **D — No reutilizable para esta versión**: wallet externa orientada a dinero real.

## Verificación

No se afirmó que vFair se haya ejecutado; solo se clonó y analizó estáticamente.
