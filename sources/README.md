# Fuentes incorporadas

Los repositorios se clonaron en modo superficial (`--depth 1`) para inspección. No se modificó su código ni se copiaron sus fuentes dentro de `Casinoo`.

| Repositorio | Clon verificado | Rama | Commit | Licencia detectada | Uso aprobado |
| --- | --- | --- | --- | --- | --- |
| `blurifycom/openora` | `/workspace/github__blurifycom__openora` | `dev` | `99336a2` | AGPL-3.0-only o comercial | Referencia de plugins, autenticación y auditoría |
| `ryan-west-casino/bowie-frontend` | `/workspace/github__ryan-west-casino__bowie-frontend` | `master` | `9e41b2b` | Sin licencia propia detectada | Solo referencia; no copiar código |
| `ryan-west-casino/bowie-backend` | `/workspace/github__ryan-west-casino__bowie-backend` | `master` | `832342a` | Sin licencia propia detectada | Solo referencia; no copiar código |
| `ZeppBoy/CasinoAngular` | `/workspace/github__ZeppBoy__CasinoAngular` | `master` | `2f1b413` | Proprietary según README | No reutilizar sin permiso escrito |
| `matvitorop/oblivion-place` | `/workspace/github__matvitorop__oblivion-place` | `main` | `c9cee99` | MIT | Referencia de UI y sesiones; backend no reutilizable tal cual |
| `vfairgames/vfair-games` | `/workspace/github__vfairgames__vfair-games` | `main` | `ccdb1b2` | Apache-2.0 | Fuente permisiva para componentes reutilizables |

## Reproducción de la incorporación

```bash
gh repo clone blurifycom/openora /workspace/github__blurifycom__openora -- --depth 1
gh repo clone ryan-west-casino/bowie-frontend /workspace/github__ryan-west-casino__bowie-frontend -- --depth 1
gh repo clone ryan-west-casino/bowie-backend /workspace/github__ryan-west-casino__bowie-backend -- --depth 1
gh repo clone ZeppBoy/CasinoAngular /workspace/github__ZeppBoy__CasinoAngular -- --depth 1
gh repo clone matvitorop/oblivion-place /workspace/github__matvitorop__oblivion-place -- --depth 1
gh repo clone vfairgames/vfair-games /workspace/github__vfairgames__vfair-games -- --depth 1
```

`proyecto1095si1-boop/Casinoo` estaba vacío en GitHub y fue el repositorio de entrega confirmado por el usuario.

## Regla de procedencia

Todo componente copiado desde una fuente debe conservar su aviso de licencia y registrarse en `docs/repository-analysis/`. No se incorporará código de repositorios sin licencia o con licencia proprietary sin autorización escrita.
