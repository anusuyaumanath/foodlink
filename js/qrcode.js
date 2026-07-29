/* ============================================================
   qrcode.js — QR Code Generation & Scanning Simulation
   Smart Food Rescue Network
   ============================================================ */

const QRModule = {
  // ── Generate QR Code ───────────────────────────────────────
  generate(containerId, data, size = 180) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    
    // Use the QRCode library (loaded via CDN)
    if (typeof QRCode !== 'undefined') {
      new QRCode(container, {
        text: JSON.stringify(data),
        width: size,
        height: size,
        colorDark: '#0f172a',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M,
      });
    } else {
      // Fallback: SVG-based QR code simulation
      container.innerHTML = this.generateFallbackQR(data, size);
    }
  },

  // ── Fallback QR (SVG pattern) ──────────────────────────────
  generateFallbackQR(data, size) {
    const str = JSON.stringify(data);
    const cells = 21; // QR version 1
    const cellSize = size / cells;
    let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<rect width="${size}" height="${size}" fill="white"/>`;

    // Generate pseudo-random pattern from data
    const seed = this.hashCode(str);
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        // Finder patterns (top-left, top-right, bottom-left)
        if (this.isFinderPattern(r, c, cells)) {
          svg += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize}" height="${cellSize}" fill="#0f172a"/>`;
        } else if (this.isPseudoRandom(r, c, seed)) {
          svg += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize}" height="${cellSize}" fill="#0f172a"/>`;
        }
      }
    }

    svg += '</svg>';
    return svg;
  },

  isFinderPattern(r, c, cells) {
    // Top-left finder
    if (r < 7 && c < 7) {
      if (r === 0 || r === 6 || c === 0 || c === 6) return true;
      if (r >= 2 && r <= 4 && c >= 2 && c <= 4) return true;
      return false;
    }
    // Top-right finder
    if (r < 7 && c >= cells - 7) {
      const nc = c - (cells - 7);
      if (r === 0 || r === 6 || nc === 0 || nc === 6) return true;
      if (r >= 2 && r <= 4 && nc >= 2 && nc <= 4) return true;
      return false;
    }
    // Bottom-left finder
    if (r >= cells - 7 && c < 7) {
      const nr = r - (cells - 7);
      if (nr === 0 || nr === 6 || c === 0 || c === 6) return true;
      if (nr >= 2 && nr <= 4 && c >= 2 && c <= 4) return true;
      return false;
    }
    return false;
  },

  isPseudoRandom(r, c, seed) {
    const hash = ((r * 31 + c) * 37 + seed) & 0xFFFF;
    return hash % 3 === 0;
  },

  hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  },

  // ── Render QR Code Card ────────────────────────────────────
  renderQRCard(foodId, foodName) {
    const qrData = {
      type: 'food_rescue',
      food_id: foodId,
      food_name: foodName,
      timestamp: new Date().toISOString(),
    };

    return `
      <div class="qr-container">
        <div class="qr-code" id="qr-${foodId}"></div>
        <div class="text-center">
          <p class="fw-600">${foodName}</p>
          <p class="text-sm text-muted">ID: ${foodId}</p>
          <p class="text-xs text-muted mt-sm">Scan to verify pickup/delivery</p>
        </div>
      </div>
    `;
  },

  // ── Initialize QR Code after rendering ─────────────────────
  initQR(foodId, foodName) {
    setTimeout(() => {
      this.generate(`qr-${foodId}`, {
        type: 'food_rescue',
        food_id: foodId,
        food_name: foodName,
        timestamp: new Date().toISOString(),
      });
    }, 100);
  },

  // ── QR Scanner Simulation ──────────────────────────────────
  renderScanner(onScanCallback) {
    return `
      <div class="qr-container">
        <div class="qr-scanner" id="qr-scanner">
          <div class="qr-scanner-line"></div>
          <div style="position:relative;z-index:1;text-align:center;">
            <i class="fas fa-camera" style="font-size:2rem;color:var(--teal);opacity:0.5;margin-bottom:8px;"></i>
            <p class="text-sm text-muted">Position QR code in frame</p>
          </div>
        </div>
        <button class="btn btn-primary mt-lg" onclick="${onScanCallback}">
          <i class="fas fa-qrcode"></i> Simulate Scan
        </button>
        <p class="text-xs text-muted mt-sm">In production, this would use the device camera</p>
      </div>
    `;
  },

  // ── Show QR Modal ──────────────────────────────────────────
  showQRModal(foodId, foodName) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'qr-modal';
    modal.innerHTML = `
      <div class="modal" style="max-width:380px;">
        <div class="modal-header">
          <h3><i class="fas fa-qrcode" style="color:var(--teal);margin-right:8px;"></i>QR Code</h3>
          <button class="modal-close" onclick="document.getElementById('qr-modal').remove()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          ${this.renderQRCard(foodId, foodName)}
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    this.initQR(foodId, foodName);
  },
};
