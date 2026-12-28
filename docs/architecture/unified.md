# Arquitectura unificada PREMIUM CASINO

## Alcance

Las primeras versiones son exclusivamente de entretenimiento. Créditos virtuales sin valor monetario, sin depósitos, retiros, compras, transferencias entre usuarios, conversión a dinero ni premios canjeables.

## Aplicaciones

- `apps/web`: React, Vite y TypeScript. Lobby, catálogo, buscador, favoritos, perfil, historial, inicio de sesión, registro y juegos de demostración.
- `apps/api`: NestJS. Autenticación, sesiones, catálogo, libro mayor de créditos, rondas de juego, adaptadores y administración.
- `apps/admin`: React, Vite y TypeScript. Catálogo, usuarios, rondas y auditoría.
- `apps/android`: React Native con Expo. Consume la misma API y no crea una base de datos independiente.

## Packages y extensiones

- `packages/shared-types`: contratos compartidos.
- `packages/api-client`: cliente HTTP tipado.
- `packages/design-system`: componentes visuales premium.
- `extensions/virtual-credits`: libro mayor transaccional e idempotencia.
- `extensions/game-catalog`: catálogo y juegos de demostración propios.
- `extensions/provider-adapters`: contrato de proveedor y adaptador simulado.
- `extensions/player-experience`: estados de carga, error y preferencias del jugador.

## Flujo de un juego

1. El cliente envía `gameId` y `idempotencyKey`; nunca envía saldo.
2. El servidor autentica la sesión y abre una transacción PostgreSQL.
3. Bloquea la cuenta con `SELECT ... FOR UPDATE` y valida el saldo.
4. Inserta la ronda y el débito con una restricción única de idempotencia.
5. Genera el resultado en el servidor con `crypto.randomInt`.
6. Si hay premio virtual, inserta el crédito y actualiza el balance en la misma transacción.
7. Confirma la transacción y devuelve la ronda y el nuevo balance.
8. Un reintento con la misma `idempotencyKey` devuelve el resultado original sin duplicar movimientos.

## Modelo de datos

- `users`: identidad y rol.
- `sessions`: token opaco hasheado, expiración y revocación.
- `credit_accounts`: balance entero por usuario.
- `credit_ledger_entries`: movimientos inmutables con tipo, importe, ronda y clave de idempotencia.
- `game_rounds`: estado, resultado y datos del juego.
- `game_catalog`: juegos propios y proveedor simulado.
- `favorites`: juegos favoritos por usuario.
- `audit_events`: acciones administrativas y de seguridad.

## Seguridad

- Contraseñas con bcrypt.
- Sesiones opacas con token aleatorio de 256 bits, hash en base de datos y expiración.
- Cookie HttpOnly y SameSite para web; bearer token para Android.
- Autorización de administrador en el servidor.
- Secretos solo en variables de entorno del backend.
- Servicios Docker con bindings a `127.0.0.1`.
- Pruebas unitarias de juegos e idempotencia y pruebas de integración contra PostgreSQL.

## Proveedores

El adaptador simulado expone catálogo, URL de lanzamiento, sesión, eventos, errores y disponibilidad. No representa ningún proveedor comercial real. Una integración futura requerirá contratos, licencias y adaptadores separados de los créditos virtuales.

## Vista previa

Este sandbox no publica servicios ni crea URLs públicas. La aplicación web se compilará y verificará localmente. La instrucción para importarla en Google AI Studio se documentará sin afirmar que el Preview fue creado o probado.
