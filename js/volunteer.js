/* ============================================================
   volunteer.js — Volunteer Pickup Screen
   Smart Food Rescue Network
   ============================================================ */

const Volunteer = {
  currentTab: 'tasks',

  render() {
    const user = DB.getCurrentUser();
    const vol = DB.getAll('volunteers').find(v => v.user_id === user.id);

    return `
      <div class="top-bar">
        <div>
          <h1>Volunteer Dashboard</h1>
          <p class="text-sm text-muted">${user.name} • ${vol ? this.vehicleIcon(vol.vehicle) + ' ' + vol.vehicle : ''} • ${vol?.availability ? '<span style="color:var(--emerald-light);">● Available</span>' : '<span style="color:var(--rose-light);">● Offline</span>'}</p>
        </div>
        <div class="top-bar-actions">
          ${Notifications.renderBell()}
          <button class="btn ${vol?.availability ? 'btn-danger' : 'btn-primary'} btn-sm" onclick="Volunteer.toggleAvailability()">
            ${vol?.availability ? '<i class="fas fa-toggle-on"></i> Go Offline' : '<i class="fas fa-toggle-off"></i> Go Online'}
          </button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${this.currentTab === 'tasks' ? 'active' : ''}" onclick="Volunteer.switchTab('tasks')">Active Tasks</button>
        <button class="tab ${this.currentTab === 'scanner' ? 'active' : ''}" onclick="Volunteer.switchTab('scanner')">QR Scanner</button>
        <button class="tab ${this.currentTab === 'route' ? 'active' : ''}" onclick="Volunteer.switchTab('route')">Route Map</button>
        <button class="tab ${this.currentTab === 'history' ? 'active' : ''}" onclick="Volunteer.switchTab('history')">History</button>
      </div>

      <div id="vol-tab-content">
        ${this.renderTab()}
      </div>
    `;
  },

  vehicleIcon(v) {
    const m = { bicycle: '🚲', bike: '🏍️', car: '🚗', van: '🚐' };
    return m[v] || '🚗';
  },

  switchTab(tab) {
    this.currentTab = tab;
    const container = document.getElementById('vol-tab-content');
    if (container) {
      container.innerHTML = this.renderTab();
      this.afterRender();
    }
  },

  renderTab() {
    switch (this.currentTab) {
      case 'tasks':   return this.renderTasks();
      case 'scanner': return this.renderScanner();
      case 'route':   return this.renderRoute();
      case 'history': return this.renderHistory();
      default: return this.renderTasks();
    }
  },

  renderTasks() {
    const user = DB.getCurrentUser();
    const vol = DB.getAll('volunteers').find(v => v.user_id === user.id);
    if (!vol) return '<p class="text-muted">Volunteer profile not found.</p>';

    const pickups = DB.getAll('pickups').filter(p =>
      p.volunteer_id === vol.volunteer_id && p.status !== 'delivered'
    );

    // Stats
    const allPickups = DB.getAll('pickups').filter(p => p.volunteer_id === vol.volunteer_id);
    const completed = allPickups.filter(p => p.status === 'delivered').length;

    return `
      <div class="grid-3 mb-xl stagger">
        <div class="stat-card teal animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-tasks"></i></div>
          </div>
          <div class="stat-card-value">${pickups.length}</div>
          <div class="stat-card-label">Active Tasks</div>
        </div>
        <div class="stat-card emerald animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-check-double"></i></div>
          </div>
          <div class="stat-card-value">${completed}</div>
          <div class="stat-card-label">Completed</div>
        </div>
        <div class="stat-card amber animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-road"></i></div>
          </div>
          <div class="stat-card-value">${(completed * 2.3).toFixed(0)}</div>
          <div class="stat-card-label">Km Traveled</div>
        </div>
      </div>

      ${pickups.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">📋</div>
          <h3>No Active Tasks</h3>
          <p class="text-muted">New pickup tasks will appear here when NGOs accept donations</p>
        </div>
      ` : `
        <h3 class="mb-md">📦 Your Pickup Tasks</h3>
        <div class="stagger">
          ${pickups.map(p => {
            const food = DB.getById('foods', 'food_id', p.food_id);
            const donor = food ? DB.getById('users', 'id', food.donor_id) : null;
            const ngo = DB.getAll('ngos').find(n => n.ngo_id === p.ngo_id);

            return `
              <div class="pickup-card mb-md animate-fade-in">
                <div class="flex-between mb-md">
                  <div class="flex gap-md" style="align-items:center;">
                    <span style="font-size:1.5rem;">${food?.photo || '🍱'}</span>
                    <div>
                      <strong>${food?.food_name || 'Food'}</strong>
                      <p class="text-sm text-muted">${food?.quantity || 0} ${food?.unit || 'meals'}</p>
                    </div>
                  </div>
                  ${statusBadge(p.status)}
                </div>

                <div class="pickup-route">
                  <div class="pickup-point">
                    <div class="pickup-point-label">Pickup From</div>
                    <div class="pickup-point-name">${donor?.name || 'Donor'}</div>
                    <div class="text-xs text-muted">${food?.location?.address || ''}</div>
                  </div>
                  <div class="pickup-arrow"><i class="fas fa-chevron-right"></i></div>
                  <div class="pickup-point">
                    <div class="pickup-point-label">Deliver To</div>
                    <div class="pickup-point-name">${ngo?.organization_name || 'NGO'}</div>
                    <div class="text-xs text-muted">${ngo?.address || ''}</div>
                  </div>
                </div>

                <div class="flex gap-sm mt-md" style="justify-content:flex-end;">
                  ${p.status === 'assigned' ? `
                    <button class="btn btn-secondary btn-sm" onclick="QRModule.showQRModal('${p.food_id}', '${food?.food_name || 'Food'}')">
                      <i class="fas fa-qrcode"></i> View QR
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="Volunteer.confirmPickup('${p.pickup_id}')">
                      <i class="fas fa-box"></i> Confirm Pickup
                    </button>
                  ` : p.status === 'picked_up' ? `
                    <button class="btn btn-secondary btn-sm" onclick="QRModule.showQRModal('${p.food_id}', '${food?.food_name || 'Food'}')">
                      <i class="fas fa-qrcode"></i> Scan QR
                    </button>
                    <button class="btn btn-accent btn-sm" onclick="Volunteer.confirmDelivery('${p.pickup_id}')">
                      <i class="fas fa-check-circle"></i> Confirm Delivery
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  },

  renderScanner() {
    return `
      <div class="grid-2">
        <div class="card">
          <h3 class="mb-lg"><i class="fas fa-qrcode" style="color:var(--teal);"></i> QR Code Scanner</h3>
          ${QRModule.renderScanner("Volunteer.simulateScan()")}
        </div>
        <div>
          <div class="card mb-lg">
            <h3 class="mb-md">📋 How QR Tracking Works</h3>
            <div class="timeline">
              <div class="timeline-item">
                <div class="timeline-dot" style="background:var(--emerald);"></div>
                <div class="timeline-content">
                  <h4>Step 1: Arrive at Donor</h4>
                  <p>Go to the donor's location</p>
                </div>
              </div>
              <div class="timeline-item">
                <div class="timeline-dot" style="background:var(--teal);"></div>
                <div class="timeline-content">
                  <h4>Step 2: Scan QR Code</h4>
                  <p>Scan the QR code on the food package</p>
                </div>
              </div>
              <div class="timeline-item">
                <div class="timeline-dot" style="background:var(--amber);"></div>
                <div class="timeline-content">
                  <h4>Step 3: Status → "Picked Up"</h4>
                  <p>Food is marked as picked up, preventing fake pickups</p>
                </div>
              </div>
              <div class="timeline-item">
                <div class="timeline-dot" style="background:var(--violet);"></div>
                <div class="timeline-content">
                  <h4>Step 4: Deliver & Scan Again</h4>
                  <p>Scan at NGO to confirm delivery. Status → "Delivered"</p>
                </div>
              </div>
            </div>
          </div>

          <div class="ai-card">
            <div class="ai-card-title"><i class="fas fa-shield-alt"></i> Anti-Fraud Protection</div>
            <div class="ai-card-body">
              <p class="text-sm">QR code scanning ensures <strong>verified pickups and deliveries</strong>. Each scan is timestamped and geotagged, preventing fake delivery claims.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderRoute() {
    const user = DB.getCurrentUser();
    const vol = DB.getAll('volunteers').find(v => v.user_id === user.id);
    if (!vol) return '';

    const pickups = DB.getAll('pickups').filter(p =>
      p.volunteer_id === vol.volunteer_id && p.status !== 'delivered'
    );

    return `
      <div class="grid-2">
        <div>
          ${AI.renderRouteCard(user, pickups)}
        </div>
        <div class="card">
          <h3 class="mb-md">🗺️ Optimized Route Map</h3>
          <div class="map-container map-container-lg" id="vol-route-map"></div>
        </div>
      </div>
    `;
  },

  renderHistory() {
    const user = DB.getCurrentUser();
    const vol = DB.getAll('volunteers').find(v => v.user_id === user.id);
    if (!vol) return '';

    const delivered = DB.getAll('pickups')
      .filter(p => p.volunteer_id === vol.volunteer_id && p.status === 'delivered')
      .sort((a, b) => new Date(b.delivery_time) - new Date(a.delivery_time));

    if (delivered.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state-icon">📋</div>
          <h3>No Deliveries Yet</h3>
          <p class="text-muted">Completed deliveries will appear here</p>
        </div>
      `;
    }

    return `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Food</th>
              <th>From</th>
              <th>To</th>
              <th>Picked Up</th>
              <th>Delivered</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${delivered.map(p => {
              const food = DB.getById('foods', 'food_id', p.food_id);
              const donor = food ? DB.getById('users', 'id', food.donor_id) : null;
              const ngo = DB.getAll('ngos').find(n => n.ngo_id === p.ngo_id);
              return `
                <tr>
                  <td>${food?.photo || '🍱'} ${food?.food_name || 'Unknown'}</td>
                  <td>${donor?.name || '—'}</td>
                  <td>${ngo?.organization_name || '—'}</td>
                  <td>${formatDateTime(p.pickup_time)}</td>
                  <td>${formatDateTime(p.delivery_time)}</td>
                  <td>${statusBadge(p.status)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  // ── Actions ────────────────────────────────────────────────
  confirmPickup(pickupId) {
    DB.update('pickups', 'pickup_id', pickupId, {
      status: 'picked_up',
      pickup_time: new Date().toISOString(),
    });

    const pickup = DB.getById('pickups', 'pickup_id', pickupId);
    if (pickup) {
      DB.update('foods', 'food_id', pickup.food_id, { status: 'picked_up' });
      
      // Notify NGO
      const ngo = DB.getAll('ngos').find(n => n.ngo_id === pickup.ngo_id);
      if (ngo) {
        const food = DB.getById('foods', 'food_id', pickup.food_id);
        Notifications.addNotification(ngo.user_id, 'pickup_update',
          'Food Picked Up!',
          `${food?.food_name || 'Food'} has been picked up and is on its way.`
        );
      }
    }

    Notifications.success('Picked Up!', 'Food has been collected. Deliver to the NGO and scan again.');
    this.switchTab('tasks');
  },

  confirmDelivery(pickupId) {
    DB.update('pickups', 'pickup_id', pickupId, {
      status: 'delivered',
      delivery_time: new Date().toISOString(),
    });

    const pickup = DB.getById('pickups', 'pickup_id', pickupId);
    if (pickup) {
      DB.update('foods', 'food_id', pickup.food_id, { status: 'delivered' });

      // Update impact data
      const food = DB.getById('foods', 'food_id', pickup.food_id);
      if (food) {
        const impact = DB.get('impact');
        if (impact) {
          impact.totalMealsSaved += food.quantity;
          impact.foodWastePrevented += Math.round(food.quantity * 0.35);
          impact.co2Reduced += Math.round(food.quantity * 0.56);
          impact.familiesHelped += Math.round(food.quantity / 3.5);
          DB.set('impact', impact);
        }
      }

      // Notify NGO
      const ngo = DB.getAll('ngos').find(n => n.ngo_id === pickup.ngo_id);
      if (ngo) {
        Notifications.addNotification(ngo.user_id, 'delivered',
          'Food Delivered! ✅',
          `${food?.food_name || 'Food'} has been successfully delivered.`
        );
      }

      // Notify donor
      if (food) {
        Notifications.addNotification(food.donor_id, 'delivered',
          'Donation Delivered! 🎉',
          `Your ${food.food_name} donation has reached those in need!`
        );
      }
    }

    Notifications.success('Delivered! 🎉', 'Food has been successfully delivered to the NGO.');
    this.switchTab('tasks');
  },

  toggleAvailability() {
    const user = DB.getCurrentUser();
    const vol = DB.getAll('volunteers').find(v => v.user_id === user.id);
    if (vol) {
      DB.update('volunteers', 'volunteer_id', vol.volunteer_id, {
        availability: !vol.availability,
      });
      Notifications.info(
        vol.availability ? 'Gone Offline' : 'Now Available',
        vol.availability ? 'You won\'t receive new tasks' : 'You\'ll receive pickup tasks'
      );
      App.renderRoleDashboard(DB.getCurrentUser());
    }
  },

  simulateScan() {
    const user = DB.getCurrentUser();
    const vol = DB.getAll('volunteers').find(v => v.user_id === user.id);
    if (!vol) return;

    const pickups = DB.getAll('pickups').filter(p =>
      p.volunteer_id === vol.volunteer_id && p.status !== 'delivered'
    );

    if (pickups.length === 0) {
      Notifications.warning('No Active Tasks', 'No active pickup tasks to scan for.');
      return;
    }

    const p = pickups[0];
    if (p.status === 'assigned') {
      this.confirmPickup(p.pickup_id);
    } else if (p.status === 'picked_up') {
      this.confirmDelivery(p.pickup_id);
    }
  },

  afterRender() {
    Notifications.initClickOutside();
    Notifications.updateBellBadge();

    if (this.currentTab === 'route') {
      const user = DB.getCurrentUser();
      const vol = DB.getAll('volunteers').find(v => v.user_id === user.id);
      if (!vol) return;

      const pickups = DB.getAll('pickups').filter(p =>
        p.volunteer_id === vol.volunteer_id && p.status !== 'delivered'
      );

      setTimeout(() => {
        const stops = [{ lat: user.location.lat, lng: user.location.lng, emoji: '📍', name: 'Your Location', address: user.location.address }];
        pickups.forEach(p => {
          const food = DB.getById('foods', 'food_id', p.food_id);
          if (food?.location) {
            const donor = DB.getById('users', 'id', food.donor_id);
            stops.push({
              lat: food.location.lat, lng: food.location.lng,
              emoji: food.photo || '🍱',
              name: donor?.name || 'Donor',
              address: food.location.address,
            });
          }
          const ngo = DB.getAll('ngos').find(n => n.ngo_id === p.ngo_id);
          const ngoUser = ngo ? DB.getById('users', 'id', ngo.user_id) : null;
          if (ngoUser?.location) {
            stops.push({
              lat: ngoUser.location.lat, lng: ngoUser.location.lng,
              emoji: '🏠',
              name: ngo.organization_name,
              address: ngo.address,
            });
          }
        });
        Maps.showRouteMap('vol-route-map', stops);
      }, 200);
    }
  },
};
