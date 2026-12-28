# Hallazgos de seguridad de las fuentes

Análisis estático; no equivale a una auditoría completa.

## Comunes

- No se leyó ni publicó el contenido de archivos `.env` reales.
- Las claves y connection strings detectados en configuraciones versionadas deben tratarse como potencialmente compromisados y rotarse antes de cualquier uso.
- Ninguna fuente se desplegará con credenciales de demo.

## Bowie Frontend

- El archivo `.env` está versionado. Contiene solo la variable `BACKEND_URL`, pero no debe versionarse.
- Dependencias de 2022 y ausencia de lockfile impiden reproducir el entorno de forma determinista.

## Bowie Backend

- `.env.example` contiene valores fijos para `APP_KEY` y `JWT_SECRET`; no se repetirán aquí. Deben rotarse si alguna vez se usaron.
- No hay `composer.lock`.
- El saldo inicial se asigna directamente en registro y el modelo contiene balances multicurrency; no se verificó un libro mayor transaccional completo.

## CasinoAngular

- `appsettings.json` versionado contiene una clave JWT no vacía.
- Se versionan artefactos `bin/` y `obj/`, incluido código compilado; el clon ocupa aproximadamente 123 MB.
- Los endpoints de poker del controller no muestran una comprobación visible de propiedad de la partida; requiere revisión del servicio antes de cualquier uso.
- El cálculo de `BalanceBefore`/`BalanceAfter` en `TransactionService` no representa una actualización transaccional del saldo.

## Place of Oblivion

- `BalancesController` acepta depósitos y retiros con importes proporcionados por el cliente.
- `UserBalanceRepsoitory` lee, valida y actualiza el saldo sin transacción ni bloqueo atómico.
- `GameSessionService` lee y actualiza el saldo y después inserta la sesión sin una transacción que cubra toda la operación.
- Usa `System.Random`, no un generador aleatorio criptográficamente seguro.
- El frontend envía `hashedPassword` y usa URLs localhost fijas.
- Los appsettings versionados contienen claves JWT y connection strings no vacíos.
- `vite.config.ts` está codificado en ISO-8859 en lugar de UTF-8.

## vFair Games

- El modo demo del frontend devuelve un balance constante; no debe confundirse con un libro mayor del servidor.
- Las credenciales de seed están documentadas para uso local y no deben usarse en producción.
- El compose expone ports de RabbitMQ en todas las interfaces; cualquier despliegue debe limitarse a loopback o a una red controlada.
- La integración de wallet externa usa importes numéricos y solicitudes con `requestId`; cualquier adaptación a créditos debe validar tipo, moneda virtual, unicidad y transacciones atómicas en el servidor.

## Openora

- Es alpha y está explícitamente orientado a apuestas reguladas con dinero real.
- Requiere revisión específica de los estándares de dinero, cumplimiento y auditoría antes de reutilizar módulos.
- Las variables sensibles incluyen secretos de autenticación, retiros, S3 y claves de API; no deben incluirse en frontend.
