# Prueba-t-cnica-Desarrollador-FullStack---Trycore-Inbox

Prueba técnica para el cargo de Ingeniero de Desarrollo en Trycore Colombia. Consiste en desarrollar una aplicación fullstack que permita a los líderes de proyecto gestionar actividades y conocer en tiempo real la salud de sus proyectos en cuanto a cronograma y presupuesto, aplicando la metodología de Valor Ganado (EVM) del PMI.

El backend debe ser una API REST con arquitectura de microservicios, desarrollada en NestJS + TypeScript (o C#) con MongoDB, que calcule los indicadores EVM (PV, EV, CV, SV, CPI, SPI, EAC y VAC) por actividad y consolidados por proyecto, incluyendo su interpretación (bajo/sobre presupuesto, adelantado/atrasado).

El frontend es una app en React Native con un dashboard que muestre las actividades, los indicadores calculados, el estado visual de CPI y SPI, y una gráfica comparativa de PV, EV y AC.

Estándares obligatorios: pruebas unitarias (cobertura mínima del 80% en la lógica de negocio) y de integración, código limpio, Gitflow estricto con Pull Requests, documentación OpenAPI/Swagger, contenedores Docker, pipeline CI/CD (Azure DevOps o Jenkins con Vault) y gestión de tareas en Jira.

Entregables: repositorio en GitHub/GitLab, documento AI_PROCESS.md con todos los prompts usados y reflexiones honestas, y un video de máximo 10 minutos explicando EVM con palabras propias.

La evaluación prioriza la comprensión real sobre el código: buscan un ingeniero que use la IA para pensar mejor, no para evitar pensar.

📋 Plan de Trabajo — Prueba Técnica Trycore Colombia
🎯 Objetivo
Construir una aplicación fullstack para gestión de proyectos y cálculo de indicadores Valor Ganado (EVM), demostrando comprensión real, código limpio y uso responsable de la IA.

🗓️ Fase 0 — Preparación (Día 1, mañana)
Confirmar recepción del documento y resolver dudas iniciales.
Configurar repositorio (GitHub/GitLab) con Gitflow: main, develop, feature/*, release/*.
Configurar proyecto Jira con historias de usuario y subtareas.
Inicializar AI_PROCESS.md y registrar todos los prompts desde el inicio (no después).
Estudio de EVM: aprender fórmulas (PV, EV, CV, SV, CPI, SPI, EAC, VAC) y validarlas con casos numéricos manuales antes de codificar.
🏗️ Fase 1 — Backend (Día 1–2)
Crear microservicio de proyectos y actividades (NestJS + TypeScript).
Modelar esquemas en MongoDB (Mongoose).
Implementar servicio de cálculo EVM aislado de los controladores.
Manejar casos borde: AC = 0, PV = 0, sin actividades, avance = 0.
Documentar API con OpenAPI/Swagger (/api-docs).
Pruebas unitarias (≥80% cobertura en lógica de negocio) + test de integración por endpoint.
🎨 Fase 2 — Frontend (Día 2–3)
App React Native: CRUD de actividades.
Dashboard con tabla de indicadores, consolidados del proyecto.
Semáforo visual de CPI/SPI (verde/amarillo/rojo).
Gráfica comparativa PV–EV–AC por actividad.
🚀 Fase 3 — Infraestructura y calidad (Día 3–4)
Dockerizar backend, frontend y base de datos (docker-compose).
Pipeline CI/CD en Azure DevOps o Jenkins, secretos en Vault.
Linter configurado y commit final desde rama release/* hacia main vía PR.
📝 Fase 4 — Entregables finales (Día 4–5)
README.md: instrucciones de instalación, ejecución y script de BD.
Completar AI_PROCESS.md (prompts, decisiones, verificaciones, reflexión).
Grabar video (máx. 10 min): explicar EVM, arquitectura, decisión difícil y demo con 1 proyecto + 3 actividades.
✅ Criterios de éxito
Comprensión demostrada (video + documento pesan más que el código).
Historial de commits limpio e imperativo.
Números EVM verificados contra cálculos manuales.
