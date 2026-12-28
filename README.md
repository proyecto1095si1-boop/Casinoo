# PREMIUM CASINO

Plataforma provisional de entretenimiento con créditos virtuales sin valor monetario.

## Estado

- Repositorios fuente clonados y analizados estáticamente.
- Informes de licencias, seguridad y compatibilidad disponibles en `docs/`.
- Base aprobada: TypeScript, React/Vite, NestJS, PostgreSQL y React Native/Expo.
- No se copió código de Bowie ni CasinoAngular.
- No se mezcló el wallet de dinero real de Openora ni la integración de wallet externa de vFair con créditos virtuales.

## Estructura

- `apps/`: web, API, administración y Android.
- `packages/`: sistema de diseño, tipos compartidos y cliente API.
- `extensions/`: créditos virtuales, catálogo, proveedores y experiencia de jugador.
- `infrastructure/`: base de datos, Docker y despliegue.
- `docs/`: análisis, arquitectura, compatibilidad, seguridad y vista previa.
- `licenses/`: avisos de las fuentes.
- `sources/`: procedencia de los repositorios estudiados.

## Reglas

- El servidor siempre valida y registra los movimientos de créditos.
- No hay depósitos, retiros, compras, transferencias ni conversión a dinero.
- No se usan juegos ni proveedores comerciales sin autorización.
- Los servicios de desarrollo se ejecutan solo en loopback.
- No se afirma funcionamiento sin pruebas.

## Documentación

- [Análisis de repositorios](docs/repository-analysis/)
- [Licencias](licenses/NOTICE.md)
- [Compatibilidad](docs/compatibility/README.md)
- [Arquitectura](docs/architecture/unified.md)
- [Seguridad](docs/security/findings.md)
