/* ==========================================================================
   ESP8266 Web Flasher - Utility & Helper Module
   ========================================================================== */

const Utils = {
  /**
   * Convert Uint8Array buffer into a Binary String safely in chunks
   * (Prevents maximum call stack size exceeded errors with large binaries)
   */
  bufferToBinaryString(uint8Array) {
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const sub = uint8Array.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, sub);
    }
    return binary;
  },

  /**
   * Format byte counts into human-readable strings (e.g. 512 KB, 1.4 MB)
   */
  formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  },

  /**
   * Format MAC address array/string into XX:XX:XX:XX:XX:XX format
   */
  formatMac(mac) {
    if (!mac) return 'Unknown';
    if (typeof mac === 'string') return mac;
    if (mac && mac.length) {
      return Array.from(mac)
        .map(b => b.toString(16).padStart(2, '0'))
        .join(':')
        .toUpperCase();
    }
    return 'Unknown';
  },

  /**
   * Check if browser supports Web Serial API
   */
  isWebSerialSupported() {
    return 'serial' in navigator;
  },

  /**
   * Async delay helper
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  /**
   * Escape HTML special characters
   */
  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};

window.Utils = Utils;
