/* ==========================================================================
   ESP8266 Web Flasher - Application Entry Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  UI.init();

  const connectBtn = document.getElementById('connectBtn');
  const disconnectBtn = document.getElementById('disconnectBtn');
  const baudRateSelect = document.getElementById('baudRate');
  const clearLogBtn = document.getElementById('clearLogBtn');
  const addSlotBtn = document.getElementById('addSlotBtn');
  const flashBtn = document.getElementById('flashBtn');
  const eraseBtn = document.getElementById('eraseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const eraseAllCheckbox = document.getElementById('eraseAll');

  // Check Web Serial support
  if (!Utils.isWebSerialSupported()) {
    UI.logMsg("Error: Web Serial API is not supported in this browser. Please use desktop Chrome, Edge, or Opera.", true);
    if (connectBtn) {
      connectBtn.disabled = true;
      connectBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }
    return;
  }

  // Connect Button Event
  if (connectBtn) {
    connectBtn.addEventListener('click', async () => {
      if (SerialManager.isConnected || SerialManager.isConnecting) return;

      SerialManager.isConnecting = true;
      connectBtn.disabled = true;
      connectBtn.classList.add('opacity-50', 'cursor-not-allowed');
      connectBtn.innerHTML = `<svg class="animate-spin w-4 h-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Connecting...`;

      UI.clearLog();
      UI.logMsg("Requesting serial port connection...");

      try {
        const baudRate = baudRateSelect ? baudRateSelect.value : 115200;
        UI.logMsg(`Connecting at ${baudRate} baud...`);

        const chipInfo = await Flasher.connectDevice(baudRate);
        UI.updateUIConnected();
        UI.updateChipTelemetry(chipInfo);

        UI.logMsg(`\n--- Connected Successfully ---`);
        UI.logMsg(`Chip: ${chipInfo.chipName}`);
        UI.logMsg(`MAC: ${chipInfo.macAddress}`);
      } catch (e) {
        if (e.name === 'SecurityError') {
          UI.logMsg("Connection Blocked: Web Serial API is restricted in sandbox/preview frame.", true);
        } else if (e.name === 'NotFoundError') {
          UI.logMsg("Connection cancelled by user.", true);
        } else {
          UI.logMsg(`\nConnection failed: ${e.message}`, true);
        }
        console.error(e);
        await SerialManager.disconnect();
        UI.updateUIDisconnected();
      } finally {
        SerialManager.isConnecting = false;
      }
    });
  }

  // Disconnect Button Event
  if (disconnectBtn) {
    disconnectBtn.addEventListener('click', async () => {
      await SerialManager.disconnect();
      UI.updateUIDisconnected();
      UI.logMsg("Disconnected.");
    });
  }

  // Add Slot Button Event
  if (addSlotBtn) {
    addSlotBtn.addEventListener('click', () => {
      const defaultAddr = UI.slots.length === 1 ? "0x10000" : "0x0";
      UI.createSlot(defaultAddr);
    });
  }

  // Clear Log Button Event
  if (clearLogBtn) {
    clearLogBtn.addEventListener('click', () => {
      UI.clearLog();
    });
  }

  // Flash Button Event
  if (flashBtn) {
    flashBtn.addEventListener('click', async () => {
      const loadedBinaries = UI.getLoadedBinaries();
      if (loadedBinaries.length === 0) {
        UI.logMsg("No valid binary files loaded for flashing.", true);
        return;
      }

      const eraseAll = eraseAllCheckbox ? eraseAllCheckbox.checked : false;

      UI.showProgress();
      flashBtn.disabled = true;
      if (eraseBtn) eraseBtn.disabled = true;
      if (resetBtn) resetBtn.disabled = true;

      try {
        await Flasher.flashMultipleBinaries(loadedBinaries, { eraseAll });
      } catch (e) {
        console.error("Flash execution failed:", e);
      } finally {
        flashBtn.disabled = false;
        if (eraseBtn) eraseBtn.disabled = false;
        if (resetBtn) resetBtn.disabled = false;
        setTimeout(() => UI.hideProgress(), 2000);
      }
    });
  }

  // Erase Button Event
  if (eraseBtn) {
    eraseBtn.addEventListener('click', async () => {
      if (!confirm("Are you sure you want to completely erase the flash memory? This cannot be undone.")) {
        return;
      }

      UI.showProgress();
      if (flashBtn) flashBtn.disabled = true;
      eraseBtn.disabled = true;

      try {
        await Flasher.eraseFlash();
      } catch (e) {
        console.error("Erase failed:", e);
      } finally {
        if (flashBtn) flashBtn.disabled = false;
        eraseBtn.disabled = false;
        setTimeout(() => UI.hideProgress(), 2000);
      }
    });
  }

  // Reset Button Event
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      UI.logMsg("Sending Hard Reset signal via RTS pin...");
      try {
        await Flasher.hardReset();
      } catch (e) {
        UI.logMsg(`Reset failed: ${e.message}`, true);
      }
    });
  }
});
