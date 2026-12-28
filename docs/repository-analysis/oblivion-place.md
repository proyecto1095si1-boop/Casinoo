# Place of Oblivion (`matvitorop/oblivion-place`)

Análisis estático del commit `c9cee99` de la rama `main`.

## Tecnología

- Frontend: React 19, Vite 6, TypeScript 5.7, MUI 6, Zustand 5 y SignalR.
- Backend: ASP.NET Core 8, EF Core 9, SQL Server, JWT, AutoMapper y Swagger.

## Arquitectura y APIs

- Frontend y backend en un solution .NET.
- Base de datos MSSQL.
- APIs de Users, Balances, GameSession y ChatHub.
- Autenticación mediante cookies HTTPOnly y JWT.
- Wallet: balance por usuario con depósitos y retiros aceptados desde el cliente.
- Juegos: slot machine con sesiones e historial.
- Panel administrativo: no detectado.

## Licencias

- MIT License para el proyecto.
- También incluye inventarios de licencias de frontend y backend.

## Seguridad y mantenimiento

- El backend permite depositar o retirar importes arbitrarios enviados por el cliente.
- El saldo y la sesión de juego no se actualizan en una transacción atómica.
- Usa `System.Random`, no un generador aleatorio criptográficamente seguro.
- El frontend envía `hashedPassword` y tiene URLs localhost fijas.
- Contiene claves JWT y connection strings no vacíos en configuraciones versionadas.
- `vite.config.ts` tiene codificación ISO-8859.
- Último commit verificado: 4 de octubre de 2025; incluye documentación de pruebas.

## Requisitos y Preview

- .NET 8/9, SQL Server y Node.
- .NET no está instalado en el entorno.
- El backend completo no es adecuado para Preview.
- El frontend necesitaría refactor de configuración y estado antes de reutilizarse.

## Clasificación

- **B — Reutilizable con modificaciones**: componentes UI y concepto de sesiones, conservando notice MIT.
- **D — No reutilizable tal cual**: backend de balances, auth y juego por riesgos de seguridad y por no cumplir el libro mayor requerido.
