# PREMIUM CASINO

Plataforma provisional de entretenimiento con créditos virtuales sin valor monetario.

## Estado verificado

- Seis repositorios fuente clonados y analizados estáticamente; `Casinoo` se creó como repositorio de entrega.
- Informes de licencias, seguridad y compatibilidad disponibles en `docs/`.
- No se copió código de Bowie ni CasinoAngular.
- API NestJS y libro mayor de créditos implementados con PostgreSQL.
- Web React/Vite y panel admin implementados.
- App Android Expo implementada y typechecked.
- Pruebas unitarias y de integración contra PostgreSQL.
- No se creó ni verificó un Preview público en Google AI Studio.

## Stack

- Web y admin: React, Vite y TypeScript.
- API: NestJS.
- Persistencia: PostgreSQL.
- Android: React Native con Expo, orientación vertical y Expo SecureStore.
- Juegos: implementaciones propias con proveedor simulado.

## Inicio local

Requisitos: Node 22, npm y PostgreSQL. El compose de desarrollo publica PostgreSQL solo en `127.0.0.1`.

```bash
npm install
docker compose -f infrastructure/docker/docker-compose.yml up -d
export DATABASE_URL='postgresql://premium:premium@127.0.0.1:5432/premium'
npm run db:migrate
PORT=3001 npm run dev:api
```

En otras terminales:

```bash
npm run dev:web
npm run dev:admin
```

La web usa `http://127.0.0.1:5173` y el admin `http://127.0.0.1:5174`. La API escucha solo en `127.0.0.1:3001`.

## Administración local

Define un email y una contraseña propia de al menos 12 caracteres, y ejecuta:

```bash
export SEED_ADMIN_EMAIL='tu-email@example.com'
export SEED_ADMIN_PASSWORD='una-contraseña-aleatoria'
npm run db:seed:admin
```

No uses credenciales de demo en producción.

## Android

```bash
cd apps/android
npm install
EXPO_PUBLIC_API_URL='http://10.0.2.2:3001/api' npm run android
```

El valor predeterminado es para emulador Android. Un dispositivo físico necesita una API accesible en una red privada de confianza; este sandbox no publica servicios.

## Pruebas y builds

```bash
npm test
DATABASE_URL='postgresql://premium:premium@127.0.0.1:5432/premium' npm run test:integration
npm run build
cd apps/android && npm run typecheck
```

## Estructura y documentación

- `apps/`: web, API, administración y Android.
- `packages/`: sistema de diseño, tipos compartidos y cliente API.
- `extensions/`: créditos virtuales, catálogo, proveedores y experiencia de jugador.
- `infrastructure/`: base de datos, Docker y despliegue.
- `docs/`: análisis, arquitectura, compatibilidad, seguridad, pruebas y Preview.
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
- [Pruebas](docs/testing.md)
- [Vista previa](docs/preview/README.md)
