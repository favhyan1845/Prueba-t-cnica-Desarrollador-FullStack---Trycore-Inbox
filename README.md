# Trycore EVM — Gestión de Proyectos y Valor Ganado (PMI)

Aplicación fullstack diseñada para la prueba técnica de **Ingeniero de Desarrollo en Trycore Colombia**. Permite a los líderes de proyecto gestionar proyectos y actividades y diagnosticar en tiempo real su salud en **cronograma** y **presupuesto** aplicando la metodología **Earned Value Management (EVM)** del PMI.

---

## Tabla de contenido

1. [Arquitectura de la solución](#arquitectura-de-la-solución)
2. [Metodología EVM e indicadores](#metodología-evm-e-indicadores)
3. [Requisitos previos](#requisitos-previos)
4. [Opción 1: Ejecución con Docker Compose (recomendada)](#opción-1-ejecución-con-docker-compose-recomendada)
5. [Opción 2: Ejecución local (sin Docker)](#opción-2-ejecución-local-sin-docker)
6. [Script de inicialización de base de datos](#script-de-inicialización-de-base-de-datos)
7. [Pruebas y calidad de código](#pruebas-y-calidad-de-código)
8. [CI/CD, Vault y documentación adicional](#cicd-vault-y-documentación-adicional)

---

## Arquitectura de la solución

El repositorio está organizado con separación de responsabilidades y comunicación entre microservicios:

- **`backend/apps/api-gateway`** (NestJS + TypeScript):
  - Expone la API REST bajo `/api` (`Health`, `Projects`, `Activities`).
  - Valida DTOs con `class-validator`, mapea errores RPC a HTTP (`400`, `404`, `500`) y publica la especificación **OpenAPI / Swagger** en `/api-docs` y `/swagger-ui`.
  - Se comunica por **TCP (`@nestjs/microservices`)** con el microservicio de dominio.
- **`backend/apps/evm-service`** (NestJS + TypeScript + Mongoose):
  - Persiste proyectos y actividades en **MongoDB**.
  - Aísla la lógica matemática en `EvmCalculatorService` (sin acoplamiento a controladores ni base de datos).
- **`backend/libs/shared`**: Contratos TypeScript, DTOs y constantes compartidas (`@app/shared`).
- **`frontend/`** (React Native + TypeScript + Expo + React Native Web):
  - CRUD completo de proyectos y actividades.
  - Dashboard EVM con semáforo visual de **CPI** y **SPI**, tarjetas consolidadas, tabla de indicadores y gráfica comparativa **PV vs EV vs AC** por actividad (`react-native-svg`).
- **`infra/`**: Script de inicialización de MongoDB (`infra/mongo/init-db.js`) y script semilla de HashiCorp Vault (`infra/vault/seed-secrets.sh`).

---

## Metodología EVM e indicadores

Por cada actividad se registran: **Nombre**, **BAC** (presupuesto planificado), **% avance planificado**, **% avance real completado** y **AC** (costo real incurrido).

| Indicador | Fórmula | Interpretación |
|---|---|---|
| **PV** — Planned Value | `% planificado × BAC` | Valor del trabajo que debía completarse a la fecha de corte. |
| **EV** — Earned Value | `% completado × BAC` | Valor presupuestado del trabajo realmente ejecutado. |
| **CV** — Cost Variance | `EV − AC` | `> 0` bajo presupuesto · `< 0` sobre presupuesto. |
| **SV** — Schedule Variance | `EV − PV` | `> 0` adelantado · `< 0` atrasado. |
| **CPI** — Cost Performance Index | `EV / AC` | `> 1` eficiencia de costos · `< 1` sobrecosto (`null` si `AC = 0`). |
| **SPI** — Schedule Performance Index | `EV / PV` | `> 1` adelantado · `< 1` atrasado (`null` si `PV = 0`). |
| **EAC** — Estimate at Completion | `BAC / CPI` | Costo total proyectado al finalizar (`null` si `CPI = 0` o `null`). |
| **VAC** — Variance at Completion | `BAC − EAC` | Ahorro (`> 0`) o déficit (`< 0`) proyectado al cierre. |

> **Consolidación por proyecto y convención `null` vs `0`**:
> - **Sumatorias, nunca promedios**: Los totales `BAC`, `PV`, `EV` y `AC` se suman entre todas las actividades antes de calcular `CPI = ΣEV / ΣAC`, `SPI = ΣEV / ΣPV` y `EAC = ΣBAC / CPI` consolidados.
> - **`null` vs `0` ante datos insuficientes**: Se retorna `null` cuando no hay datos suficientes (`AC = 0`, `PV = 0`, proyecto sin actividades o `EAC/VAC` con `CPI <= 0`) para no confundir ausencia de datos con un índice `0`. El valor `0` se reserva únicamente cuando tiene significado real en EVM (ej. `EV = 0` con `AC > 0` → `CPI = 0`). Esta convención está documentada en OpenAPI (`/api-docs`), cubierta por pruebas unitarias/E2E y reflejada en la UI (`N/A` + semáforo gris). Todos los escenarios están en `docs/evm-manual-validation.md`.

---

## Requisitos previos

- **Con Docker**: Docker Engine y Docker Compose v2+.
- **Sin Docker (desarrollo local)**:
  - Node.js `>= 22` y npm `>= 10`
  - MongoDB `7.x` (y `mongosh` para ejecutar el script de inicialización)
  - Expo Go en móvil (opcional para probar iOS/Android)

---

## Opción 1: Ejecución con Docker Compose (recomendada)

1. *(Opcional)* Si deseas personalizar variables, copia la plantilla `.env.docker.example` a `.env`:
   ```bash
   cp .env.docker.example .env
   ```
2. Construye y levanta los 5 servicios (`mongodb`, `vault`, `evm-service`, `api-gateway`, `frontend`):
   ```bash
   docker compose up -d --build
   ```
3. *(Opcional)* Carga los secretos de ejemplo en HashiCorp Vault:
   ```bash
   VAULT_ADDR=http://127.0.0.1:8200 VAULT_TOKEN=trycore-local-dev-token ./infra/vault/seed-secrets.sh
   ```
4. Accesos disponibles:
   - **Frontend Dashboard (React Native Web)**: `http://localhost:8081`
   - **API REST**: `http://localhost:3000/api` (healthcheck: `http://localhost:3000/api/health`)
   - **Documentación OpenAPI / Swagger**: `http://localhost:3000/api-docs` (o `/swagger-ui`)
   - **HashiCorp Vault UI**: `http://localhost:8200`
   - **MongoDB**: `mongodb://localhost:27017/trycore_evm`
5. Para detener y limpiar volúmenes:
   ```bash
   docker compose down -v
   ```

---

## Opción 2: Ejecución local (sin Docker)

### 1. Inicializar MongoDB
Asegúrate de tener MongoDB corriendo en `localhost:27017` y ejecuta el script de inicialización:
```bash
mongosh mongodb://localhost:27017/trycore_evm infra/mongo/init-db.js
```

### 2. Iniciar el Backend (API Gateway + EVM Microservice)
```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```
Esto inicia en paralelo `evm-service` (TCP `4001`) y `api-gateway` (HTTP `3000`, Swagger en `/api-docs`).

### 3. Iniciar el Frontend (React Native + Expo)
```bash
cd frontend
cp .env.example .env
npm install
npm run web      # Navegador web (Expo Web)
# o npm start    # Expo Go (Android / iOS)
```

---

## Script de inicialización de base de datos

El archivo `infra/mongo/init-db.js` se ejecuta automáticamente al iniciar el contenedor `mongodb` por primera vez (y puede ejecutarse manualmente con `mongosh`):
- Crea las colecciones `projects` y `activities`.
- Crea el índice `{ projectId: 1 }` en `activities`.
- Si `projects` está vacío, inserta de manera idempotente el proyecto demo **`Plataforma Trycore EVM — Demo`** con **3 actividades** validadas manualmente (`BAC = 40,000`, `PV = 30,000`, `EV = 27,000`, `AC = 28,500`, `CPI = 0.9474`, `SPI = 0.9000`, `EAC = 42,222.22`, `VAC = -2,222.22`).

---

## Pruebas y calidad de código

### Backend (`cd backend`)
```bash
npm run lint       # ESLint + Prettier
npm run build      # Compila api-gateway y evm-service
npm run test:cov   # Pruebas unitarias y cobertura sobre lógica de negocio (≥80%)
npm run test:e2e   # Pruebas de integración por endpoint con MongoMemoryServer
```

### Frontend (`cd frontend`)
```bash
npm run lint       # ESLint + Prettier
npm run typecheck  # Verificación estricta de TypeScript
npm run test:cov   # Pruebas unitarias (cliente API, validadores, formateadores, gráfica)
npm run build:web  # Exportación de bundle web estático
```

---

## CI/CD, Vault, variables de entorno y documentación adicional

- **Pipelines CI/CD**:
  - **GitHub Actions**: `.github/workflows/ci.yml` (lint, pruebas unitarias con cobertura, pruebas E2E, compilación backend, typecheck/export Expo Web y validación Docker).
  - **Azure DevOps y Jenkins con HashiCorp Vault**: `azure-pipelines.yml` y `Jenkinsfile`.
- **Variables de entorno (sin secretos reales)**: `.env.example` (raíz), `.env.docker.example`, `backend/.env.example` y `frontend/.env.example`.
- **Registro de proceso con IA**: `AI_PROCESS.md` (incluye evolución a microservicios independientes, justificación `null` vs `0` e integración productiva de Vault).
- **Validación numérica manual EVM**: `docs/evm-manual-validation.md`.
- **Planificación Jira (Epic, HUs y subtareas)**: `docs/jira-backlog.md`.

