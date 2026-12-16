# Validación Manual de Fórmulas EVM — Fase 0

Este documento valida de forma manual y aritmética las fórmulas de **Earned Value Management (EVM)** antes de iniciar la implementación en el backend (Fase 1). Todos los escenarios servirán como casos de prueba de referencia (*ground truth*) para las pruebas unitarias e integración.

---

## 1. Definición de entradas y unidades

Por cada actividad se registran:
- `nombre`: Nombre descriptivo de la actividad.
- `BAC` (*Budget at Completion*): Presupuesto total planificado (`>= 0`).
- `plannedProgress`: Porcentaje de avance planificado a la fecha de corte (`0` a `100%`, representado como `0.0` a `1.0` en fórmula).
- `actualProgress`: Porcentaje de avance real completado (`0` a `100%`, representado como `0.0` a `1.0` en fórmula).
- `AC` (*Actual Cost*): Costo real incurrido hasta la fecha (`>= 0`).

---

## 2. Fórmulas y criterios de interpretación

### Por actividad
- `PV = (plannedProgress / 100) * BAC`
- `EV = (actualProgress / 100) * BAC`
- `CV = EV - AC`
- `SV = EV - PV`
- `CPI = AC > 0 ? EV / AC : null`
- `SPI = PV > 0 ? EV / PV : null`
- `EAC = (CPI !== null && CPI > 0) ? BAC / CPI : null`
- `VAC = EAC !== null ? BAC - EAC : null`

### Consolidado por proyecto (suma ponderada real)
Para un proyecto con actividades $i = 1 \dots n$:
- `BAC_proj = Σ BAC_i`
- `PV_proj = Σ PV_i`
- `EV_proj = Σ EV_i`
- `AC_proj = Σ AC_i`
- Luego `CV_proj`, `SV_proj`, `CPI_proj`, `SPI_proj`, `EAC_proj`, `VAC_proj` se calculan **sobre los totales consolidados**, nunca promediando los `CPI` o `SPI` individuales.

### Reglas de interpretación (CPI y SPI)
- **CPI**:
  - `CPI === null`: `"Sin costo real registrado (AC = 0)"`
  - `CPI > 1`: `"Bajo presupuesto"` (eficiente en costos)
  - `CPI === 1`: `"En presupuesto"`
  - `CPI < 1`: `"Sobre presupuesto"` (se gasta más de lo que se avanza)
- **SPI**:
  - `SPI === null`: `"Sin avance planificado (PV = 0)"`
  - `SPI > 1`: `"Adelantado"`
  - `SPI === 1`: `"En cronograma"`
  - `SPI < 1`: `"Atrasado"`

*(Nota para semáforo visual en Fase 2: Verde `>= 1.0`, Amarillo `[0.90, 1.0)`, Rojo `< 0.90`, Gris si es `null`.)*

---

## 3. Casos numéricos verificados manualmente

### Escenario 1 — Actividad saludable (bajo presupuesto y adelantada)
- **Entradas**: `BAC = 10,000`, `plannedProgress = 50%`, `actualProgress = 60%`, `AC = 4,800`
- **Cálculos manuales**:
  - `PV = 0.50 × 10,000 = 5,000.00`
  - `EV = 0.60 × 10,000 = 6,000.00`
  - `CV = 6,000 − 4,800 = +1,200.00`
  - `SV = 6,000 − 5,000 = +1,000.00`
  - `CPI = 6,000 / 4,800 = 1.2500` → **Bajo presupuesto**
  - `SPI = 6,000 / 5,000 = 1.2000` → **Adelantado**
  - `EAC = 10,000 / 1.25 = 8,000.00`
  - `VAC = 10,000 − 8,000 = +2,000.00` (ahorro proyectado)

---

### Escenario 2 — Actividad en alerta crítica (sobre presupuesto y atrasada)
*(Basado en el ejemplo del enunciado: 60% gastado/planificado con solo 40% completado)*
- **Entradas**: `BAC = 20,000`, `plannedProgress = 60%`, `actualProgress = 40%`, `AC = 12,000`
- **Cálculos manuales**:
  - `PV = 0.60 × 20,000 = 12,000.00`
  - `EV = 0.40 × 20,000 = 8,000.00`
  - `CV = 8,000 − 12,000 = −4,000.00`
  - `SV = 8,000 − 12,000 = −4,000.00`
  - `CPI = 8,000 / 12,000 = 0.6667` → **Sobre presupuesto**
  - `SPI = 8,000 / 12,000 = 0.6667` → **Atrasado**
  - `EAC = 20,000 / (8,000 / 12,000) = 30,000.00`
  - `VAC = 20,000 − 30,000 = −10,000.00` (déficit proyectado)

---

### Escenario 3 — Proyecto consolidado con 3 actividades (caso base de demo)

| Actividad | BAC | % Plan | % Real | AC | PV | EV | CV | SV | CPI | SPI | EAC | VAC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **A. Arquitectura y BD** | 10,000 | 100% | 100% | 9,000 | 10,000 | 10,000 | +1,000 | 0 | 1.1111 | 1.0000 | 9,000.00 | +1,000.00 |
| **B. API REST NestJS** | 20,000 | 80% | 60% | 15,000 | 16,000 | 12,000 | -3,000 | -4,000 | 0.8000 | 0.7500 | 25,000.00 | -5,000.00 |
| **C. App React Native** | 10,000 | 40% | 50% | 4,500 | 4,000 | 5,000 | +500 | +1,000 | 1.1111 | 1.2500 | 9,000.00 | +1,000.00 |
| **CONSOLIDADO PROYECTO** | **40,000** | — | — | **28,500** | **30,000** | **27,000** | **-1,500** | **-3,000** | **0.9474** | **0.9000** | **42,222.22** | **-2,222.22** |

**Validación crítica de consolidación**:
- `CPI_proj = 27,000 / 28,500 = 0.9474` → **Sobre presupuesto**.
- `SPI_proj = 27,000 / 30,000 = 0.9000` → **Atrasado**.
- Si por error se promediaran los CPI individuales `(1.1111 + 0.8000 + 1.1111) / 3 = 1.0074`, el sistema reportaría erróneamente que el proyecto está "bajo presupuesto", ocultando el sobrecosto real de `$1,500`.

---

### Escenario 4 — Casos borde obligatorios

| Caso borde | Entradas ejemplo | Resultado esperado | Comportamiento de seguridad |
|---|---|---|---|
| **4A. AC = 0** | `BAC=5000, plan=20%, real=10%, AC=0` | `PV=1000, EV=500, CV=+500, SV=-500, CPI=null, SPI=0.5, EAC=null, VAC=null` | Evita división por cero (`EV / AC`). |
| **4B. PV = 0** | `BAC=5000, plan=0%, real=10%, AC=400` | `PV=0, EV=500, CV=+100, SV=+500, CPI=1.25, SPI=null, EAC=4000, VAC=+1000` | Evita división por cero (`EV / PV`). |
| **4C. Avance real = 0% con AC > 0** | `BAC=5000, plan=20%, real=0%, AC=1000` | `PV=1000, EV=0, CV=-1000, SV=-1000, CPI=0, SPI=0, EAC=null, VAC=null` | Aunque `CPI = 0` es válido, `BAC / 0` daría `Infinity`; `EAC` y `VAC` deben ser `null`. |
| **4D. Sin actividades** | `activities = []` | `BAC=0, PV=0, EV=0, AC=0, CV=0, SV=0, CPI=null, SPI=null, EAC=null, VAC=null` | Estado explícito `"Proyecto sin actividades"`. |
