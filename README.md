# REhost — Active Phase-Balancing Controller for LV Solar Distribution Feeders

[![Live Web Platform](https://img.shields.io/badge/Live%20Platform-r--ehost.vercel.app-00C7B7?logo=vercel)](https://r-ehost.vercel.app)
[![Hardware](https://img.shields.io/badge/Hardware-ESP32%20DevKit%20V1%20%7C%204--Ch%20Relay-00979D.svg)](#4-circuit-diagram--hardware-design)
[![Standard](https://img.shields.io/badge/Algorithm-IEEE%20112%20VU%25%20Control-blue.svg)](#3-technical-approach--methodology)
[![Frontend](https://img.shields.io/badge/Dashboard-React%2019%20%2B%20TypeScript%20%2B%20Web%20Serial-61DAFB.svg)](#5-web-platform--digital-twin)

**REhost** is a **Distributed Edge Intelligence & Active Phase-Balancing Controller** designed to improve **Renewable Energy Hosting Capacity** and power quality on low-voltage (LV) distribution feeders experiencing uneven single-phase rooftop solar injection.

> **Live Web Platform & Digital Twin:** **[https://r-ehost.vercel.app](https://r-ehost.vercel.app)**  
> **Project Presentation PDF:** [docs/SIH25064_REhost_Presentation.pdf](docs/SIH25064_REhost_Presentation.pdf)

---

## Table of Contents

1. [Hardware Prototype Photo](#1-hardware-prototype-photo)
2. [Problem Statement & Proposed Solution](#2-problem-statement--proposed-solution)
3. [Technical Approach & Methodology](#3-technical-approach--methodology)
4. [Circuit Diagram & Hardware Design](#4-circuit-diagram--hardware-design)
5. [Web Platform & Digital Twin](#5-web-platform--digital-twin)
6. [Impact, Feasibility & Field Scaling](#6-impact-feasibility--field-scaling)
7. [Repository Structure & Getting Started](#7-repository-structure--getting-started)
8. [References](#8-references)

---

## 1. Hardware Prototype Photo

Benchtop LV feeder phase-balancing prototype connected via USB Web Serial to the live **REhost** dashboard:

<p align="center">
  <img src="docs/images/prototype_hardware.jpg" alt="REhost Hardware Prototype with Live Web Dashboard" width="520" />
</p>

---

## 2. Problem Statement & Proposed Solution

### The Problem
Uneven single-phase rooftop solar generation on 3-phase LV distribution feeders causes severe **phase voltage unbalance** ($\text{VU}\% > 2\%$), high neutral currents, distribution transformer overheating, and rejection of new rooftop solar connections by utilities (such as KSEBL). Existing utility options are either:
- **Centralized DSTATCOM / SVC systems:** Prohibitively expensive (**₹5–15 lakh per feeder**) for mass LV deployment.
- **Manual phase swapping:** Slow, requires service shutdowns, and cannot adapt to dynamic solar generation swings.

### Our Solution
REhost moves intelligence to the **distribution pole / service drop** (where all three phases and neutral already exist) without modifying consumer single-phase wiring:
1. Continuously senses all three phase voltages ($V_A, V_B, V_C$) and computes the **IEEE 112 Voltage Unbalance Factor ($\text{VU}\%$)** locally on an **ESP32 microcontroller**.
2. Whenever **$\text{VU}\% > 2\%$** (with hysteresis), evaluates the optimal phase assignment across the switching matrix.
3. Automatically reassigns consumer service connections (solar + load) to a healthier phase using **break-before-make** relay/contactor switching.
4. Verifies the post-switching $\text{VU}\%$, updates the local **SSD1306 OLED**, and streams real-time JSON telemetry to the **[REhost Web Platform](https://r-ehost.vercel.app)** over Web Serial or Wi-Fi SoftAP.

### System Architecture

```mermaid
flowchart LR
    A["LV Feeder / Pole<br/>(Phase A, B, C)"] --> B["Voltage & Current Sensing<br/>Demo: 33k/10k Dividers<br/>Field: ZMPT101B + SCT-013"]
    B --> C["ESP32 Controller<br/>IEEE 112 VU% Algorithm<br/>+ Optimal Phase Decision"]
    C --> D["Switching Matrix<br/>Demo: 4-Ch 5V Relays<br/>Field: Vacuum Contactors / VCB"]
    D --> E["Single-Phase Loads<br/>& Rooftop Solar Drops"]
    C <--> F["Local SSD1306 OLED<br/>+ Status LEDs"]
    C <--> G["REhost Web Platform<br/>r-ehost.vercel.app (Web Serial / Wi-Fi)"]
```

---

## 3. Technical Approach & Methodology

### IEEE 112 Voltage Unbalance Calculation

$$\text{VU}(\%) = \frac{\max\left(|V_A - V_{\text{avg}}|,\; |V_B - V_{\text{avg}}|,\; |V_C - V_{\text{avg}}|\right)}{V_{\text{avg}}} \times 100, \qquad V_{\text{avg}} = \frac{V_A + V_B + V_C}{3}$$

### Closed-Loop Balancing Workflow (`Sense → Decide → Actuate → Verify`)

```mermaid
flowchart TD
    S([START]) --> M1["1. Sense 3-phase voltages (VA, VB, VC)"]
    M1 --> M2["2. Compute IEEE 112 VU%"]
    M2 --> D1{"3. Is VU% > 2.0%?"}
    D1 -- "No (Balanced)" --> V1["Maintain current phase mapping"]
    D1 -- "Yes (Unbalanced)" --> M3["4. Evaluate 2^3 = 8 relay switching states"]
    M3 --> M4["5. Select configuration minimizing VU%"]
    M4 --> M5["6. Actuate SPDT relays / field contactors"]
    M5 --> M6["7. Re-measure VA, VB, VC & verify new VU%"]
    M6 --> V2["Update SSD1306 OLED & stream JSON to REhost UI"]
    V1 --> M1
    V2 --> M1
```

---

## 4. Circuit Diagram & Hardware Design

![REhost Hardware Circuit Schematic](docs/images/circuit_diagram.png)

### Pin-to-Pin Hardware Matrix (`SIH25064_Phase_Balancing_Firmware.ino`)

| Subsystem | Pin / Component | ESP32 GPIO | Function |
| :--- | :--- | :--- | :--- |
| **Phase A Sensing** | 9V + $100\text{ }\Omega$ 1W + $33\text{ k}\Omega / 10\text{ k}\Omega$ divider | `GPIO 34` (`ADC1_CH6`) | Measures Phase A voltage ($4.3\times$ divider ratio) |
| **Phase B Sensing** | 9V + $100\text{ }\Omega$ 1W + $33\text{ k}\Omega / 10\text{ k}\Omega$ divider | `GPIO 35` (`ADC1_CH7`) | Measures Phase B voltage ($4.3\times$ divider ratio) |
| **Phase C Sensing** | 9V + $100\text{ }\Omega$ 1W + $33\text{ k}\Omega / 10\text{ k}\Omega$ divider | `GPIO 32` (`ADC1_CH4`) | Measures Phase C voltage ($4.3\times$ divider ratio) |
| **Relay 1 (Load 1)** | 4-Ch 5V Relay `IN1` (Active-LOW) | `GPIO 25` | Switches Load 1 between `NC: Phase A` and `NO: Phase B` |
| **Relay 2 (Load 2)** | 4-Ch 5V Relay `IN2` (Active-LOW) | `GPIO 26` | Switches Load 2 between `NC: Phase A` and `NO: Phase C` |
| **Relay 3 (Load 3)** | 4-Ch 5V Relay `IN3` (Active-LOW) | `GPIO 27` | Switches Load 3 between `NC: Phase A` and `NO: Phase B` |
| **Manual Controls** | Push Buttons (`INPUT_PULLUP`) | `GPIO 18`, `GPIO 19` | Trigger `UNBALANCE` (all loads to Phase A) & `AUTO BALANCE` |
| **Local Display** | SSD1306 128×64 OLED (`0x3C`) | `GPIO 21` (SDA), `GPIO 22` (SCL) | Displays $V_A, V_B, V_C$, relay states, and $\text{VU}\%$ |
| **Status Indicator** | Onboard / External LED + $220\text{ }\Omega$ | `GPIO 2` | `HIGH` when feeder is balanced ($\text{VU}\% < 2.0\%$) |

### Prototype Hardware BOM (~₹4,600)
- **Controller:** ESP32 DevKit V1
- **3-Phase Emulation & Sensing:** 3× 9V batteries, 3× $100\text{ }\Omega$ 1W line impedance resistors, 3× voltage dividers ($33\text{ k}\Omega + 10\text{ k}\Omega$)
- **Switching & Loads:** 4-Channel 5V Active-LOW SPDT mechanical relay module, 3× dummy LED loads with $220\text{ }\Omega$ resistors, 2× push buttons
- **Telemetry:** 0.96" I2C SSD1306 OLED (`0x3C`) + USB-UART (`115200` baud) + Wi-Fi SoftAP (`PhaseBalancer_ESP32` / `12345678`)

---

## 5. Web Platform & Digital Twin

The live web dashboard at **[https://r-ehost.vercel.app](https://r-ehost.vercel.app)** (`src/`) connects directly to the ESP32 prototype via the browser **Web Serial API** (`src/hooks/useWebSerial.ts`):

- **Live Hardware Telemetry Bridge:** Streams JSON packets every `500 ms` at `115200 baud`:
  ```json
  {"va":8.92,"vb":8.88,"vc":8.95,"r1":1,"r2":3,"r3":2,"vu":0.4,"vu_before":14.2,"vu_after":0.4,"balancing":0}
  ```
- **Remote Hardware Actuation:** Send `UNBALANCE` or `BALANCE` commands directly from the browser UI (`ControlPanel.tsx`) to switch physical relays in real time.
- **Digital Twin & Analytics:** Interactive 3-phase feeder Digital Twin (`DigitalTwinSection.tsx`), Relay Matrix (`RelayMatrix.tsx`), live $\text{VU}\%$ trend graph (`VuHistoryGraph.tsx`), AI optimization panel (`AiRecommendationPanel.tsx`), Simulation Lab (`SimulationLab.tsx`), and Device Health monitor (`DeviceHealthSection.tsx`).
- **Standalone ESP32 SoftAP Fallback:** Without internet or USB, the ESP32 also hosts an onboard web UI over Wi-Fi AP (`PhaseBalancer_ESP32`, password `12345678`) on port `80`.

---

## 6. Impact, Feasibility & Field Scaling

- **Social Impact:** Unlocks rooftop solar approvals for residential consumers on feeders previously blocked due to phase unbalance, while protecting household appliances from over/under-voltage stress.
- **Economic Benefit:** Eliminates the need for **₹5–15 lakh** centralized DSTATCOM/SVC installations per feeder, reduces distribution transformer thermal aging, and avoids feeder reconductoring.
- **Environmental Impact:** Increases renewable energy hosting capacity on existing LV infrastructure and lowers technical $I^2R$ neutral losses.
- **Field Deployment Upgrade:** The prototype directly maps to field-grade hardware—replacing `33k/10k` dividers with **ZMPT101B + SCT-013** AC sensors and 5V relays with **utility-approved vacuum contactors / VCBs** using break-before-make logic while keeping the identical IEEE 112 control firmware.

---

## 7. Repository Structure & Getting Started

```text
REhost/
├── README.md
├── SIH25064_Phase_Balancing_Firmware.ino    # Complete ESP32 firmware (ADC, IEEE 112, Relays, OLED, Wi-Fi AP, Web Serial)
├── docs/
│   ├── SIH25064_REhost_Presentation.pdf     # Project presentation PDF
│   └── images/
│       ├── circuit_diagram.png              # Electrical schematic
│       └── prototype_hardware.jpg           # Benchtop hardware prototype photo
├── public/
├── src/                                     # React 19 + TypeScript + Vite Web Dashboard (deployed at r-ehost.vercel.app)
├── package.json
└── vite.config.ts
```

### Run the Web Dashboard Locally
```bash
npm install
# Optional: set GEMINI_API_KEY in .env.local for AI recommendations
npm run dev
```
Open `http://localhost:3000` in Chrome or Edge (for Web Serial support) or visit **[https://r-ehost.vercel.app](https://r-ehost.vercel.app)**.

### Flash the ESP32 Firmware
1. Open [`SIH25064_Phase_Balancing_Firmware.ino`](SIH25064_Phase_Balancing_Firmware.ino) in Arduino IDE.
2. Install `Adafruit GFX Library` and `Adafruit SSD1306`.
3. Select **ESP32 Dev Module** and upload to your ESP32 DevKit V1.

---

## 8. References

1. **IEEE Std 112-2004** — *Standard Test Procedure for Polyphase Induction Motors and Generators (Voltage Unbalance Factor definition)*: https://standards.ieee.org/standard/112-2004.html
2. **Smart Phase-Swapping Switches (SPSS)** — *Automated consumer-level phase switching*: https://journals.sagepub.com/doi/10.1177/0020294020920899
3. **US Phase-EQ / Switched-Source Devices**: https://www.switchedsource.com/phase-eq
4. **Smart India Hackathon (SIH25064)** — *Improving Renewable Energy Hosting Capacity in Distribution Feeders*: https://www.sih.gov.in
