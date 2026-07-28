/* ==========================================================================
   ESP8266 Web Flasher - UI Renderer & User Interaction Module
   ========================================================================== */

const UI = {
  slots: [],
  slotCounter: 0,

  init() {
    this.createSlot("0x0");
  },

  /**
   * Render terminal log line with timestamping & color highlights
   */
  logMsg(msg, isError = false) {
    const terminal = document.getElementById('terminal');
    if (!terminal) return;

    const span = document.createElement('span');
    span.style.color = isError
      ? '#ef4444'
      : (msg.includes('Wrote') || msg.includes('Leaving') || msg.includes('complete') || msg.includes('Successfully'))
      ? '#10b981'
      : '#d1d5db';
    span.textContent = msg + '\n';
    terminal.appendChild(span);
    terminal.scrollTop = terminal.scrollHeight;
  },

  /**
   * Clear terminal log
   */
  clearLog() {
    const terminal = document.getElementById('terminal');
    if (terminal) terminal.innerHTML = '';
  },

  /**
   * Create dynamic binary file slot UI (e.g. File #1, File #2)
   */
  createSlot(defaultAddress = "0x0") {
    const slotsContainer = document.getElementById('slotsContainer');
    if (!slotsContainer) return;

    this.slotCounter++;
    const id = `slot_${this.slotCounter}`;
    const slotObj = {
      id,
      address: defaultAddress,
      buffer: null,
      name: ''
    };
    this.slots.push(slotObj);

    const slotDiv = document.createElement('div');
    slotDiv.id = id;
    slotDiv.className = "bg-gray-800 p-3 rounded-xl border border-gray-700 space-y-2";
    slotDiv.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-cyan-400">File #${this.slots.length}</span>
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-400">Offset:</span>
          <input type="text" value="${defaultAddress}" class="slot-address w-24 bg-gray-900 border border-gray-700 rounded px-2 py-0.5 text-xs text-white font-mono text-center focus:outline-none focus:border-cyan-500">
          ${this.slots.length > 1 ? `<button class="remove-slot text-gray-400 hover:text-red-400 p-0.5 transition-colors" title="Remove Slot"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>` : ''}
        </div>
      </div>
      <label class="flex flex-col items-center justify-center w-full h-16 border border-gray-700 border-dashed rounded-lg cursor-pointer bg-gray-900/50 hover:bg-gray-900 transition-colors">
        <div class="flex flex-col items-center justify-center p-2 text-center">
          <p class="slot-filename text-xs text-gray-300 font-medium truncate max-w-[200px]">Click or drop .bin file</p>
        </div>
        <input type="file" class="slot-file hidden" accept=".bin" />
      </label>
    `;

    slotsContainer.appendChild(slotDiv);

    const fileInput = slotDiv.querySelector('.slot-file');
    const filenameText = slotDiv.querySelector('.slot-filename');
    const addressInput = slotDiv.querySelector('.slot-address');
    const removeBtn = slotDiv.querySelector('.remove-slot');

    addressInput.addEventListener('change', (e) => {
      slotObj.address = e.target.value.trim();
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      slotObj.name = file.name;
      filenameText.textContent = file.name;
      filenameText.classList.add('text-cyan-400');

      const reader = new FileReader();
      reader.onload = (evt) => {
        slotObj.buffer = new Uint8Array(evt.target.result);
        this.logMsg(`Loaded: ${file.name} (${Utils.formatBytes(slotObj.buffer.byteLength)}) for offset ${slotObj.address}`);
        this.updateFlashBtnState();
      };
      reader.readAsArrayBuffer(file);
    });

    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        this.slots = this.slots.filter(s => s.id !== id);
        slotDiv.remove();
        this.updateFlashBtnState();
      });
    }
  },

  /**
   * Get loaded binaries list ready for flashing
   */
  getLoadedBinaries() {
    return this.slots
      .filter(s => s.buffer && s.buffer.byteLength > 0)
      .map(s => {
        let addrInt = parseInt(s.address, s.address.startsWith('0x') ? 16 : 10);
        if (isNaN(addrInt)) addrInt = 0;
        return {
          name: s.name || `Binary (${s.address})`,
          buffer: s.buffer,
          offset: addrInt
        };
      });
  },

  /**
   * Enable or disable Flash button based on loaded files & connection
   */
  updateFlashBtnState() {
    const flashBtn = document.getElementById('flashBtn');
    const loaded = this.getLoadedBinaries();
    if (flashBtn) {
      flashBtn.disabled = loaded.length === 0 || !SerialManager.isConnected;
    }
  },

  /**
   * Update Progress Bar Percentage
   */
  updateProgress(percent) {
    const progressBar = document.getElementById('progressBar');
    if (progressBar) {
      progressBar.style.width = `${percent}%`;
    }
  },

  /**
   * Show/Hide Progress Bar container
   */
  showProgress() {
    const progressContainer = document.getElementById('progressContainer');
    if (progressContainer) progressContainer.classList.remove('hidden');
    this.updateProgress(0);
  },

  hideProgress() {
    const progressContainer = document.getElementById('progressContainer');
    if (progressContainer) progressContainer.classList.add('hidden');
  },

  /**
   * Update Telemetry Data
   */
  updateChipTelemetry(info) {
    const chipTypeSpan = document.getElementById('chipType');
    const macAddrSpan = document.getElementById('macAddr');
    if (chipTypeSpan && info) chipTypeSpan.textContent = info.chipName || 'ESP8266EX';
    if (macAddrSpan && info) macAddrSpan.textContent = info.macAddress || 'Unknown';
  },

  /**
   * Update UI to Connected State
   */
  updateUIConnected() {
    const connectBtn = document.getElementById('connectBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');
    const baudRateSelect = document.getElementById('baudRate');
    const deviceInfo = document.getElementById('deviceInfo');
    const flashSection = document.getElementById('flashSection');

    if (connectBtn) connectBtn.classList.add('hidden');
    if (disconnectBtn) disconnectBtn.classList.remove('hidden');
    if (baudRateSelect) {
      baudRateSelect.disabled = true;
      baudRateSelect.classList.add('opacity-50');
    }
    if (deviceInfo) deviceInfo.classList.remove('hidden');
    if (flashSection) flashSection.classList.remove('opacity-40', 'pointer-events-none');
    this.updateFlashBtnState();
  },

  /**
   * Update UI to Disconnected State
   */
  updateUIDisconnected() {
    const connectBtn = document.getElementById('connectBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');
    const baudRateSelect = document.getElementById('baudRate');
    const deviceInfo = document.getElementById('deviceInfo');
    const flashSection = document.getElementById('flashSection');

    if (connectBtn) {
      connectBtn.classList.remove('hidden');
      connectBtn.disabled = false;
      connectBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      connectBtn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656-5.656l-1.1 1.1"></path></svg> Connect ESP8266`;
    }
    if (disconnectBtn) disconnectBtn.classList.add('hidden');
    if (baudRateSelect) {
      baudRateSelect.disabled = false;
      baudRateSelect.classList.remove('opacity-50');
    }
    if (deviceInfo) deviceInfo.classList.add('hidden');
    if (flashSection) flashSection.classList.add('opacity-40', 'pointer-events-none');
    this.hideProgress();
    this.updateFlashBtnState();
  }
};

window.UI = UI;
