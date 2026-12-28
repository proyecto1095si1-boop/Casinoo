# Vista previa en Google AI Studio

Estado actual: no se creó ni verificó un Preview público desde este sandbox.

El sandbox no publica servicios, tunnels ni URLs externas. La aplicación web se compila localmente y el backend se ejecuta solo en loopback durante las pruebas.

## Importación manual

1. Ejecuta `npm run build:web`.
2. El resultado estático está en `apps/web/dist`.
3. Importa ese directorio manualmente en Google AI Studio como aplicación de demostración.
4. Revisa la consola y la navegación antes de compartirla.

## Backend

El build estático no incluye NestJS ni PostgreSQL. Sin backend accesible, el inicio y la ayuda funcionan, pero el lobby muestra un error explícito y los juegos requieren autenticación y API real.

No se sustituirán silenciosamente los servicios reales por datos falsos. Si se añade un modo demo en el futuro, deberá identificarse visualmente y documentarse con sus límites y las conexiones que faltan para usar el backend real.
