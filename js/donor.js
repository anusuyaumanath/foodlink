/* ============================================================
   donor.js — Donor Dashboard
   Smart Food Rescue Network
   ============================================================ */

const Donor = {
  currentTab: 'dashboard',

  render() {
    const user = DB.getCurrentUser();
    return `
      <div class="top-bar">
        <div>
          <h1>Donor Dashboard</h1>
          <p class="text-sm text-muted">Welcome back, ${user.name}</p>
        </div>
        <div class="top-bar-actions">
          ${Notifications.renderBell()}
          <button class="btn btn-primary" onclick="Donor.showDonateModal()">
            <i class="fas fa-plus"></i> Donate Food
          </button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${this.currentTab === 'dashboard' ? 'active' : ''}" onclick="Donor.switchTab('dashboard')">Dashboard</button>
        <button class="tab ${this.currentTab === 'donations' ? 'active' : ''}" onclick="Donor.switchTab('donations')">My Donations</button>
        <button class="tab ${this.currentTab === 'history' ? 'active' : ''}" onclick="Donor.switchTab('history')">History</button>
      </div>

      <div id="donor-tab-content">
        ${this.renderTab()}
      </div>
    `;
  },

  switchTab(tab) {
    this.currentTab = tab;
    const container = document.getElementById('donor-tab-content');
    if (container) {
      container.innerHTML = this.renderTab();
      //this.afterRender();
    }
  },

  renderTab() {
    switch (this.currentTab) {
      case 'dashboard': return this.renderDashboard();
      case 'donations': return this.renderDonations();
      case 'history':   return this.renderHistory();
      default: return this.renderDashboard();
    }
  },

  renderDashboard() {
    const user = DB.getCurrentUser();
    const foods = DB.getAll('foods').filter(f => f.donor_id === user.id);
    const active = foods.filter(f => ['available', 'accepted', 'picked_up'].includes(f.status));
    const delivered = foods.filter(f => f.status === 'delivered');
    const totalQuantity = delivered.reduce((sum, f) => sum + f.quantity, 0);

    return `
      <div class="grid-4 stagger mb-xl">
        <div class="stat-card teal animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-utensils"></i></div>
            <span class="stat-card-trend up">+12%</span>
          </div>
          <div class="stat-card-value" id="counter-total">${foods.length}</div>
          <div class="stat-card-label">Total Donations</div>
        </div>
        <div class="stat-card emerald animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-clock"></i></div>
          </div>
          <div class="stat-card-value">${active.length}</div>
          <div class="stat-card-label">Active Donations</div>
        </div>
        <div class="stat-card violet animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-check-circle"></i></div>
          </div>
          <div class="stat-card-value" id="counter-delivered">${delivered.length}</div>
          <div class="stat-card-label">Delivered</div>
        </div>
        <div class="stat-card amber animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-bowl-food"></i></div>
          </div>
          <div class="stat-card-value" id="counter-meals">${totalQuantity}</div>
          <div class="stat-card-label">Meals Donated</div>
        </div>
      </div>

      <div class="grid-2">
        <div>
          ${AI.renderPredictionCard(user.id)}

          <div class="card mt-lg">
            <h3 class="mb-md">📍 Your Location</h3>
            <div class="map-container" id="donor-map"></div>
          </div>
        </div>

        <div>
          <div class="card">
            <h3 class="mb-md">🕐 Recent Activity</h3>
            ${active.length > 0 ? active.slice(0, 4).map(f => `
              <div class="donation-card mb-md" style="padding:12px;">
                <div class="donation-card-emoji" style="width:40px;height:40px;font-size:1.3rem;">${f.photo}</div>
                <div class="donation-card-body">
                  <div class="donation-card-name" style="font-size:0.875rem;">${f.food_name}</div>
                  <div class="donation-card-meta">
                    <span><i class="fas fa-box"></i> ${f.quantity} ${f.unit}</span>
                    <span><i class="fas fa-clock"></i> ${timeRemaining(f.expiry_time)}</span>
                  </div>
                </div>
                <div>${statusBadge(f.status)}</div>
              </div>
            `).join('') : '<p class="text-muted text-sm text-center" style="padding:24px;">No active donations. Click "Donate Food" to get started!</p>'}
          </div>
        </div>
      </div>
    `;
  },

  renderDonations() {
    const user = DB.getCurrentUser();
    const foods = DB.getAll('foods')
      .filter(f => f.donor_id === user.id && ['available', 'accepted', 'picked_up'].includes(f.status));

    if (foods.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state-icon">🍽️</div>
          <h3>No Active Donations</h3>
          <p class="text-muted">Click "Donate Food" to add surplus food</p>
        </div>
      `;
    }

    return `
      <div class="stagger">
        ${foods.map(f => `
          <div class="donation-card mb-md animate-fade-in">
            <div class="donation-card-emoji">${f.photo}</div>
            <div class="donation-card-body">
              <div class="donation-card-name">${f.food_name}</div>
              <div class="donation-card-donor">Added ${timeAgo(f.created_at)}</div>
              <div class="donation-card-meta">
                <span><i class="fas fa-box"></i> ${f.quantity} ${f.unit}</span>
                <span><i class="fas fa-clock"></i> Pickup before ${formatTime(f.expiry_time)}</span>
                <span><i class="fas fa-map-marker-alt"></i> ${f.location.address}</span>
              </div>
            </div>
            <div class="donation-card-actions">
              ${statusBadge(f.status)}
              <button class="btn btn-secondary btn-sm" onclick="QRModule.showQRModal('${f.food_id}', '${f.food_name}')">
                <i class="fas fa-qrcode"></i> QR
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderHistory() {
    const user = DB.getCurrentUser();
    const foods = DB.getAll('foods')
      .filter(f => f.donor_id === user.id && f.status === 'delivered')
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    if (foods.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state-icon">📋</div>
          <h3>No Delivery History Yet</h3>
          <p class="text-muted">Completed donations will appear here</p>
        </div>
      `;
    }

    return `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Food</th>
              <th>Quantity</th>
              <th>Date</th>
              <th>Status</th>
              <th>QR</th>
            </tr>
          </thead>
          <tbody>
            ${foods.map(f => `
              <tr>
                <td><span style="margin-right:8px;">${f.photo}</span>${f.food_name}</td>
                <td>${f.quantity} ${f.unit}</td>
                <td>${formatDate(f.created_at)}</td>
                <td>${statusBadge(f.status)}</td>
                <td><button class="btn btn-ghost btn-sm" onclick="QRModule.showQRModal('${f.food_id}', '${f.food_name}')"><i class="fas fa-qrcode"></i></button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  // ── Donate Food Modal ──────────────────────────────────────
  showDonateModal() {
    const user = DB.getCurrentUser();
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'donate-modal';
    modal.innerHTML = `
      <div class="modal" style="max-width:560px;">
        <div class="modal-header">
          <h3><i class="fas fa-hand-holding-heart" style="color:var(--teal);margin-right:8px;"></i>Donate Food</h3>
          <button class="modal-close" onclick="document.getElementById('donate-modal').remove()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form onsubmit="Donor.handleDonate(event)">
            <div class="form-group">
              <label class="form-label">Food Name</label>
              <input type="text" class="form-input" id="donate-name" placeholder="e.g. Veg Biryani" required>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Quantity</label>
                <input type="number" class="form-input" id="donate-quantity" placeholder="e.g. 40" required min="1">
              </div>
              <div class="form-group">
                <label class="form-label">Unit</label>
                <select class="form-select" id="donate-unit">
                  <option value="meals">Meals</option>
                  <option value="pieces">Pieces</option>
                  <option value="kg">Kilograms</option>
                  <option value="bowls">Bowls</option>
                  <option value="packets">Packets</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Prepared Time</label>
                <input type="time" class="form-input" id="donate-prepared" required>
              </div>
              <div class="form-group">
                <label class="form-label">Pickup Before</label>
                <input type="time" class="form-input" id="donate-expiry" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Pickup Location</label>
              <input type="text" class="form-input" id="donate-location" value="${user.location.address}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Photo (optional)</label>
              <div style="border:2px dashed var(--border);border-radius:var(--radius-md);padding:24px;text-align:center;cursor:pointer;" onclick="document.getElementById('donate-photo').click()">
                <i class="fas fa-camera" style="font-size:1.5rem;color:var(--text-muted);margin-bottom:8px;display:block;"></i>
                <p class="text-sm text-muted">Click to upload food photo</p>
                <input type="file" id="donate-photo" accept="image/*" style="display:none;">
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full">
              <i class="fas fa-heart"></i> Donate Food
            </button>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  },

  handleDonate(e) {
    e.preventDefault();
    const user = DB.getCurrentUser();
    const name = document.getElementById('donate-name').value;
    const quantity = parseInt(document.getElementById('donate-quantity').value);
    const unit = document.getElementById('donate-unit').value;
    const location = document.getElementById('donate-location').value;

    const now = new Date();
    const prepTime = document.getElementById('donate-prepared').value;
    const expTime = document.getElementById('donate-expiry').value;
    const [ph, pm] = prepTime.split(':');
    const [eh, em] = expTime.split(':');
    const prepared = new Date(now); prepared.setHours(parseInt(ph), parseInt(pm), 0);
    const expiry = new Date(now); expiry.setHours(parseInt(eh), parseInt(em), 0);
    if (expiry < now) expiry.setDate(expiry.getDate() + 1);

    const food = {
      food_id: DB.uid('f'),
      donor_id: user.id,
      food_name: name,
      quantity,
      unit,
      prepared_time: prepared.toISOString(),
      expiry_time: expiry.toISOString(),
      status: 'available',
      photo: getFoodEmoji(name),
      location: { lat: user.location.lat, lng: user.location.lng, address: location },
      created_at: new Date().toISOString(),
    };

    DB.add('foods', food);

    // Notify nearby NGOs
    const ngos = DB.getAll('ngos');
    ngos.forEach(ngo => {
      const ngoUser = DB.getById('users', 'id', ngo.user_id);
      if (ngoUser) {
        const dist = haversineDistance(user.location.lat, user.location.lng, ngoUser.location.lat, ngoUser.location.lng);
        Notifications.addNotification(ngo.user_id, 'new_food',
          `${quantity} ${unit} Available!`,
          `${user.name} donated ${name}. ${dist} km away. Pickup before ${formatTime(expiry.toISOString())}.`
        );
      }
    });

    // Close modal and refresh
    document.getElementById('donate-modal')?.remove();
    Notifications.success('Food Donated!', `${name} (${quantity} ${unit}) is now available for pickup.`);
    
    // Refresh the view
    const content = document.getElementById('donor-tab-content');
    if (content) {
      content.innerHTML = this.renderTab();
      this.afterRender();
    }
  },

  afterRender() {
    Notifications.initClickOutside();
    Notifications.updateBellBadge();

    // Initialize map if on dashboard tab
    if (this.currentTab === 'dashboard') {
      const user = DB.getCurrentUser();
      setTimeout(() => {
        const map = Maps.create('donor-map', user.location.lat, user.location.lng, 14);
        if (map) {
          Maps.addMarker(map, user.location.lat, user.location.lng, user.avatar, '#14b8a6',
            `<div style="color:#0f172a;"><strong>${user.name}</strong><br>${user.location.address}</div>`
          );
        }
      }, 200);

      Charts.animateCounters([
        { id: 'counter-total', target: parseInt(document.getElementById('counter-total')?.textContent || 0) },
        { id: 'counter-delivered', target: parseInt(document.getElementById('counter-delivered')?.textContent || 0) },
        { id: 'counter-meals', target: parseInt(document.getElementById('counter-meals')?.textContent || 0) },
      ]);
    }
  },
};
