/* ==========================================================================
   ESP8266 Web Flasher - Web Serial API & Hardware Reset Module
   ========================================================================== */

const SerialManager = {
  device: null,
  transport: null,
  isConnected: false,
  isConnecting: false,

  /**
   * NodeMCU (CP2102 / CH340) Transistor Auto-Reset Sequence
   * Pulses DTR and RTS lines in exact NPN transistor pair logic:
   * DTR=false, RTS=true (RST low) -> DTR=true, RTS=true (GPIO0 low) ->
   * DTR=true, RTS=false (RST released high while GPIO0 low) -> DTR=false, RTS=false
   */
  async autoResetNodeMCU(device) {
    if (!device) return;
    try {
      if (window.UI) window.UI.logMsg("Triggering hardware transistor bootloader reset...");
      await device.setSignals({ dataTerminalReady: false, requestToSend: true });
      await Utils.sleep(100);
      await device.setSignals({ dataTerminalReady: true, requestToSend: true });
      await Utils.sleep(120);
      await device.setSignals({ dataTerminalReady: true, requestToSend: false });
      await Utils.sleep(250);
      await device.setSignals({ dataTerminalReady: false, requestToSend: false });
      await Utils.sleep(100);
    } catch (e) {
      console.warn("Hardware reset signal failed:", e);
    }
  },

  /**
   * Request Web Serial Port from user selection
   */
  async requestPort() {
    if (!Utils.isWebSerialSupported()) {
      throw new Error("Web Serial API is not supported in this browser. Please use desktop Chrome, Edge, or Opera.");
    }
    this.device = await navigator.serial.requestPort();
    return this.device;
  },

  /**
   * Disconnect & close Web Serial port cleanly
   */
  async disconnect() {
    if (this.transport) {
      try { await this.transport.disconnect(); } catch (e) {}
    }
    if (this.device) {
      try { await this.device.close(); } catch (e) {}
    }
    this.device = null;
    this.transport = null;
    this.isConnected = false;
    this.isConnecting = false;
  }
};

window.SerialManager = SerialManager;
