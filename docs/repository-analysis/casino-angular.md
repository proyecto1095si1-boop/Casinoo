# CasinoAngular (`ZeppBoy/CasinoAngular`)

Análisis estático del commit `2f1b413` de la rama `master`.

## Tecnología

- Angular 18, TypeScript 5.5, Angular Material y SCSS.
- ASP.NET Core 8, Entity Framework Core 8, SQLite, JWT, BCrypt y Swagger.
- Pruebas con xUnit y Moq.

## Arquitectura y APIs

- Solution backend en capas API/Core/Infrastructure/Tests y frontend Angular.
- Base de datos SQLite con EF Core.
- APIs de auth, users, transactions y games.
- Juegos implementados o en desarrollo: slots, blackjack, roulette y poker.
- Autenticación JWT.
- Wallet: balance y transactions con tipos Deposit, Withdrawal, Bet y Win.
- Panel administrativo: no detectado.

## Licencia

- El README declara `Proprietary - Casino Application Development Project`.
- No hay LICENSE.
- No se copió código y no se reutilizará sin permiso escrito.

## Seguridad y mantenimiento

- Contiene una clave JWT no vacía en `appsettings.json` versionado.
- Versiona artefactos `bin/` y `obj/`, incluido código compilado.
- Los endpoints de poker requieren revisión de autorización por partida.
- El cálculo de balances en `TransactionService` no es una actualización transaccional.
- El README mezcla fases completadas con endpoints todavía planificados.
- Último commit verificado: 20 de noviembre de 2025.

## Requisitos y Preview

- .NET 8, Node y SQLite.
- .NET no está instalado en el entorno.
- No es adecuado para Preview ni reutilización.

## Clasificación

- **C — Solo referencia conceptual**, sin copiar código.
- **D — No reutilizable** por licencia proprietary e incompatibilidad con los requisitos de seguridad.
