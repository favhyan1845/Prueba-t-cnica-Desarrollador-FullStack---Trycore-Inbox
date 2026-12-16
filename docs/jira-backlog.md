# Planificación Jira — Prueba Técnica Trycore EVM

Estructura de Epic, Historias de Usuario (HU) y Subtareas para configurar el tablero en Jira (Scrum o Kanban) desde la Fase 0 hasta la Fase 4.

---

## Epic Principal
- **EPIC-01**: Plataforma Fullstack de Gestión de Proyectos y Análisis de Valor Ganado (EVM)

---

## Historias de Usuario y Subtareas

### HU-01 — Preparación del entorno, Gitflow y comprensión de EVM (Fase 0)
- **Como** desarrollador fullstack
- **Quiero** configurar la estructura Gitflow, el tablero Jira, `AI_PROCESS.md` y validar manualmente las fórmulas EVM
- **Para** asegurar trazabilidad, comprensión matemática y estándares de entrega desde el día 1.
- **Criterios de aceptación**:
  - Ramas `main`, `develop` y `feature/*` configuradas siguiendo Gitflow.
  - `.gitignore` y `AI_PROCESS.md` inicializados en el repositorio.
  - Casos numéricos EVM validados manualmente incluyendo casos borde (`AC = 0`, `PV = 0`, avance `0%`, sin actividades).
- **Subtareas**:
  - `SUB-01.1`: Confirmar recepción del documento y resolver dudas iniciales.
  - `SUB-01.2`: Configurar repositorio con Gitflow y `.gitignore`.
  - `SUB-01.3`: Configurar proyecto Jira con Epic, HUs y subtareas.
  - `SUB-01.4`: Inicializar `AI_PROCESS.md` y documentar prompts de Fase 0.
  - `SUB-01.5`: Estudiar y validar manualmente fórmulas EVM (`docs/evm-manual-validation.md`).

---

### HU-02 — Servicio de dominio EVM con cobertura de casos borde (Fase 1)
- **Como** líder de proyecto
- **Quiero** que el sistema calcule automáticamente PV, EV, CV, SV, CPI, SPI, EAC, VAC y su interpretación por actividad y por proyecto
- **Para** diagnosticar en tiempo real desviaciones de costo y cronograma.
- **Criterios de aceptación**:
  - Servicio EVM desacoplado de controladores y repositorios.
  - Manejo seguro de divisiones por cero (`AC = 0`, `PV = 0`, `CPI = 0`) y proyecto sin actividades.
  - Cobertura de pruebas unitarias `>= 80%` en la lógica de negocio.
- **Subtareas**:
  - `SUB-02.1`: Implementar motor de cálculo EVM por actividad y consolidado.
  - `SUB-02.2`: Implementar reglas de interpretación de CPI y SPI.
  - `SUB-02.3`: Escribir pruebas unitarias cubriendo todos los escenarios validados manualmente.

---

### HU-03 — API REST con arquitectura de microservicios y MongoDB (Fase 1)
- **Como** líder de proyecto
- **Quiero** crear, consultar, actualizar y eliminar proyectos y actividades vía API REST
- **Para** persistir el avance de mis proyectos en MongoDB.
- **Criterios de aceptación**:
  - Arquitectura orientada a microservicios (API Gateway + Microservicio de Proyectos/EVM en NestJS + TypeScript).
  - Persistencia en MongoDB con esquemas Mongoose validados mediante DTOs (`class-validator`).
  - Al menos una prueba de integración por cada endpoint validando contrato HTTP y payload.
- **Subtareas**:
  - `SUB-03.1`: Configurar workspace NestJS (API Gateway + EVM/Projects Microservice).
  - `SUB-03.2`: Modelar esquemas Mongoose para Project y Activity.
  - `SUB-03.3`: Implementar endpoints CRUD de proyectos y actividades.
  - `SUB-03.4`: Implementar pruebas de integración por endpoint.

---

### HU-04 — Documentación OpenAPI / Swagger y calidad de código (Fase 1)
- **Como** consumidor del API
- **Quiero** consultar la especificación OpenAPI en `/api-docs`
- **Para** conocer contratos de request, response y códigos de error.
- **Criterios de aceptación**:
  - Swagger accesible en `/api-docs` con descripciones, DTOs y códigos HTTP (`200`, `201`, `400`, `404`, `500`).
  - ESLint + Prettier configurados sin errores ni code smells.
- **Subtareas**:
  - `SUB-04.1`: Configurar `@nestjs/swagger` y decoradores en DTOs y controladores.
  - `SUB-04.2`: Configurar ESLint/Prettier y script de linting.


---

### HU-05 — App React Native: Gestión de proyectos y actividades (Fase 2)
- **Como** líder de proyecto
- **Quiero** crear, editar y eliminar proyectos y actividades desde una app React Native
- **Para** mantener actualizado el avance real y los costos desde cualquier dispositivo.
- **Criterios de aceptación**:
  - Formularios con validación para nombre, BAC, % planificado, % completado y AC.
  - Actualización inmediata de indicadores tras guardar o editar.
- **Subtareas**:
  - `SUB-05.1`: Inicializar app React Native y capa de consumo HTTP hacia el API.
  - `SUB-05.2`: Implementar pantallas de listado de proyectos y CRUD de actividades.

---

### HU-06 — Dashboard EVM: Tabla, semáforo CPI/SPI y gráfica comparativa (Fase 2)
- **Como** líder de proyecto
- **Quiero** visualizar consolidados del proyecto, tabla por actividad, semáforo de CPI/SPI y gráfica PV vs EV vs AC
- **Para** entender de un vistazo si el proyecto va bien o mal.
- **Criterios de aceptación**:
  - Tarjetas consolidadas del proyecto con interpretación textual de CPI y SPI.
  - Semáforo visual verde/amarillo/rojo para CPI y SPI.
  - Gráfica comparativa de barras agrupadas PV, EV y AC por actividad.
- **Subtareas**:
  - `SUB-06.1`: Construir tarjetas consolidadas y semáforo CPI/SPI.
  - `SUB-06.2`: Construir tabla de actividades con sus indicadores calculados.
  - `SUB-06.3`: Integrar gráfica comparativa PV–EV–AC por actividad.

---

### HU-07 — Contenerización Docker, Vault y Pipeline CI/CD (Fase 3)
- **Como** ingeniero DevOps / desarrollador
- **Quiero** ejecutar toda la solución con Docker Compose y contar con un pipeline CI/CD integrado con Vault
- **Para** asegurar reproducibilidad, pruebas automatizadas y gestión segura de secretos.
- **Criterios de aceptación**:
  - `docker-compose.yml` levantando MongoDB, microservicio, API Gateway, frontend y Vault (o script seed).
  - Pipeline CI/CD (Azure DevOps o Jenkins) ejecutando lint, tests, build y consumo seguro de secretos desde Vault.
  - Rama `release/*` integrada a `main` mediante Pull Request.
- **Subtareas**:
  - `SUB-07.1`: Crear Dockerfiles y `docker-compose.yml` + script de inicialización de BD.
  - `SUB-07.2`: Configurar pipeline CI/CD (`azure-pipelines.yml` o `Jenkinsfile`) con Vault.
  - `SUB-07.3`: Crear rama `release/v1.0.0` y preparar PR hacia `main`.

---

### HU-08 — Entregables finales y video demostrativo (Fase 4)
- **Como** candidato
- **Quiero** completar `README.md`, `AI_PROCESS.md` y grabar el video de máximo 10 minutos
- **Para** demostrar comprensión real de EVM, decisiones técnicas y funcionamiento completo.
- **Criterios de aceptación**:
  - `README.md` con guía de ejecución local, Docker y script de inicialización de BD.
  - `AI_PROCESS.md` completo y honesto.
  - Video `<= 10 min` explicando EVM sin leer, arquitectura, decisión difícil y demo con 1 proyecto + 3 actividades.
- **Subtareas**:
  - `SUB-08.1`: Actualizar `README.md` final con instrucciones completas.
  - `SUB-08.2`: Completar secciones pendientes de `AI_PROCESS.md`.
  - `SUB-08.3`: Grabar y validar video demostrativo (`<= 10 min`).

