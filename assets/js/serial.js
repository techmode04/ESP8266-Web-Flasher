/* ==========================================================================
   ESP8266 Web Flasher - Web Serial API & Device Manager Module
   ========================================================================== */

const SerialManager = {
  device: null,
  transport: null,
  isConnected: false,
  isConnecting: false,

  /**
   * Request Web Serial Port from browser dialog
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
