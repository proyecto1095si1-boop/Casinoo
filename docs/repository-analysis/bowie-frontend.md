# Bowie Frontend (`ryan-west-casino/bowie-frontend`)

Análisis estático del commit `9e41b2b` de la rama `master`.

## Tecnología

- Next.js 13, React 18, TypeScript 4.8, Tailwind CSS 3, DaisyUI 2, Sass y Axios.
- Pages Router y middleware.
- No se detectó lockfile; las dependencias son de 2022.

## Arquitectura y servicios

- Frontend de lobby de casino que consume un backend externo.
- Base de datos: ninguna en este repositorio.
- Configuración: `BACKEND_URL`.
- APIs: dependientes de Bowie Backend.
- Autenticación: formularios de login/registro y cookies relacionadas con el backend.
- Wallet: pantalla de balance y movimientos.
- Juegos: lobby y acceso a juegos internos o externos definidos por el backend.
- Panel administrativo: no detectado.

## Licencia

- No se detectó LICENSE ni declaración clara de licencia para el proyecto.
- No se copió código.

## Seguridad y mantenimiento

- `.env` está versionado; contiene `BACKEND_URL`, pero no debe versionarse.
- Dependencias antiguas y ausencia de lockfile.
- Último commit verificado: 5 de diciembre de 2022; mantenimiento aparentemente inactivo.

## Requisitos y Preview

- Node compatible con Next 13, package manager y Bowie Backend.
- El frontend aislado podría ejecutarse en un Preview después de limpiar configuración y dependencias.
- No se recomienda por licencia y obsolescencia.

## Clasificación

- **C — Solo referencia** para patrones de lobby.
- **D — No reutilizable directamente** hasta obtener una licencia expresa.
