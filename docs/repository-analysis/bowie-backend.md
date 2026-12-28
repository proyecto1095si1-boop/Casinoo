# Bowie Backend (`ryan-west-casino/bowie-backend`)

Análisis estático del commit `832342a` de la rama `master`.

## Tecnología

- PHP 8.0/8.1, Laravel Lumen 9, JWT Auth, Redis/Predis, PostgreSQL.
- Docker, Kubernetes, Swoole, PHPUnit y herramientas PHPCS.
- No hay `composer.lock`.

## Arquitectura y APIs

- API monolítica con rutas de auth, lobby y juegos internos.
- Rutas: login, register, logout, me, balance, lobby, rock-paper-scissors y three-in-a-row.
- External game init/callback están comentados.
- Base de datos PostgreSQL y Redis para cache/queues/sessions.
- Autenticación JWT; el README declara 2FA y ACL, no auditados completamente.
- Wallet: campos `usd`, `eur`, `gbp` y saldo inicial en el modelo de usuario.
- Juegos: dos juegos internos de ejemplo.
- Panel administrativo: no detectado claramente.

## Licencia

- No se detectó licencia propia clara.
- El campo `license: MIT` de `composer.json` corresponde a metadatos del proyecto base Lumen y no se interpreta como autorización de uso del código del proyecto.

## Seguridad y mantenimiento

- `.env.example` contiene valores fijos para claves de aplicación y JWT; deben rotarse si fueron usados.
- Falta lockfile y las dependencias son antiguas.
- Saldo inicial asignado directamente en registro.
- Último commit verificado: 5 de diciembre de 2022.

## Requisitos y Preview

- PHP 8, Composer, PostgreSQL, Redis y Docker.
- PHP y Composer no están instalados en el entorno.
- No es compatible con el Preview solicitado.

## Clasificación

- **C — Solo referencia** para rutas y separación frontend/backend.
- **D — No reutilizable directamente** por licencia no clara, obsolescencia y falta de un libro mayor transaccional verificado.
