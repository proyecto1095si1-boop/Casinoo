# Pruebas y verificación

## Unitarias

```bash
npm test
```

Cubren matemáticas de los juegos, adaptador simulado, hash de sesiones y transacciones del libro mayor con clientes simulados.

## Integración

Requiere PostgreSQL y la migración aplicada.

```bash
export DATABASE_URL='postgresql://premium:premium@127.0.0.1:5432/premium'
npm run db:migrate
npm run test:integration
```

La prueba registra un jugador, juega dos veces con la misma clave de idempotencia, verifica que la ronda y el balance no se duplican, comprueba saldo insuficiente y valida el endpoint de administración con rol admin.

## Builds

```bash
npm run build
cd apps/android && npm run typecheck
```

## Android y dependencias

```bash
cd apps/android
npm run typecheck
npx expo export --platform android
npm audit --omit=dev --audit-level=high
```

La auditoría del monorepo principal y de Android finalizó sin vulnerabilidades de producción.

## Smoke test local

La API respondió con 3 juegos en el catálogo y las builds de web y admin respondieron HTTP 200 en loopback.

## Límites

- No se ejecutó la app Android en un emulador o dispositivo físico; sí se verificó el bundle de Expo.
- No se creó un Preview público en Google AI Studio.
- Las pruebas de integración usan PostgreSQL local en loopback.
