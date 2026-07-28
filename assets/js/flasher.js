/* ==========================================================================
   ESP8266 Web Flasher - Flashing & Telemetry Engine (Wrapping esptool-js)
   ========================================================================== */

const Flasher = {
  loader: null,
  chipInfo: null,
  isFlashing: false,

  /**
   * Connect to ESP8266 ROM bootloader & upload Espressif stub
   */
  async connectDevice(baudRate = 115200) {
    if (!SerialManager.device) {
      await SerialManager.requestPort();
    }

    if (!window.Transport || !window.ESPLoader) {
      throw new Error("esptool-js library not loaded.");
    }

    SerialManager.transport = new window.Transport(SerialManager.device, true);

    // Hardware transistor reset before ESPLoader connection
    await SerialManager.autoResetNodeMCU(SerialManager.device);

    const terminalLogger = {
      clean() {},
      writeLine(msg) { if (window.UI) window.UI.logMsg(msg); },
      write(msg) { if (window.UI) window.UI.logMsg(msg); },
      log(msg) { if (window.UI) window.UI.logMsg(msg); },
      info(msg) { if (window.UI) window.UI.logMsg(msg); },
      error(msg) { if (window.UI) window.UI.logMsg(msg, true); },
      debug() {}
    };

    // Custom classicReset implementation ensuring 100% hands-free connection
    const esploaderOptions = {
      transport: SerialManager.transport,
      baudrate: parseInt(baudRate, 10) || 115200,
      terminal: terminalLogger,
      resetConstructors: {
        classicReset: (trans) => ({
          async reset() {
            try {
              await trans.setRTS(true);
              await trans.setDTR(false);
              await Utils.sleep(100);

              await trans.setDTR(true);
              await trans.setRTS(true);
              await Utils.sleep(120);

              await trans.setRTS(false);
              await trans.setDTR(true);
              await Utils.sleep(250);

              await trans.setDTR(false);
              await trans.setRTS(false);
              await Utils.sleep(100);
            } catch (e) {}
          }
        })
      }
    };

    this.loader = new window.ESPLoader(esploaderOptions);

    try {
      // Race main() against 15s timeout
      const chipName = await Promise.race([
        this.loader.main("default_reset"),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Bootloader connection timed out. Check USB cable and port.")), 15000)
        )
      ]);

      let macStr = 'Unknown';
      try {
        let mac = null;
        if (this.loader.chip && this.loader.chip.readMac) {
          mac = await this.loader.chip.readMac(this.loader);
        } else if (this.loader.readMac) {
          mac = await this.loader.readMac();
        }
        macStr = Utils.formatMac(mac);
      } catch (e) {
        console.warn("MAC read error:", e);
      }

      this.chipInfo = {
        chipName: chipName || "ESP8266EX",
        macAddress: macStr,
        flashSize: "4 MB (32 Mbit)"
      };

      SerialManager.isConnected = true;
      return this.chipInfo;
    } catch (e) {
      await SerialManager.disconnect();
      this.loader = null;
      throw e;
    }
  },

  /**
   * Erase chip flash memory
   */
  async eraseFlash() {
    if (!this.loader || !SerialManager.isConnected) {
      throw new Error("ESP8266 is not connected! Please connect first.");
    }
    this.isFlashing = true;
    try {
      if (window.UI) window.UI.logMsg("\n--- Erasing Entire Flash Memory ---");
      await this.loader.eraseFlash();
      if (window.UI) window.UI.logMsg("Flash erased successfully!");
    } finally {
      this.isFlashing = false;
    }
  },

  /**
   * Flash 1 or multiple binary files sequentially
   */
  async flashMultipleBinaries(fileList, options = {}) {
    if (!this.loader || !SerialManager.isConnected) {
      throw new Error("ESP8266 is not connected! Please connect first.");
    }

    if (!fileList || fileList.length === 0) {
      throw new Error("No binary files loaded.");
    }

    const { eraseAll = false } = options;
    this.isFlashing = true;

    // Convert binary buffers to binary strings for esptool-js
    const fileArray = fileList.map(item => ({
      data: Utils.bufferToBinaryString(item.buffer),
      address: item.offset || 0
    }));

    try {
      if (window.UI) {
        window.UI.logMsg(`\n--- Starting Flash Operation (${fileArray.length} File(s)) ---`);
        fileList.forEach((s, idx) => {
          window.UI.logMsg(`File #${idx + 1}: ${s.name} -> Offset 0x${fileArray[idx].address.toString(16)} (${s.buffer.byteLength} bytes)`);
        });
      }

      await this.loader.writeFlash({
        fileArray: fileArray,
        flashSize: 'keep',
        flashMode: 'keep',
        flashFreq: 'keep',
        eraseAll: eraseAll,
        compress: true,
        reportProgress: (fileIndex, written, total) => {
          const percent = Math.round((written / total) * 100);
          if (window.UI) window.UI.updateProgress(percent);
        }
      });

      if (window.UI) {
        window.UI.updateProgress(100);
        window.UI.logMsg("\nFlash completed successfully!");
        window.UI.logMsg("Hard resetting via RTS pin...");
      }

      await this.hardReset();
      return true;
    } catch (e) {
      if (window.UI) window.UI.logMsg(`\nFlash failed: ${e.message}`, true);
      throw e;
    } finally {
      this.isFlashing = false;
    }
  },

  /**
   * Reset chip into normal execution mode
   */
  async hardReset() {
    if (!this.loader || !SerialManager.isConnected) return;
    try {
      if (this.loader.hardReset) {
        await this.loader.hardReset();
      } else if (this.loader.hard_reset) {
        await this.loader.hard_reset();
      }
      if (window.UI) window.UI.logMsg("Reset signal sent.");
    } catch (e) {
      console.warn("Hard reset failed:", e);
    }
  }
};

window.Flasher = Flasher;
