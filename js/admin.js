/* ============================================================
   admin.js — Admin Analytics Dashboard
   Smart Food Rescue Network
   ============================================================ */

window.Admin = {
  currentTab: 'overview',

  render() {
    return `
      <div class="top-bar">
        <div>
          <h1>Admin Dashboard</h1>
          <p class="text-sm text-muted">Monitor all donations, verify NGOs, and generate reports</p>
        </div>
        <div class="top-bar-actions">
          ${Notifications.renderBell()}
          <button class="btn btn-secondary btn-sm" onclick="Admin.exportReport()">
            <i class="fas fa-download"></i> Export Report
          </button>
          <button class="btn btn-danger btn-sm" onclick="if(confirm('Reset all data?')){DB.reset();App.init();}">
            <i class="fas fa-undo"></i> Reset Demo
          </button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${this.currentTab === 'overview' ? 'active' : ''}" onclick="Admin.switchTab('overview')">Overview</button>
        <button class="tab ${this.currentTab === 'donations' ? 'active' : ''}" onclick="Admin.switchTab('donations')">All Donations</button>
        <button class="tab ${this.currentTab === 'ngos' ? 'active' : ''}" onclick="Admin.switchTab('ngos')">Verify NGOs</button>
        <button class="tab ${this.currentTab === 'analytics' ? 'active' : ''}" onclick="Admin.switchTab('analytics')">Analytics</button>
      </div>

      <div id="admin-tab-content">
        ${this.renderTab()}
      </div>
    `;
  },

  switchTab(tab) {
    this.currentTab = tab;
    const container = document.getElementById('admin-tab-content');
    if (container) {
      container.innerHTML = this.renderTab();
      this.afterRender();
    }
  },

  renderTab() {
    switch (this.currentTab) {
      case 'overview':   return this.renderOverview();
      case 'donations':  return this.renderDonations();
      case 'ngos':       return this.renderNGOs();
      case 'analytics':  return this.renderAnalytics();
      default: return this.renderOverview();
    }
  },

  renderOverview() {
    const impact = DB.get('impact') || IMPACT_DATA;
    const foods = DB.getAll('foods');
    const active = foods.filter(f => ['available', 'accepted', 'picked_up'].includes(f.status));
    const users = DB.getAll('users');
    const donors = users.filter(u => u.role === 'donor');
    const vols = DB.getAll('volunteers').filter(v => v.availability);

    return `
      <!-- Impact Dashboard (Step 5) -->
      <div class="impact-grid mb-xl stagger">
        <div class="impact-card animate-fade-in">
          <span class="impact-card-emoji">🍽️</span>
          <div class="impact-card-value" id="impact-meals">0</div>
          <div class="impact-card-label">Meals Saved</div>
        </div>
        <div class="impact-card animate-fade-in">
          <span class="impact-card-emoji">🗑️</span>
          <div class="impact-card-value" id="impact-waste">0</div>
          <div class="impact-card-label">Food Waste Prevented <span class="impact-card-unit">kg</span></div>
        </div>
        <div class="impact-card animate-fade-in">
          <span class="impact-card-emoji">🌿</span>
          <div class="impact-card-value" id="impact-co2">0</div>
          <div class="impact-card-label">CO₂ Reduced <span class="impact-card-unit">kg</span></div>
        </div>
        <div class="impact-card animate-fade-in">
          <span class="impact-card-emoji">👨‍👩‍👧‍👦</span>
          <div class="impact-card-value" id="impact-families">0</div>
          <div class="impact-card-label">Families Helped</div>
        </div>
        <div class="impact-card animate-fade-in">
          <span class="impact-card-emoji">🏪</span>
          <div class="impact-card-value" id="impact-restaurants">0</div>
          <div class="impact-card-label">Restaurants Joined</div>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid-4 mb-xl stagger">
        <div class="stat-card teal animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-utensils"></i></div>
            <span class="stat-card-trend up">+15%</span>
          </div>
          <div class="stat-card-value">${foods.length}</div>
          <div class="stat-card-label">Total Donations</div>
        </div>
        <div class="stat-card amber animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-clock"></i></div>
          </div>
          <div class="stat-card-value">${active.length}</div>
          <div class="stat-card-label">Active Now</div>
        </div>
        <div class="stat-card emerald animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-users"></i></div>
          </div>
          <div class="stat-card-value">${donors.length}</div>
          <div class="stat-card-label">Registered Donors</div>
        </div>
        <div class="stat-card violet animate-fade-in">
          <div class="stat-card-header">
            <div class="stat-card-icon"><i class="fas fa-motorcycle"></i></div>
          </div>
          <div class="stat-card-value">${vols.length}</div>
          <div class="stat-card-label">Active Volunteers</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid-2 mb-xl">
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <div class="chart-card-title">Weekly Meals Saved</div>
              <div class="chart-card-subtitle">Trend over last 7 weeks</div>
            </div>
            <span class="ai-badge"><i class="fas fa-chart-line"></i> Trending Up</span>
          </div>
          <div class="chart-container">
            <canvas id="chart-weekly-meals"></canvas>
          </div>
        </div>
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <div class="chart-card-title">Donations by Source</div>
              <div class="chart-card-subtitle">Breakdown by donor type</div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="chart-donor-type"></canvas>
          </div>
        </div>
      </div>

      <!-- Map -->
      <div class="card">
        <h3 class="mb-md">📍 All Donation Locations</h3>
        <div class="map-container map-container-lg" id="admin-map"></div>
      </div>
    `;
  },

  renderDonations() {
    const foods = DB.getAll('foods').sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return `
      <div class="flex-between mb-lg">
        <div class="filter-pills">
          <button class="filter-pill active" onclick="Admin.filterDonations('all', this)">All (${foods.length})</button>
          <button class="filter-pill" onclick="Admin.filterDonations('available', this)">Available</button>
          <button class="filter-pill" onclick="Admin.filterDonations('accepted', this)">Accepted</button>
          <button class="filter-pill" onclick="Admin.filterDonations('picked_up', this)">Picked Up</button>
          <button class="filter-pill" onclick="Admin.filterDonations('delivered', this)">Delivered</button>
        </div>
        <div class="search-bar">
          <i class="fas fa-search"></i>
          <input type="text" placeholder="Search donations..." oninput="Admin.searchDonations(this.value)">
        </div>
      </div>

      <div class="table-container" id="donations-table">
        ${this.renderDonationsTable(foods)}
      </div>
    `;
  },

  renderDonationsTable(foods) {
    return `
      <table>
        <thead>
          <tr>
            <th>Food</th>
            <th>Donor</th>
            <th>Quantity</th>
            <th>Location</th>
            <th>Created</th>
            <th>Expiry</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${foods.map(f => {
            const donor = DB.getById('users', 'id', f.donor_id);
            return `
              <tr>
                <td><span style="margin-right:6px;">${f.photo}</span>${f.food_name}</td>
                <td>${donor?.name || '—'}</td>
                <td>${f.quantity} ${f.unit}</td>
                <td class="text-sm">${f.location?.address || '—'}</td>
                <td class="text-sm">${formatDateTime(f.created_at)}</td>
                <td class="text-sm">${timeRemaining(f.expiry_time)}</td>
                <td>${statusBadge(f.status)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
  },

  filterDonations(status, btn) {
    // Update pill styles
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');

    let foods = DB.getAll('foods').sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    if (status !== 'all') {
      foods = foods.filter(f => f.status === status);
    }
    document.getElementById('donations-table').innerHTML = this.renderDonationsTable(foods);
  },

  searchDonations(query) {
    const q = query.toLowerCase();
    let foods = DB.getAll('foods').sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    if (q) {
      foods = foods.filter(f => {
        const donor = DB.getById('users', 'id', f.donor_id);
        return f.food_name.toLowerCase().includes(q) ||
               (donor?.name || '').toLowerCase().includes(q) ||
               (f.location?.address || '').toLowerCase().includes(q);
      });
    }
    document.getElementById('donations-table').innerHTML = this.renderDonationsTable(foods);
  },

  renderNGOs() {
    const ngos = DB.getAll('ngos');
    const unverified = ngos.filter(n => !n.verified);
    const verified = ngos.filter(n => n.verified);

    return `
      <div class="grid-2">
        <div>
          <div class="card">
            <h3 class="mb-md">⏳ Pending Verification (${unverified.length})</h3>
            ${unverified.length === 0 ? '<p class="text-muted text-sm text-center" style="padding:16px;">All NGOs are verified!</p>' : ''}
            ${unverified.map(n => {
              const ngoUser = DB.getById('users', 'id', n.user_id);
              return `
                <div class="verify-card">
                  <div class="verify-avatar">${ngoUser?.avatar || '🤝'}</div>
                  <div class="verify-info">
                    <div class="verify-name">${n.organization_name}</div>
                    <div class="verify-detail">${n.address} • Capacity: ${n.capacity} meals/day</div>
                  </div>
                  <div class="verify-actions">
                    <button class="btn btn-primary btn-sm" onclick="Admin.verifyNGO('${n.ngo_id}', true)">
                      <i class="fas fa-check"></i> Verify
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="Admin.verifyNGO('${n.ngo_id}', false)">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div>
          <div class="card">
            <h3 class="mb-md">✅ Verified NGOs (${verified.length})</h3>
            ${verified.map(n => {
              const ngoUser = DB.getById('users', 'id', n.user_id);
              return `
                <div class="verify-card">
                  <div class="verify-avatar">${ngoUser?.avatar || '🤝'}</div>
                  <div class="verify-info">
                    <div class="verify-name">${n.organization_name}</div>
                    <div class="verify-detail">${n.address} • Capacity: ${n.capacity} meals/day • 📞 ${n.phone}</div>
                  </div>
                  <span class="badge badge-available"><i class="fas fa-check"></i> Verified</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderAnalytics() {
    const impact = DB.get('impact') || IMPACT_DATA;

    return `
      <div class="grid-2 mb-xl">
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <div class="chart-card-title">Monthly Donation Growth</div>
              <div class="chart-card-subtitle">Donations per month (2026)</div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="chart-monthly"></canvas>
          </div>
        </div>
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <div class="chart-card-title">Environmental Impact</div>
              <div class="chart-card-subtitle">CO₂ reduction & waste prevented (weekly)</div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="chart-environment"></canvas>
          </div>
        </div>
      </div>

      <div class="grid-3 mb-xl">
        <div class="chart-card">
          <div class="chart-card-header">
            <div>
              <div class="chart-card-title">Donation Status</div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="chart-status"></canvas>
          </div>
        </div>
        <div class="chart-card" style="grid-column: span 2;">
          <div class="chart-card-header">
            <div>
              <div class="chart-card-title">Top Donors</div>
              <div class="chart-card-subtitle">By number of donations</div>
            </div>
          </div>
          <div style="padding-top:8px;">
            ${this.renderTopDonors()}
          </div>
        </div>
      </div>
    `;
  },

  renderTopDonors() {
    const foods = DB.getAll('foods');
    const donorMap = {};
    foods.forEach(f => {
      if (!donorMap[f.donor_id]) donorMap[f.donor_id] = { count: 0, meals: 0 };
      donorMap[f.donor_id].count++;
      donorMap[f.donor_id].meals += f.quantity;
    });

    const ranked = Object.entries(donorMap)
      .map(([id, data]) => ({ ...data, donor: DB.getById('users', 'id', id) }))
      .filter(d => d.donor)
      .sort((a, b) => b.meals - a.meals)
      .slice(0, 8);

    const maxMeals = ranked[0]?.meals || 1;

    return ranked.map((d, i) => `
      <div class="flex gap-md mb-md" style="align-items:center;">
        <span class="text-sm text-muted fw-600" style="width:20px;">#${i + 1}</span>
        <span style="font-size:1.2rem;">${d.donor.avatar}</span>
        <div style="flex:1;min-width:0;">
          <div class="flex-between mb-xs">
            <span class="text-sm fw-600">${d.donor.name}</span>
            <span class="text-xs text-muted">${d.meals} meals • ${d.count} donations</span>
          </div>
          <div style="height:6px;background:var(--bg-glass);border-radius:3px;overflow:hidden;">
            <div style="height:100%;width:${(d.meals / maxMeals * 100).toFixed(0)}%;background:var(--gradient-primary);border-radius:3px;transition:width 1s ease;"></div>
          </div>
        </div>
      </div>
    `).join('');
  },

  // ── Actions ────────────────────────────────────────────────
  verifyNGO(ngoId, approved) {
    if (approved) {
      DB.update('ngos', 'ngo_id', ngoId, { verified: true });
      const ngo = DB.getById('ngos', 'ngo_id', ngoId);
      Notifications.success('NGO Verified', `${ngo?.organization_name || 'NGO'} has been verified.`);
      if (ngo) {
        Notifications.addNotification(ngo.user_id, 'verified', 
          'Your NGO is Verified! ✅',
          'Your organization has been verified. You can now accept food donations.'
        );
      }
    } else {
      Notifications.warning('NGO Rejected', 'The NGO verification request has been declined.');
    }
    this.switchTab('ngos');
  },

  exportReport() {
    const impact = DB.get('impact') || IMPACT_DATA;
    const foods = DB.getAll('foods');
    const delivered = foods.filter(f => f.status === 'delivered');

    let csv = 'Food Name,Quantity,Unit,Donor,Location,Status,Created\n';
    foods.forEach(f => {
      const donor = DB.getById('users', 'id', f.donor_id);
      csv += `"${f.food_name}",${f.quantity},"${f.unit}","${donor?.name || ''}","${f.location?.address || ''}","${f.status}","${formatDateTime(f.created_at)}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `food_rescue_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    Notifications.success('Report Exported', 'CSV report has been downloaded.');
  },

  afterRender() {
    Notifications.initClickOutside();
    Notifications.updateBellBadge();
    Charts.setDefaults();

    const impact = DB.get('impact') || IMPACT_DATA;

    if (this.currentTab === 'overview') {
      // Animate impact counters
      setTimeout(() => {
        Charts.animateCounters([
          { id: 'impact-meals', target: impact.totalMealsSaved },
          { id: 'impact-waste', target: impact.foodWastePrevented },
          { id: 'impact-co2', target: impact.co2Reduced },
          { id: 'impact-families', target: impact.familiesHelped },
          { id: 'impact-restaurants', target: impact.restaurantsJoined },
        ]);
      }, 200);

      // Charts
      setTimeout(() => {
        // Weekly meals line chart
        Charts.createLineChart('chart-weekly-meals', impact.weekLabels, [
          {
            label: 'Meals Saved',
            data: impact.weeklyMeals,
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20,184,166,0.1)',
            fill: true,
          },
        ]);

        // Donor type doughnut
        Charts.createDoughnutChart('chart-donor-type',
          impact.donorTypeLabels,
          impact.donorTypeMeals,
          ['#14b8a6', '#f59e0b', '#8b5cf6', '#0ea5e9', '#f43f5e']
        );

        // Admin map
        const foods = DB.getAll('foods');
        const map = Maps.create('admin-map', 13.05, 80.24, 12);
        if (map) {
          foods.forEach(f => {
            if (f.location) {
              const color = f.status === 'available' ? '#10b981' : 
                           f.status === 'accepted' ? '#0ea5e9' :
                           f.status === 'picked_up' ? '#f59e0b' : '#8b5cf6';
              Maps.addMarker(map, f.location.lat, f.location.lng, f.photo || '🍱', color,
                `<div style="color:#0f172a;"><strong>${f.food_name}</strong><br>${f.quantity} ${f.unit}<br>${statusBadge(f.status)}</div>`
              );
            }
          });
        }
      }, 300);
    }

    if (this.currentTab === 'analytics') {
      setTimeout(() => {
        // Monthly bar chart
        Charts.createBarChart('chart-monthly', impact.monthlyLabels, [
          {
            label: 'Donations',
            data: impact.monthlyDonations,
            backgroundColor: 'rgba(20,184,166,0.6)',
            borderColor: '#14b8a6',
            borderWidth: 1,
          },
        ]);

        // Environment line chart
        Charts.createLineChart('chart-environment', impact.weekLabels, [
          {
            label: 'CO₂ Reduced (kg)',
            data: impact.weeklyCO2,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,0.1)',
            fill: true,
          },
          {
            label: 'Waste Prevented (kg)',
            data: impact.weeklyWaste,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245,158,11,0.1)',
            fill: true,
          },
        ]);

        // Status doughnut
        const foods = DB.getAll('foods');
        const statusCounts = {};
        foods.forEach(f => { statusCounts[f.status] = (statusCounts[f.status] || 0) + 1; });
        Charts.createDoughnutChart('chart-status',
          Object.keys(statusCounts).map(s => s.replace('_', ' ')),
          Object.values(statusCounts),
          ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6', '#f43f5e']
        );
      }, 300);
    }
  },
};
