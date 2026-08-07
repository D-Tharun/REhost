/*
 * SIH25064 — Phase Balancing for Solar Feeders
 * ESP32 Firmware for 2-Day Demo
 * 
 * Hardware:
 *   - 3x 9V batteries (one per "phase")
 *   - 3x 100Ω 1W resistors (line impedance)
 *   - 3x voltage dividers (33kΩ / 10kΩ) on GPIO 34, 35, 32
 *   - 4-Channel 5V Relay Module on GPIO 25, 26, 27
 *   - 3x LED + 220Ω (dummy loads)
 *   - 2x push buttons on GPIO 18, 19
 *   - OLED SSD1306 on I2C (GPIO 21 SDA, GPIO 22 SCL)
 * 
 * Each relay is SPDT:
 *   Relay 1: NC=Phase A, NO=Phase B  (controls Load 1)
 *   Relay 2: NC=Phase A, NO=Phase C  (controls Load 2)
 *   Relay 3: NC=Phase A, NO=Phase B  (controls Load 3)
 * 
 * Relay module is ACTIVE LOW: LOW=energized (NO contact), HIGH=de-energized (NC contact)
 */

#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// ==================== WIFI CONFIG (AP MODE — no router needed) ====================
const char* AP_SSID = "PhaseBalancer_ESP32";
const char* AP_PASS = "12345678";

// ==================== PIN DEFINITIONS ====================
#define PIN_VA    34   // Phase A voltage (ADC1_CH6)
#define PIN_VB    35   // Phase B voltage (ADC1_CH7)
#define PIN_VC    32   // Phase C voltage (ADC1_CH4)
#define PIN_RELAY1 25  // Load 1: A <-> B
#define PIN_RELAY2 26  // Load 2: A <-> C
#define PIN_RELAY3 27  // Load 3: A <-> B
#define PIN_BTN_UNBALANCE 18
#define PIN_BTN_BALANCE   19
#define PIN_LED     2   // Onboard status LED

// ==================== OLED ====================
#define SCREEN_W 128
#define SCREEN_H 64
#define OLED_ADDR 0x3C
Adafruit_SSD1306 display(SCREEN_W, SCREEN_H, &Wire, -1);

// ==================== CALIBRATION ====================
// Voltage divider: 33kΩ upper, 10kΩ lower
// Ratio = 10 / (33 + 10) = 0.2326
// ESP32 ADC reads 0-3.3V → raw ADC 0-4095
// Actual voltage at bus = adc_reading * (3.3 / 4095) * (43/10) * CAL_FACTOR
// Adjust CAL_FACTOR after measuring with multimeter
const float ADC_REF = 3.3;
const int ADC_MAX = 4095;
const float DIVIDER_RATIO = 4.3;  // (33+10)/10
float CAL_A = 1.0;
float CAL_B = 1.0;
float CAL_C = 1.0;

// ==================== STATE ====================
WebServer server(80);

float va = 0, vb = 0, vc = 0;
float vu_before = 0, vu_after = 0;
int relay1_state = 0;  // 0=Phase A (NC), 1=Phase B (NO)
int relay2_state = 0;  // 0=Phase A (NC), 1=Phase C (NO)
int relay3_state = 0;  // 0=Phase A (NC), 1=Phase B (NO)

bool auto_mode = false;
bool balancing_active = false;
unsigned long last_display_update = 0;
unsigned long last_sensor_read = 0;

String last_action = "System initialized";
unsigned long last_action_time = 0;

// ==================== VOLTAGE READING ====================
float readVoltage(int pin, float cal_factor) {
  long sum = 0;
  for (int i = 0; i < 200; i++) {
    sum += analogRead(pin);
    delayMicroseconds(500);
  }
  float avg = sum / 200.0;
  float voltage = (avg * ADC_REF / ADC_MAX) * DIVIDER_RATIO * cal_factor;
  return voltage;
}

// ==================== VU% CALCULATION (IEEE 112) ====================
float computeVU(float va, float vb, float vc) {
  float v_avg = (va + vb + vc) / 3.0;
  float dev_a = abs(va - v_avg);
  float dev_b = abs(vb - v_avg);
  float dev_c = abs(vc - v_avg);
  float max_dev = max(dev_a, max(dev_b, dev_c));
  if (v_avg == 0) return 0;
  return (max_dev / v_avg) * 100.0;
}

// ==================== RELAY CONTROL ====================
// Active LOW relay module: LOW = energized (NO contact), HIGH = de-energized (NC contact)
void setRelays(int r1, int r2, int r3) {
  digitalWrite(PIN_RELAY1, r1 ? LOW : HIGH);
  digitalWrite(PIN_RELAY2, r2 ? LOW : HIGH);
  digitalWrite(PIN_RELAY3, r3 ? LOW : HIGH);
  relay1_state = r1;
  relay2_state = r2;
  relay3_state = r3;
  delay(300);  // Wait for relay to settle
}

void allLoadsToPhaseA() {
  setRelays(0, 0, 0);  // All NC → Phase A
  last_action = "All loads → Phase A (UNBALANCED)";
  last_action_time = millis();
}

// ==================== AUTO BALANCE ALGORITHM ====================
// Brute-force: try all 8 relay combinations, pick the one with lowest VU%
void autoBalance() {
  balancing_active = true;
  last_action = "Auto-balancing started...";
  last_action_time = millis();
  
  float best_vu = 999.0;
  int best_r1 = 0, best_r2 = 0, best_r3 = 0;
  int best_config = -1;
  
  // Try all 8 combinations: (r1,r2,r3) ∈ {0,1}³
  for (int config = 0; config < 8; config++) {
    int r1 = (config >> 0) & 1;
    int r2 = (config >> 1) & 1;
    int r3 = (config >> 2) & 1;
    
    setRelays(r1, r2, r3);
    
    // Read voltages after relay settles
    float v_a = readVoltage(PIN_VA, CAL_A);
    float v_b = readVoltage(PIN_VB, CAL_B);
    float v_c = readVoltage(PIN_VC, CAL_C);
    float vu = computeVU(v_a, v_b, v_c);
    
    char msg[80];
    snprintf(msg, sizeof(msg), "Config %d: R1=%d R2=%d R3=%d → VA=%.1f VB=%.1f VC=%.1f VU=%.1f%%",
             config, r1, r2, r3, v_a, v_b, v_c, vu);
    Serial.println(msg);
    
    if (vu < best_vu) {
      best_vu = vu;
      best_r1 = r1;
      best_r2 = r2;
      best_r3 = r3;
      best_config = config;
    }
  }
  
  // Apply best configuration
  setRelays(best_r1, best_r2, best_r3);
  
  char msg[80];
  snprintf(msg, sizeof(msg), "Balanced! Config %d → VU %.1f%% → %.1f%%", 
           best_config, vu_before, best_vu);
  Serial.println(msg);
  last_action = String(msg);
  last_action_time = millis();
  
  vu_after = best_vu;
  balancing_active = false;
}

// ==================== OLED DISPLAY ====================
void updateOLED() {
  display.clearDisplay();
  
  // Title
  display.setTextSize(1);
  display.setTextColor(WHITE);
  display.setCursor(0, 0);
  display.println("PHASE BALANCER");
  display.drawLine(0, 9, 128, 9, WHITE);
  
  // Voltages
  display.setCursor(0, 12);
  display.printf("A: %.2fV", va);
  display.setCursor(70, 12);
  display.printf("R1:%d", relay1_state);
  
  display.setCursor(0, 22);
  display.printf("B: %.2fV", vb);
  display.setCursor(70, 22);
  display.printf("R2:%d", relay2_state);
  
  display.setCursor(0, 32);
  display.printf("C: %.2fV", vc);
  display.setCursor(70, 32);
  display.printf("R3:%d", relay3_state);
  
  // VU%
  float current_vu = computeVU(va, vb, vc);
  display.setCursor(0, 44);
  display.setTextSize(1);
  display.printf("VU: %.1f%%", current_vu);
  
  // Status indicator
  if (current_vu < 2.0) {
    display.setCursor(75, 44);
    display.print("BALANCED");
  } else {
    display.setCursor(75, 44);
    display.print("UNBAL!");
  }
  
  // Bottom bar
  display.setCursor(0, 54);
  display.setTextSize(1);
  if (balancing_active) {
    display.print(">> BALANCING <<");
  } else {
    display.print(last_action.substring(0, 21));
  }
  
  display.display();
}

// ==================== WEB DASHBOARD ====================
String getDashboardHTML() {
  float current_vu = computeVU(va, vb, vc);
  String phaseA_phase, phaseB_phase, phaseC_phase;
  
  // Determine which phase each load is on
  String load1_phase = (relay1_state == 0) ? "A" : "B";
  String load2_phase = (relay2_state == 0) ? "A" : "C";
  String load3_phase = (relay3_state == 0) ? "A" : "B";
  
  String vu_color = (current_vu < 2.0) ? "#00ff00" : "#ff3333";
  String status_text = (current_vu < 2.0) ? "BALANCED" : "UNBALANCED";
  String status_color = (current_vu < 2.0) ? "#00ff00" : "#ff3333";
  
  // Calculate bar widths (normalize to 0-12V range)
  int bar_a = constrain(map(va * 10, 0, 120, 0, 100), 0, 100);
  int bar_b = constrain(map(vb * 10, 0, 120, 0, 100), 0, 100);
  int bar_c = constrain(map(vc * 10, 0, 120, 0, 100), 0, 100);
  
  String html = R"=====(
<!DOCTYPE html>
<html>
<head>
  <meta name='viewport' content='width=device-width, initial-scale=1'>
  <title>Phase Balancer - SIH25064</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', sans-serif; background: #0a0e27; color: #fff; padding: 15px; }
    .header { text-align: center; padding: 15px; background: linear-gradient(135deg, #1a1f3a, #2d3561); 
              border-radius: 12px; margin-bottom: 15px; }
    .header h1 { font-size: 22px; color: #00d4ff; }
    .header p { font-size: 12px; color: #8899bb; margin-top: 5px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
    .card { background: #151a35; border-radius: 12px; padding: 15px; border: 1px solid #2a3050; }
    .card h2 { font-size: 14px; color: #8899bb; text-transform: uppercase; margin-bottom: 10px; letter-spacing: 1px; }
    .phase-row { display: flex; align-items: center; margin-bottom: 10px; }
    .phase-label { width: 30px; font-weight: bold; font-size: 18px; }
    .phase-label.a { color: #ff6b6b; }
    .phase-label.b { color: #4ecdc4; }
    .phase-label.c { color: #ffe66d; }
    .bar-container { flex: 1; height: 24px; background: #0a0e27; border-radius: 6px; overflow: hidden; margin: 0 8px; }
    .bar { height: 100%; border-radius: 6px; transition: width 0.5s; }
    .bar.a { background: linear-gradient(90deg, #ff6b6b, #ff8e8e); }
    .bar.b { background: linear-gradient(90deg, #4ecdc4, #6ee7d7); }
    .bar.c { background: linear-gradient(90deg, #ffe66d, #fff09e); }
    .voltage { width: 60px; text-align: right; font-size: 14px; font-weight: bold; }
    .vu-display { text-align: center; padding: 20px; }
    .vu-value { font-size: 48px; font-weight: bold; }
    .vu-status { font-size: 16px; margin-top: 5px; }
    .relay-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-top: 10px; }
    .relay-box { background: #1a1f3a; border-radius: 8px; padding: 10px; text-align: center; }
    .relay-name { font-size: 12px; color: #8899bb; }
    .relay-phase { font-size: 20px; font-weight: bold; margin-top: 5px; }
    .relay-load { font-size: 10px; color: #666; }
    .btn { display: block; width: 100%; padding: 15px; border: none; border-radius: 10px; 
           font-size: 16px; font-weight: bold; cursor: pointer; margin-top: 10px; }
    .btn-unbalance { background: #ff3333; color: #fff; }
    .btn-balance { background: #00aa44; color: #fff; }
    .btn:active { transform: scale(0.98); }
    .log { margin-top: 15px; }
    .log-entry { font-size: 11px; color: #8899bb; padding: 4px 0; border-bottom: 1px solid #1a1f3a; }
    .footer { text-align: center; margin-top: 15px; font-size: 11px; color: #555; }
  </style>
  <meta http-equiv='refresh' content='2'>
</head>
<body>
  <div class='header'>
    <h1>⚡ Phase Balancer</h1>
    <p>SIH25064 | KSEBL Kerala | Active Load Redistribution</p>
  </div>
  
  <div class='grid'>
    <div class='card'>
      <h2>Phase Voltages</h2>
      <div class='phase-row'>
        <div class='phase-label a'>A</div>
        <div class='bar-container'><div class='bar a' style='width:)=====";
  html += String(bar_a) + "%;'></div></div>";
  html += "<div class='voltage'>" + String(va, 2) + "V</div></div>";
  
  html += "<div class='phase-row'><div class='phase-label b'>B</div>";
  html += "<div class='bar-container'><div class='bar b' style='width:" + String(bar_b) + "%;'></div></div>";
  html += "<div class='voltage'>" + String(vb, 2) + "V</div></div>";
  
  html += "<div class='phase-row'><div class='phase-label c'>C</div>";
  html += "<div class='bar-container'><div class='bar c' style='width:" + String(bar_c) + "%;'></div></div>";
  html += "<div class='voltage'>" + String(vc, 2) + "V</div></div>";
  html += "</div>";
  
  // VU% card
  html += "<div class='card'><h2>Voltage Unbalance (VU%)</h2>";
  html += "<div class='vu-display'>";
  html += "<div class='vu-value' style='color:" + vu_color + ";'>" + String(current_vu, 1) + "%</div>";
  html += "<div class='vu-status' style='color:" + status_color + ";'>" + status_text + "</div>";
  html += "</div>";
  
  // Before/After comparison
  if (vu_after > 0) {
    html += "<div style='text-align:center; margin-top:10px; font-size:13px; color:#8899bb;'>";
    html += "Before: <span style='color:#ff3333;'>" + String(vu_before, 1) + "%</span> → ";
    html += "After: <span style='color:#00ff00;'>" + String(vu_after, 1) + "%</span>";
    html += "</div>";
  }
  html += "</div>";
  
  // Relay status card
  html += "<div class='card'><h2>Relay Status (Load → Phase)</h2><div class='relay-grid'>";
  html += "<div class='relay-box'><div class='relay-name'>Relay 1</div>";
  html += "<div class='relay-phase' style='color:" + String(relay1_state==0 ? "#ff6b6b" : "#4ecdc4") + ";'>" + load1_phase + "</div>";
  html += "<div class='relay-load'>Load 1</div></div>";
  html += "<div class='relay-box'><div class='relay-name'>Relay 2</div>";
  html += "<div class='relay-phase' style='color:" + String(relay2_state==0 ? "#ff6b6b" : "#ffe66d") + ";'>" + load2_phase + "</div>";
  html += "<div class='relay-load'>Load 2</div></div>";
  html += "<div class='relay-box'><div class='relay-name'>Relay 3</div>";
  html += "<div class='relay-phase' style='color:" + String(relay3_state==0 ? "#ff6b6b" : "#4ecdc4") + ";'>" + load3_phase + "</div>";
  html += "<div class='relay-load'>Load 3</div></div>";
  html += "</div></div>";
  
  // Control buttons
  html += "<div class='card'><h2>Manual Control</h2>";
  html += "<button class='btn btn-unbalance' onclick=\"fetch('/unbalance')\">Create Unbalance (All → Phase A)</button>";
  html += "<button class='btn btn-balance' onclick=\"fetch('/balance')\">Auto Balance</button>";
  html += "</div>";
  
  // Action log
  html += "<div class='card log'><h2>Action Log</h2>";
  html += "<div class='log-entry'>" + last_action + " (" + String((millis() - last_action_time) / 1000) + "s ago)</div>";
  html += "</div>";
  
  html += "<div class='footer'>SIH25064 Phase Balancer | ESP32 Node | BOM ₹4,600</div>";
  html += "</body></html>";
  
  return html;
}

void handleRoot() {
  server.send(200, "text/html", getDashboardHTML());
}

void handleUnbalance() {
  vu_before = computeVU(va, vb, vc);
  allLoadsToPhaseA();
  server.send(200, "text/plain", "OK");
}

void handleBalance() {
  vu_before = computeVU(va, vb, vc);
  autoBalance();
  server.send(200, "text/plain", "OK");
}

// ==================== BUTTON HANDLING ====================
void checkButtons() {
  static unsigned long last_btn1 = 0;
  static unsigned long last_btn2 = 0;
  unsigned long now = millis();
  
  if (digitalRead(PIN_BTN_UNBALANCE) == LOW && now - last_btn1 > 500) {
    delay(50);  // debounce
    if (digitalRead(PIN_BTN_UNBALANCE) == LOW) {
      vu_before = computeVU(va, vb, vc);
      allLoadsToPhaseA();
      last_btn1 = now;
    }
  }
  
  if (digitalRead(PIN_BTN_BALANCE) == LOW && now - last_btn2 > 500) {
    delay(50);
    if (digitalRead(PIN_BTN_BALANCE) == LOW) {
      vu_before = computeVU(va, vb, vc);
      autoBalance();
      last_btn2 = now;
    }
  }
}

// ==================== SETUP ====================
void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n=== SIH25064 Phase Balancer ===");
  
  // Pin modes
  pinMode(PIN_VA, INPUT);
  pinMode(PIN_VB, INPUT);
  pinMode(PIN_VC, INPUT);
  pinMode(PIN_RELAY1, OUTPUT);
  pinMode(PIN_RELAY2, OUTPUT);
  pinMode(PIN_RELAY3, OUTPUT);
  pinMode(PIN_BTN_UNBALANCE, INPUT_PULLUP);
  pinMode(PIN_BTN_BALANCE, INPUT_PULLUP);
  pinMode(PIN_LED, OUTPUT);
  
  // Set ADC resolution
  analogReadResolution(12);
  analogSetAttenuation(ADC_6db);  // 0-2V range (with divider → 0-8.6V)
  
  // Initialize all loads to Phase A (unbalanced)
  setRelays(0, 0, 0);
  
  // OLED init
  Wire.begin(21, 22);
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println("OLED not found! Continuing without display.");
  } else {
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(WHITE);
    display.setCursor(0, 0);
    display.println("Phase Balancer");
    display.println("SIH25064");
    display.println("");
    display.println("Starting...");
    display.display();
  }
  
  // WiFi AP — no router needed
  Serial.print("Starting WiFi AP...");
  WiFi.softAP(AP_SSID, AP_PASS);
  delay(100);
  IPAddress myIP = WiFi.softAPIP();
  Serial.print("AP IP: ");
  Serial.println(myIP);
  
  // Web server
  server.on("/", handleRoot);
  server.on("/unbalance", handleUnbalance);
  server.on("/balance", handleBalance);
  server.begin();
  Serial.println("Web server started on port 80");
  
  // Initial sensor read
  va = readVoltage(PIN_VA, CAL_A);
  vb = readVoltage(PIN_VB, CAL_B);
  vc = readVoltage(PIN_VC, CAL_C);
  
  Serial.println("Setup complete!");
  Serial.println("Dashboard: http://" + myIP.toString());
  Serial.println("Connect to WiFi: " + String(AP_SSID) + " / " + AP_PASS);
}

// ==================== MAIN LOOP ====================
void loop() {
  server.handleClient();
  checkButtons();
  
  // 1. Listen for Web Serial Commands from React Dashboard
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();
    if (cmd == "UNBALANCE") {
      vu_before = computeVU(va, vb, vc);
      allLoadsToPhaseA();
    } else if (cmd == "BALANCE") {
      vu_before = computeVU(va, vb, vc);
      autoBalance();
    }
  }
  
  unsigned long now = millis();
  
  // 2. Read sensors every 500ms & Send JSON to React
  if (now - last_sensor_read > 500) {
    va = readVoltage(PIN_VA, CAL_A);
    vb = readVoltage(PIN_VB, CAL_B);
    vc = readVoltage(PIN_VC, CAL_C);
    
    // Construct JSON for Web Serial API
    String json = "{";
    json += "\"va\":" + String(va, 2) + ",";
    json += "\"vb\":" + String(vb, 2) + ",";
    json += "\"vc\":" + String(vc, 2) + ",";
    json += "\"r1\":" + String(relay1_state == 0 ? 1 : 2) + ","; // 1=A, 2=B
    json += "\"r2\":" + String(relay2_state == 0 ? 1 : 3) + ","; // 1=A, 3=C
    json += "\"r3\":" + String(relay3_state == 0 ? 1 : 2) + ","; // 1=A, 2=B
    json += "\"vu\":" + String(computeVU(va, vb, vc), 1) + ",";
    json += "\"vu_before\":" + String(vu_before, 1) + ",";
    json += "\"vu_after\":" + String(vu_after, 1) + ",";
    json += "\"balancing\":" + String(balancing_active ? 1 : 0);
    json += "}";
    
    Serial.println(json); // Send to React Website
    
    last_sensor_read = now;
  }
  
  // Update OLED every 300ms
  if (now - last_display_update > 300) {
    updateOLED();
    last_display_update = now;
  }
  
  // Status LED
  float current_vu = computeVU(va, vb, vc);
  digitalWrite(PIN_LED, current_vu < 2.0 ? HIGH : LOW);
}
