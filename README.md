# ESP8266 Web Flasher ⚡

[![GitHub Pages Compatible](https://img.shields.io/badge/GitHub%20Pages-100%25%20Compatible-brightgreen.svg?style=for-the-badge&logo=github)](https://pages.github.com/)
[![Web Serial API](https://img.shields.io/badge/Web%20Serial-API-00f2fe.svg?style=for-the-badge&logo=googlechrome)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API)
[![esptool-js](https://img.shields.io/badge/esptool--js-v0.5.4-orange.svg?style=for-the-badge&logo=espressif)](https://github.com/espressif/esptool-js)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

A fast, modern, and user-friendly web-based firmware flasher for **ESP8266** microcontroller boards (NodeMCU, Wemos D1 Mini, ESP-01, ESP-12E/F). Built using **HTML5**, **Tailwind CSS**, **Vanilla JavaScript (ES6 Modules)**, **Web Serial API**, and **`esptool-js`**.

**100% Client-Side & Static — Zero Backend Required!** Hostable directly on **GitHub Pages**.

---

## ✨ Features

- **⚡ Hands-Free Auto Reset**: Automatic NPN transistor bootloader reset logic for CP2102 and CH340 boards — no physical button pressing required!
- **📦 Single & Multi-Binary Flashing**: Flash 1 file or multiple `.bin` files simultaneously at custom offset addresses (e.g. File 1 at `0x0`, File 2 at `0x10000`).
- **📁 Drag & Drop Interface**: Easily drag and drop `.bin` files onto individual file slots.
- **🔍 Device Telemetry**: Auto-detects ESP8266 Chip Model and hardware MAC Address.
- **🖥️ Real-time Terminal Log**: Live color-highlighted console output for tracking ROM sync, progress, and flashing results.
- **📊 Real-time Progress Bar**: Visual progress indicator during flash and erase operations.
- **🧹 Full Chip Erase & Hard Reset**: One-click chip memory erasing and hardware reset via RTS pin.
- **🎨 Modern Dark Theme**: Built with Tailwind CSS, sleek glassmorphism panels, and neon cyan-violet accents.

---

## 📁 Modular Project Structure

```
esp-flash/
├── index.html            # Main web application entry point
├── LICENSE               # MIT License
├── README.md             # Project documentation
└── assets/
    ├── css/
    │   └── styles.css    # Custom scrollbars, glassmorphism tokens & typography
    └── js/
        ├── utils.js      # Chunked buffer converters, byte formatters & helpers
        ├── serial.js     # Web Serial API manager & NodeMCU auto-reset logic
        ├── flasher.js    # ESP8266 Flashing & erase engine wrapping esptool-js
        ├── ui.js         # Dynamic binary slots, terminal log renderer & progress bar
        └── app.js        # Main event listener controller connecting all modules
```

---

## 🚀 Quick Start & Local Running

1. Clone or download this repository:
   ```bash
   git clone https://github.com/sachindhisle04/esp-flash.git
   cd esp-flash
   ```

2. Serve the directory using any static web server:
   ```bash
   # Using Node.js npx serve
   npx serve .

   # OR using Python 3
   python -m http.server 8000
   ```

3. Open `http://localhost:8000` in a Web Serial supported browser:
   - **Google Chrome** (Desktop v89+)
   - **Microsoft Edge** (Desktop v89+)
   - **Opera** (Desktop v75+)

4. Plug in your ESP8266 board via USB cable, click **Connect ESP8266**, and select your serial COM port.

---

## 🌐 GitHub Pages Deployment Guide

Because this application is **100% static**, hosting it on GitHub Pages takes under a minute:

1. Push your repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/sachindhisle04/esp-flash.git
   git push -u origin main
   ```

2. Go to your repository on GitHub:
   - Click **Settings** ➔ **Pages** (under Code and automation).
   - Under **Build and deployment**:
     - **Source**: Select `Deploy from a branch`.
     - **Branch**: Select `main` and `/ (root)`.
   - Click **Save**.

3. Your Web Flasher is now live at:
   `https://sachindhisle04.github.io/esp-flash/`

---

## 🔌 Hardware Compatibility & Pinout Guide

This tool supports automatic NPN transistor reset for NodeMCU and Wemos D1 Mini development boards.

For standalone bare modules (ESP-01, ESP-12E/F) connected via FTDI USB-UART TTL adapters:

| ESP8266 Pin | Bootloader Flashing Mode | Normal Execution Mode |
| :--- | :--- | :--- |
| **GPIO0** | **LOW (Connect to GND)** | **HIGH (Pullup 3.3V)** |
| **GPIO15** | LOW (Connect to GND) | LOW (Connect to GND) |
| **CH_PD / EN** | HIGH (Pullup 3.3V) | HIGH (Pullup 3.3V) |
| **RST** | Pulse LOW to reset | HIGH (Pullup 3.3V) |

---

## 👤 Developer & Credits

Developed with ❤️ by **Sachin Dhisale**:

- **GitHub**: [@sachindhisle04](https://github.com/sachindhisle04)

Special thanks to the [Espressif System Team](https://github.com/espressif) for [`esptool-js`](https://github.com/espressif/esptool-js).

---

## 📜 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.
