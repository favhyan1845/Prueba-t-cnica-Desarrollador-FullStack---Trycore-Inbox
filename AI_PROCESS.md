# AI_PROCESS.md — Registro de Proceso con IA

Este documento registra de manera cronológica y honesta el uso de herramientas de Inteligencia Artificial durante el desarrollo de la prueba técnica para **Trycore Colombia** (Sistema de Gestión de Proyectos y Cálculo de Valor Ganado — EVM).

---

## 1. Herramientas de IA utilizadas y justificación

- **Cline (agente de codificación en VS Code)**: Elegido porque permite trabajar directamente sobre el workspace del repositorio, leer archivos de contexto (`README.md`, documento de la prueba técnica), verificar comandos de terminal (`git`, `node`, pruebas) y mantener trazabilidad paso a paso de los cambios por fase.

*(Se actualizará esta sección si se incorporan otras herramientas durante las Fases 1–4.)*

---

## 2. Registro cronológico de prompts (textuales)

> Regla: Todos los prompts se copian textualmente y en orden cronológico, sin resumir ni parafrasear.

### Fase 0 — Preparación

**Prompt #1 (Inicio de Fase 0 — lectura de README, Gitflow, commits y documento de explicación privado):**
```text
quiero que leas el readme y ejecutes la fase 0, cuando la crees con el paso a paso de lo que se debe realizar, ve cargando commits y un documento de explicacion el cual no debe cargarse se usaria .gitignore
```

### Fase 1 — Backend

**Prompt #2 (Verificación de estado de HU-02 en Jira):**
```text
ya termine de realizar la importacion a Jira, revisando la HU-02, veo que hay 3 sub task estas ya estan hechas?

SUB-02.1: Implementar motor de cálculo EVM por actividad y consolidado.

SUB-02.2: Implementar reglas de interpretación de CPI y SPI.

SUB-02.3: Escribir pruebas unitarias cubriendo todos los escenarios validados manualmente.
```

**Prompt #3 (Inicio de implementación de Fase 1 — Backend NestJS + Microservicios + MongoDB + EVM):**
```text
inicia realizando la fase 1
```

### Fase 2 — Frontend

**Prompt #4 (Inicio de implementación de Fase 2 — React Native Dashboard EVM):**
```text
continuemos con la fase 2
```

### Fase 3 — Infraestructura y Calidad

**Prompt #5 (Inicio de implementación de Fase 3 — Docker, MongoDB init, CI/CD con Vault):**
```text
continua con la fase 3
```

### Fase 4 — Entregables Finales

**Prompt #6 (Inicio de Fase 4 — README legible y cierre de entregables):**
```text
inicia con la fase 4 y arregla el readme para que quede legible
```

**Prompt #7 (Alineación con respuestas de evaluación técnica — 5 definiciones clave):**
```text
para el desarrollo que hice, con la prueba realice unas preguntas las cuales fueron constestadas y quiero que las tengas encuenta para el desarrollo

1. ¿App móvil o dashboard web?
Puedes usar React Native con Expo y presentarlo como dashboard web (Expo for Web). Lo importante es que el código esté en React Native, porque esa es la tecnología que estamos evaluando. No necesitas React.js puro. En el video muéstralo funcionando en web, en un emulador o en ambos.

2. ¿Contenedores múltiples o monolito modular?
Por el tiempo de entrega, un monolito modular desacoplado por dominios es válido. Lo que valoramos es que los dominios queden bien separados (proyectos, actividades, cálculo EVM). También queremos que en tu AI_PROCESS.md expliques cómo lo partirías en microservicios si el sistema creciera. Para correrlo basta con un docker-compose que levante la API y MongoDB.

3. ¿CI/CD con GitHub Actions o GitLab CI y un .env.example?
Sí, es aceptable. Un pipeline en GitHub Actions o GitLab CI que compile y corra las pruebas cumple el objetivo. Documenta las variables en un .env.example y no subas secretos reales al repositorio. Como plus, puedes explicar brevemente cómo integrarías Vault para gestionar esos secretos en un entorno real.

4. ¿Null o 0 cuando no hay datos suficientes?
No tenemos una convención impuesta: esa decisión es tuya y también es parte de lo que evaluamos. Te pedimos tres cosas:

Que el comportamiento sea consistente.
Que esté documentado en el contrato OpenAPI.
Que esté cubierto por pruebas.
Como referencia, ten en cuenta que en EVM un 0 sí tiene significado (por ejemplo, un CPI de 0 indicaría que no se ha generado valor). Piensa si devolver 0 podría llevar a una mala lectura del indicador. Cuéntanos en tu documento de proceso qué decidiste y por qué.

5. ¿CPI, SPI y EAC consolidados se calculan con sumatorias o como promedio?
Con sumatorias, no con promedios. Primero sumas PV, EV, AC y BAC de todas las actividades del proyecto, y con esos totales calculas los indicadores consolidados:

CPI = ΣEV / ΣAC
SPI = ΣEV / ΣPV
EAC = ΣBAC / CPI consolidado
Promediar los índices de cada actividad daría el mismo peso a una actividad pequeña que a una grande, y el resultado no reflejaría la realidad del proyecto.
```

---

## 3. Cómo aprendí EVM y validación manual antes de codificar

### 3.1 Concepto central del Valor Ganado (PMI)
Medir por separado cuánto tiempo ha pasado o cuánto dinero se ha gastado no indica la salud real de un proyecto. El **Valor Ganado (EVM)** conecta tres dimensiones en una misma unidad monetaria a la fecha de corte:
1. **PV (Planned Value / Valor Planificado)**: Cuánto trabajo *debería* haberse completado en dinero según el cronograma (`% planificado × BAC`).
2. **EV (Earned Value / Valor Ganado)**: Cuánto trabajo *realmente* se completó expresado en presupuesto original (`% completado × BAC`).
3. **AC (Actual Cost / Costo Real)**: Cuánto dinero *realmente* se gastó para lograr ese avance.

### 3.2 Fórmulas estudiadas e interpretación

| Indicador | Fórmula | Interpretación |
|---|---|---|
| **PV** | `% planificado × BAC` | Presupuesto asignado al trabajo programado hasta la fecha de corte. |
| **EV** | `% completado × BAC` | Valor presupuestado del trabajo realmente ejecutado. |
| **CV** | `EV − AC` | Variación de costo. `> 0` bajo presupuesto (favorable), `< 0` sobre presupuesto (desfavorable). |
| **SV** | `EV − PV` | Variación de cronograma. `> 0` adelantado (favorable), `< 0` atrasado (desfavorable). |
| **CPI** | `EV / AC` | Eficiencia de costos. `> 1` rinde más de $1 por cada $1 gastado; `< 1` sobrecosto. |
| **SPI** | `EV / PV` | Eficiencia de cronograma. `> 1` adelantado; `< 1` atrasado. |
| **EAC** | `BAC / CPI` | Estimación a la conclusión manteniendo el desempeño actual de costos. |
| **VAC** | `BAC − EAC` | Variación proyectada al finalizar. `> 0` ahorro esperado; `< 0` déficit esperado. |

### 3.3 Hallazgos clave validados antes de escribir código
1. **Regla de consolidación por proyecto**: Los índices `CPI` y `SPI` del proyecto **no** se calculan promediando los `CPI`/`SPI` de las actividades. Primero se suman `BAC`, `PV`, `EV` y `AC` de todas las actividades, y sobre esos totales consolidados se aplican las fórmulas. (Validado en el Escenario 3 de `docs/evm-manual-validation.md`: el promedio simple daría `CPI = 1.0074` simulando ahorro, cuando el `CPI` real consolidado es `0.9474`, indicando sobrecosto de `$1,500`).
2. **Casos borde críticos detectados**:
   - `AC = 0`: `EV / AC` produce división por cero (`CPI = null`), por lo que `EAC` y `VAC` tampoco son calculables.
   - `PV = 0`: `EV / PV` produce división por cero (`SPI = null`).
   - `% completado = 0` con `AC > 0`: `EV = 0`, por lo que `CPI = 0`. Aunque `CPI` sí es `0`, calcular `EAC = BAC / CPI` dividiría por cero (`Infinity`); en ese caso `EAC` y `VAC` deben retornarse como `null` con interpretación explícita.
   - Proyecto sin actividades: totales en `0` e índices en `null` con estado `"Sin actividades"`.

Los casos numéricos completos calculados manualmente están documentados en `docs/evm-manual-validation.md`.

---

## 4. Decisiones donde no seguí la sugerencia de la IA

1. **Cálculo de `EAC` con precisión sin redondear (`rawCpi`) y bloqueo de `CPI = 0` (`avance = 0%`, `AC > 0`)**:
   - **Qué surgió inicialmente**: Redondear `CPI` a 4 decimales en el flujo principal y utilizar ese valor ya redondeado para calcular `EAC = BAC / CPI`, protegiendo únicamente la división por cero cuando `AC = 0`.
   - **Por qué tomé un camino diferente**: Al contrastar contra los cálculos manuales de `docs/evm-manual-validation.md`, dividir `20000 / 0.6667` daba `$29,998.50` en lugar de `$30,000.00`. Además, si `% completado = 0` con `AC > 0`, `CPI` es `0` válido, pero `EAC = BAC / 0` producía `Infinity`. Por ello se mantuvo `rawCpi` sin redondear para `EAC`/`VAC` y se devolvió `null` cuando `CPI <= 0`.
   - **Verificación**: Se validaron ambos casos en `evm-calculator.service.spec.ts` (Escenario 2 y Caso Borde 4C) y en el test de integración E2E.

2. **Contenerización del Frontend React Native mediante `expo export --platform web` + Nginx en lugar de servidor de desarrollo Metro**:
   - **Qué surgió inicialmente**: Levantar `npx expo start --web` directamente dentro del contenedor Docker de `frontend`.
   - **Por qué tomé un camino diferente**: Un servidor Metro en Docker consume mucha memoria, recompila bajo demanda en el arranque y expone artefactos de desarrollo. Se implementó un `Dockerfile` multi-stage que genera el bundle estático con `expo export --platform web` y lo sirve con `nginx:1.27-alpine` en el puerto `8081` (dejando `expo start` disponible para desarrollo móvil local con Expo Go).
   - **Verificación**: Se construyó y levantó el stack completo con `docker compose up -d --wait`, confirmando respuesta `200 OK` en `http://localhost:8081` y consumo real contra `http://localhost:3000/api`.

---

## 5. Decisión de arquitectura tomada de forma independiente

- **Monorepo NestJS con API Gateway HTTP + Microservicio de Dominio EVM por TCP (`backend/apps/api-gateway`, `backend/apps/evm-service`, `backend/libs/shared`)**:
  - Se separó la exposición REST, validación de DTOs (`ValidationPipe`), documentación OpenAPI (`/api-docs`) y mapeo de errores HTTP en un **API Gateway**, desacoplado de la persistencia MongoDB (Mongoose) y del cálculo EVM en el **EVM Microservice** vía `Transport.TCP`.
  - Dentro de `evm-service`, los tres dominios quedaron claramente separados (`projects/`, `activities/`, `evm/`), manteniendo el motor matemático `EvmCalculatorService` completamente aislado de Mongoose y de los controladores RPC para poder probarlo como lógica pura determinista.
  - Se centralizaron contratos, DTOs, constantes y mensajes de interpretación en `@app/shared` para evitar duplicación y números/strings mágicos.
  - En el frontend, la aplicación está construida en **React Native + Expo** (`frontend/`), ejecutándose tanto en navegador mediante **Expo for Web** (`react-native-web`) como en dispositivos/emuladores vía Expo Go.

### 5.1 Cómo partiría el sistema en microservicios independientes si creciera

Actualmente `api-gateway` y `evm-service` ya están desacoplados por red (TCP), y dentro de `evm-service` los dominios (`projects`, `activities`, `evm`) no comparten acoplamiento interno. Si el sistema creciera en tráfico, equipos o requerimientos (portafolios con miles de actividades, histórico de curvas S o auditoría financiera), la evolución natural sería:

1. **Separar en 3 microservicios desplegables con bases de datos independientes (Database-per-Service)**:
   - **`projects-service`**: Dueño del ciclo de vida de proyectos, metadatos, portafolios y permisos (su propia BD).
   - **`activities-service`**: Dueño de la gestión de actividades, presupuestos (`BAC`), avances y costos reales (`AC`).
   - **`evm-engine-service`**: Servicio dedicado al cálculo de métricas EVM, snapshots históricos (curva S semanal/mensual) y proyecciones consolidadas (CQRS / vistas materializadas).
2. **Comunicación asíncrona orientada a eventos (Kafka o RabbitMQ)**:
   - Cuando `activities-service` crea, modifica o elimina una actividad, publica eventos de dominio (`ActivityCreated`, `ActivityUpdated`, `ActivityDeleted`) usando el patrón **Transactional Outbox**.
   - `evm-engine-service` consume esos eventos de forma idempotente, recalcula las sumatorias consolidadas (`ΣBAC`, `ΣPV`, `ΣEV`, `ΣAC`) y actualiza el resumen materializado del proyecto sin bloquear la escritura.
   - Si se elimina un proyecto en `projects-service`, un evento `ProjectDeleted` dispara la limpieza en cascada asíncrona (o coordinación vía Saga).
3. **API Gateway / BFF**: Mantiene el contrato unificado hacia React Native, realiza composición de respuestas cuando se requiera lectura síncrona y agrega *rate limiting*, *circuit breakers* y autenticación JWT/OAuth2.

### 5.2 Decisión de diseño: `null` vs `0` ante datos insuficientes en EVM

Se decidió devolver **`null`** (y nunca `0`) cuando no existen datos suficientes para calcular un indicador, reservando el valor **`0`** exclusivamente para los casos en los que `0` tiene significado matemático y de negocio en EVM:

- **Cuándo retorna `null`**:
  - `AC = 0` → `cpi = null`, `eac = null`, `vac = null` (estado `NO_DATA`, semáforo `GRAY`: *"Sin costo real registrado (AC = 0)"*).
  - `PV = 0` → `spi = null` (estado `NO_DATA`, semáforo `GRAY`: *"Sin avance planificado (PV = 0)"*).
  - Proyecto sin actividades (`activities = []`) → totales monetarios en `0`, pero `cpi = null`, `spi = null`, `eac = null`, `vac = null` (estado `NO_DATA`, semáforo `GRAY`).
  - Avance real `0%` (`EV = 0`) con `AC > 0` → `cpi = 0` es válido, pero `EAC = BAC / CPI` dividiría por cero; por ello `eac = null` y `vac = null` (evitando `Infinity`).
- **Cuándo retorna `0` con significado real**:
  - Avance real `0%` (`EV = 0`) con `AC > 0` → `cpi = 0` (alerta `RED` / `OVER_BUDGET`: se gastó presupuesto sin generar valor). Devolver `0` cuando `AC = 0` habría sido engañoso porque llevaría al líder de proyecto a interpretar una crisis de sobrecosto cuando simplemente aún no se han registrado gastos.
- **Consistencia verificada en toda la pila**:
  - **Contrato OpenAPI (`backend/libs/shared/src/dto/evm-response.dto.ts` y `app.setup.ts`)**: Propiedades marcadas con `nullable: true` y descripción explícita de las reglas `null` vs `0`.
  - **Pruebas unitarias y E2E**: Cubierto en `evm-calculator.service.spec.ts` (Casos 4A–4D) y vía HTTP + validación de esquema Swagger en `backend/test/app.e2e-spec.ts`.
  - **Frontend React Native**: `formatIndex(null)` / `formatCurrency(null)` muestran `N/A` con badge `GRAY` ("Sin datos"), mientras `0` se muestra como `0.0000` / `$0.00` con alerta `RED` cuando corresponde.

### 5.3 Gestión de secretos con HashiCorp Vault en un entorno productivo real

El repositorio incluye las plantillas sin secretos reales (`.env.example`, `.env.docker.example`, `backend/.env.example`, `frontend/.env.example`), un servidor Vault local en `docker-compose.yml` con `infra/vault/seed-secrets.sh` y pipelines en GitHub Actions (`.github/workflows/ci.yml`), Azure DevOps (`azure-pipelines.yml`) y Jenkins (`Jenkinsfile`). En un entorno productivo real integraría Vault así:

1. **Autenticación sin credenciales estáticas**: En Kubernetes/VMs cloud usaría **Kubernetes Auth** o **IAM Auth**; en CI/CD usaría **OIDC / JWT Auth** (o AppRole con `role_id`/`secret_id` rotados) en lugar de un `VAULT_TOKEN` estático.
2. **Secretos dinámicos para MongoDB (Database Secrets Engine)**: En lugar de guardar una `MONGODB_URI` estática, Vault generaría credenciales temporales en MongoDB con TTL limitado y renovación/rotación automática por instancia.
3. **Inyección en runtime (Vault Agent / CSI Provider)**: Un sidecar o *CSI driver* montaría los secretos en memoria (`tmpfs`, nunca en Git ni en capas Docker) con políticas de mínimo privilegio por servicio.

---

## 6. Verificación de cálculos y pruebas

- **Fase 0**: Se verificaron manualmente 4 escenarios numéricos (saludable, crítico, multi-actividad mixto y casos borde) y se contrastaron aritméticamente mediante cálculo independiente en `docs/evm-manual-validation.md`.
- **Fase 1**:
  - Pruebas unitarias (`npm run test:cov`): 4 suites, 26 pruebas pasando, cobertura > 95% sobre lógica de negocio (`EvmCalculatorService` con 100% de sentencias/funciones/líneas).
  - Pruebas de integración (`npm run test:e2e`): `MongoMemoryServer` + microservicio TCP real + `api-gateway` HTTP validando `/api/health`, `/api-docs-json`, CRUD completo de proyectos y actividades, cálculo consolidado de 3 actividades, cascada de eliminación y errores `400`/`404`.
  - Calidad estática: `npm run lint` (ESLint + Prettier) y `npm run build` sin errores.
- **Fase 2**:
  - Pruebas unitarias (`frontend` — `npm run test:cov`): 4 suites, 13 pruebas pasando (`api.client`, `validators`, `formatters`, `chart-math`, cobertura 88.49%).
  - Calidad y empaquetado: `npm run lint`, `npm run typecheck` (`tsc --noEmit`) y `npm run build:web` (`expo export --platform web`, 235 módulos) sin errores.
- **Fase 3**:
  - Validación de `docker-compose.yml` (`docker compose config --quiet`), construcción multi-stage de imágenes (`evm-service`, `api-gateway`, `frontend`) y prueba en vivo de los 5 contenedores (`mongodb` + `infra/mongo/init-db.js`, `vault` + `infra/vault/seed-secrets.sh`, `evm-service`, `api-gateway`, `frontend`).
  - Se verificó en vivo que `/api/projects` retorna el proyecto demo sembrado automáticamente con `BAC=40000`, `CPI=0.9474`, `SPI=0.9` y `EAC=42222.22`.

---

## 7. Reflexión honesta

- **Qué funcionó bien**: Dedicar la Fase 0 a validar manualmente las fórmulas EVM en papel (`docs/evm-manual-validation.md`) antes de escribir código permitió detectar a tiempo dos errores comunes: promediar los índices `CPI`/`SPI` de actividades en lugar de consolidar totales, y el caso borde de `EAC = BAC / 0` cuando el avance real es `0%` con costo incurrido. Asimismo, probar el stack real con `docker compose up` detectó que NestJS monorepo compilaba en `dist/apps/<app>/apps/<app>/src/main.js`, evitando un fallo en entrega.
- **Qué haría diferente si repitiera el ejercicio**:
  1. Agregaría pruebas de renderizado de componentes React Native con `@testing-library/react-native` para complementar las pruebas unitarias de lógica pura del frontend (`api.client`, `validators`, `formatters`, `chart-math`).
  2. Configuraría desde el inicio la estructura de `outDir`/`webpack` en `nest-cli.json` para obtener rutas de salida planas en producción.
  3. Integraría lectura dinámica de secretos desde Vault directamente en el arranque de los contenedores en runtime (por ejemplo mediante Vault Agent) además del pipeline CI/CD.
