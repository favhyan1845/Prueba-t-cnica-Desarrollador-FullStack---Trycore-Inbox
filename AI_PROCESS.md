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
  - Dentro de `evm-service`, el motor matemático `EvmCalculatorService` quedó completamente aislado de Mongoose y de los controladores RPC para poder probarlo como lógica pura determinista.
  - Se centralizaron contratos, DTOs, constantes y mensajes de interpretación en `@app/shared` para evitar duplicación y números/strings mágicos.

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
