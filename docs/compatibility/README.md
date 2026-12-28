# Compatibilidad unificada

## Decisión

La base de implementación será un monorepo nuevo en TypeScript: React/Vite para web, NestJS para API, PostgreSQL para persistencia y React Native/Expo para Android. vFair es la única fuente con licencia permisiva clara y componentes directamente estudiables para reutilización.

## Matriz

| Componente | Tecnología | Compatibilidad | Decisión |
| --- | --- | --- | --- |
| Openora core | Node 26, pnpm 12, PostgreSQL, Redis | Requiere runtime y servicios distintos; AGPL o comercial | Referencia, no núcleo inicial |
| Openora wallet | Libro mayor orientado a dinero real | Incompatible con el requisito de separar créditos virtuales | No reutilizar |
| Bowie frontend | Next 13, React 18, TypeScript 4.8 | Antigua y sin licencia propia | Solo referencia |
| Bowie backend | PHP 8, Lumen 9, PostgreSQL, Redis | Antigua, sin lockfile ni licencia propia clara | Solo referencia |
| CasinoAngular | Angular 18, ASP.NET Core 8, SQLite | Licencia proprietary | No reutilizar |
| Oblivion frontend | React 19, Vite 6, MUI, Zustand | MIT, pero URLs y estado necesitan refactor | Referencia de UI con modificaciones |
| Oblivion backend | ASP.NET Core, EF Core, SQL Server | Saldo controlado por cliente y operaciones no atómicas | No reutilizar el backend actual |
| vFair game-math | TypeScript, pruebas unitarias | Apache-2.0 y desacoplado de infraestructura | Reutilizable con aviso |
| vFair games web shell | React 19, Vite, Socket.IO | Depende de API de partner y balance demo | Reutilizable con modificaciones |
| vFair games API | NestJS, Prisma, PostgreSQL, Redis, RabbitMQ | Infraestructura pesada y wallet externa | Referencia de adaptador; no desplegar tal cual |

## Incompatibilidades detectadas

- Node disponible: 22. Openora exige 26 y vFair exige 24; ninguna fuente se ejecutará con el runtime actual sin cambiar versiones.
- No hay .NET ni PHP en el entorno. CasinoAngular, Oblivion y Bowie backend no se ejecutarán aquí.
- Docker está disponible, pero el Preview solicitado no se creará desde este sandbox.
- Los backends no se mezclarán. Cada fuente se analiza de forma independiente.

## Créditos virtuales

Se implementará un libro mayor nuevo, separado de cualquier wallet de dinero real. Usa importes enteros, transacciones de base de datos, claves de idempotencia únicas y balance validado en el servidor. No habrá compras, transferencias, retiros, conversión a dinero ni premios canjeables.
