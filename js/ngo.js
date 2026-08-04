/* ============================================================
   ngo.js — NGO Dashboard
   Smart Food Rescue Network
   ============================================================ */

const NGO = {
  currentTab: 'available',

  render() {
    const user = DB.getCurrentUser();
    const ngo = DB.getAll('ngos').find(n => n.user_id === user.id);

    return `
      <div class="top-bar">
        <div>
          <h1>NGO Dashboard</h1>
          <p class="text-sm text-muted">${ngo ? ngo.organization_name : user.name} ${ngo?.verified ? '<span class="badge badge-available" style="margin-left:8px;"><i class="fas fa-check"></i> Verified</span>' : '<span class="badge badge-expired" style="margin-left:8px;">Pending Verification</span>'}</p>
        </div>
        <div class="top-bar-actions">
          ${Notifications.renderBell()}
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${this.currentTab === 'available' ? 'active' : ''}" onclick="NGO.switchTab('available')">Available Food</button>
        <button class="tab ${this.currentTab === 'accepted' ? 'active' : ''}" onclick="NGO.switchTab('accepted')">Accepted</button>
        <button class="tab ${this.currentTab === 'tracking' ? 'active' : ''}" onclick="NGO.switchTab('tracking')">Track Deliveries</button>
        <button class="tab ${this.currentTab === 'history' ? 'active' : ''}" onclick="NGO.switchTab('history')">History</button>
      </div>

      <div id="ngo-tab-content">
        ${this.renderTab()}
      </div>
    `;
  },

  switchTab(tab) {
    this.currentTab = tab;
    const content = document.getElementById('dashboard-content');
    if (content) {
      content.innerHTML = this.render();
      this.afterRender();
    }
  },

  renderTab() {
    switch (this.currentTab) {
      case 'available': return this.renderAvailable();
      case 'accepted':  return this.renderAccepted();
      case 'tracking':  return this.renderTracking();
      case 'history':   return this.renderHistory();
      default: return this.renderAvailable();
    }
  },

  renderAvailable() {
    const user = DB.getCurrentUser();
    const foods = DB.getAll('foods')
      .filter(f => f.status === 'available')
      .map(f => ({
        ...f,
        distance: haversineDistance(user.location.lat, user.location.lng, f.location.lat, f.location.lng),
        donor: DB.getById('users', 'id', f.donor_id),
      }))
      .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

    // AI matching for the nearest food
    const bestMatch = foods.length > 0 ? AI.renderMatchingCard(foods[0]) : '';

    return `
      <div class="grid-2 mb-xl">
        <div>
          <div class="stat-card teal mb-lg">
            <div class="stat-card-header">
              <div class="stat-card-icon"><i class="fas fa-utensils"></i></div>
            </div>
            <div class="stat-card-value">${foods.length}</div>
            <div class="stat-card-label">Available Donations Nearby</div>
          </div>
          ${bestMatch}
        </div>
        <div>
          <div class="card">
            <h3 class="mb-md">📍 Nearby Donations</h3>
            <div class="map-container" id="ngo-map"></div>
          </div>
        </div>
      </div>

      <h3 class="mb-md">🍱 Available Food Donations</h3>
      ${foods.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3>No Available Donations</h3>
          <p class="text-muted">Check back soon for new donations nearby</p>
        </div>
      ` : `
        <div class="stagger">
          ${foods.map(f => `
            <div class="donation-card mb-md animate-fade-in">
              <div class="donation-card-emoji">${f.photo}</div>
              <div class="donation-card-body">
                <div class="donation-card-name">${f.food_name}</div>
                <div class="donation-card-donor">${f.donor?.name || 'Unknown Donor'}</div>
                <div class="donation-card-meta">
                  <span><i class="fas fa-box"></i> ${f.quantity} ${f.unit}</span>
                  <span><i class="fas fa-map-marker-alt"></i> ${f.distance} km away</span>
                  <span><i class="fas fa-clock"></i> ${timeRemaining(f.expiry_time)}</span>
                  <span><i class="fas fa-location-dot"></i> ${f.location.address}</span>
                </div>
              </div>
              <div class="donation-card-actions">
                ${statusBadge(f.status)}
                <button class="btn btn-primary btn-sm" onclick="NGO.acceptDonation('${f.food_id}')">
                  <i class="fas fa-check"></i> Accept
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  },

  renderAccepted() {
    const user = DB.getCurrentUser();
    const ngo = DB.getAll('ngos').find(n => n.user_id === user.id);
    if (!ngo) return '<p class="text-muted">NGO profile not found.</p>';

    const pickups = DB.getAll('pickups').filter(p => p.ngo_id === ngo.ngo_id && p.status !== 'delivered');
    
    if (pickups.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state-icon">📦</div>
          <h3>No Accepted Donations</h3>
          <p class="text-muted">Accept available food donations to see them here</p>
        </div>
      `;
    }

    return `
      <div class="stagger">
        ${pickups.map(p => {
          const food = DB.getById('foods', 'food_id', p.food_id);
          const donor = food ? DB.getById('users', 'id', food.donor_id) : null;
          const volunteer = DB.getAll('volunteers').find(v => v.volunteer_id === p.volunteer_id);
          const volUser = volunteer ? DB.getById('users', 'id', volunteer.user_id) : null;

          return `
            <div class="pickup-card mb-md animate-fade-in">
              <div class="flex-between mb-md">
                <div>
                  <span style="font-size:1.3rem;margin-right:8px;">${food?.photo || '🍱'}</span>
                  <strong>${food?.food_name || 'Unknown'}</strong>
                  <span class="text-sm text-muted" style="margin-left:8px;">${food?.quantity || 0} ${food?.unit || 'meals'}</span>
                </div>
                ${statusBadge(p.status)}
              </div>
              <div class="pickup-route">
                <div class="pickup-point">
                  <div class="pickup-point-label">From</div>
                  <div class="pickup-point-name">${donor?.name || 'Unknown Donor'}</div>
                </div>
                <div class="pickup-arrow"><i class="fas fa-arrow-right"></i></div>
                <div class="pickup-point">
                  <div class="pickup-point-label">Volunteer</div>
                  <div class="pickup-point-name">${volUser?.name || 'Assigning...'}</div>
                </div>
                <div class="pickup-arrow"><i class="fas fa-arrow-right"></i></div>
                <div class="pickup-point">
                  <div class="pickup-point-label">To</div>
                  <div class="pickup-point-name">${ngo.organization_name}</div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  renderTracking() {
    const user = DB.getCurrentUser();
    const ngo = DB.getAll('ngos').find(n => n.user_id === user.id);
    if (!ngo) return '';

    const activePickups = DB.getAll('pickups').filter(p => 
      p.ngo_id === ngo.ngo_id && ['assigned', 'picked_up'].includes(p.status)
    );

    if (activePickups.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state-icon">🚚</div>
          <h3>No Active Deliveries</h3>
          <p class="text-muted">Active deliveries will be tracked here</p>
        </div>
      `;
    }

    return `
      <div class="grid-2">
        <div>
          <h3 class="mb-md">🚚 Active Deliveries</h3>
          ${activePickups.map(p => {
            const food = DB.getById('foods', 'food_id', p.food_id);
            const volunteer = DB.getAll('volunteers').find(v => v.volunteer_id === p.volunteer_id);
            const volUser = volunteer ? DB.getById('users', 'id', volunteer.user_id) : null;

            return `
              <div class="card mb-md">
                <div class="flex-between mb-md">
                  <strong>${food?.photo || '🍱'} ${food?.food_name || 'Food'}</strong>
                  ${statusBadge(p.status)}
                </div>
                <div class="timeline">
                  <div class="timeline-item">
                    <div class="timeline-dot" style="background:var(--emerald);"></div>
                    <div class="timeline-content">
                      <h4>Donation Accepted</h4>
                      <p>Assigned to ${volUser?.name || 'volunteer'}</p>
                    </div>
                  </div>
                  <div class="timeline-item">
                    <div class="timeline-dot ${p.status === 'assigned' ? 'inactive' : ''}"></div>
                    <div class="timeline-content">
                      <h4>Picked Up ${p.status !== 'assigned' ? '✓' : ''}</h4>
                      <p>${p.pickup_time ? formatTime(p.pickup_time) : 'Waiting...'}</p>
                    </div>
                  </div>
                  <div class="timeline-item">
                    <div class="timeline-dot inactive"></div>
                    <div class="timeline-content">
                      <h4>Delivered</h4>
                      <p>Pending</p>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div>
          <div class="card">
            <h3 class="mb-md">📍 Delivery Map</h3>
            <div class="map-container map-container-lg" id="ngo-tracking-map"></div>
          </div>
        </div>
      </div>
    `;
  },

  renderHistory() {
    const user = DB.getCurrentUser();
    const ngo = DB.getAll('ngos').find(n => n.user_id === user.id);
    if (!ngo) return '';

    const deliveredPickups = DB.getAll('pickups')
      .filter(p => p.ngo_id === ngo.ngo_id && p.status === 'delivered')
      .sort((a, b) => new Date(b.delivery_time) - new Date(a.delivery_time));

    if (deliveredPickups.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state-icon">📋</div>
          <h3>No History Yet</h3>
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
              <th>Donor</th>
              <th>Volunteer</th>
              <th>Picked Up</th>
              <th>Delivered</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${deliveredPickups.map(p => {
              const food = DB.getById('foods', 'food_id', p.food_id);
              const donor = food ? DB.getById('users', 'id', food.donor_id) : null;
              const vol = DB.getAll('volunteers').find(v => v.volunteer_id === p.volunteer_id);
              const volUser = vol ? DB.getById('users', 'id', vol.user_id) : null;
              return `
                <tr>
                  <td>${food?.photo || '🍱'} ${food?.food_name || 'Unknown'} (${food?.quantity || 0})</td>
                  <td>${donor?.name || '—'}</td>
                  <td>${volUser?.name || '—'}</td>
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

  // ── Accept Donation ────────────────────────────────────────
  acceptDonation(foodId) {
    const user = DB.getCurrentUser();
    const ngo = DB.getAll('ngos').find(n => n.user_id === user.id);
    if (!ngo) {
      Notifications.error('Error', 'NGO profile not found.');
      return;
    }

    // Update food status
    DB.update('foods', 'food_id', foodId, { status: 'accepted' });

    // Find available volunteer
    const food = DB.getById('foods', 'food_id', foodId);
     const volunteers = DB.getAll("volunteers").filter(v => v.availability);

let assignedVol = null;

if (volunteers.length && food) {
    assignedVol = volunteers
        .map(v => {
            const u = DB.getById("users", "id", v.user_id);

            return {
                volunteer: v,
                distance: haversineDistance(
                    food.location.lat,
                    food.location.lng,
                    u.location.lat,
                    u.location.lng
                )
            };
        })
        .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))[0].volunteer;
}
    // Create pickup
    const pickup = {
      pickup_id: DB.uid('p'),
      food_id: foodId,
      ngo_id: ngo.ngo_id,
      volunteer_id: assignedVol ? assignedVol.volunteer_id : null,
      pickup_time: null,
      delivery_time: null,
      status: 'assigned',
    };
    DB.add('pickups', pickup);

    // Notify donor
    if (food) {
      Notifications.addNotification(food.donor_id, 'accepted',
        'Donation Accepted!',
        `${ngo.organization_name} accepted your ${food.food_name} donation.`
      );
    }

    // Notify volunteer
    if (assignedVol) {
      const donor = food ? DB.getById('users', 'id', food.donor_id) : null;
      Notifications.addNotification(assignedVol.user_id, 'pickup_task',
        'New Pickup Task!',
        `Pick up ${food?.food_name || 'food'} from ${donor?.name || 'donor'} → Deliver to ${ngo.organization_name}`
      );
    }

    Notifications.success('Donation Accepted!', `${food?.food_name || 'Food'} will be picked up soon.`);
    
    // Refresh
    const container = document.getElementById('ngo-tab-content');
    if (container) {
      container.innerHTML = this.renderTab();
      this.afterRender();
    }
  },

  afterRender() {
    Notifications.initClickOutside();
    Notifications.updateBellBadge();

    const user = DB.getCurrentUser();

    if (this.currentTab === 'available') {
      setTimeout(() => {
        const foods = DB.getAll('foods').filter(f => f.status === 'available');
        Maps.showDonationsMap('ngo-map', foods, user.location);
      }, 200);
    }

    if (this.currentTab === 'tracking') {
      setTimeout(() => {
        const ngo = DB.getAll('ngos').find(n => n.user_id === user.id);
        const activePickups = DB.getAll('pickups').filter(p =>
          p.ngo_id === ngo?.ngo_id && ['assigned', 'picked_up'].includes(p.status)
        );
        const stops = [{ lat: user.location.lat, lng: user.location.lng, emoji: '🏠', name: ngo?.organization_name || 'NGO', address: user.location.address }];
        activePickups.forEach(p => {
          const food = DB.getById('foods', 'food_id', p.food_id);
          if (food?.location) {
            const donor = DB.getById('users', 'id', food.donor_id);
            stops.push({ lat: food.location.lat, lng: food.location.lng, emoji: food.photo || '🍱', name: donor?.name || 'Donor', address: food.location.address });
          }
        });
        Maps.showRouteMap('ngo-tracking-map', stops);
      }, 200);
    }
  },
};
