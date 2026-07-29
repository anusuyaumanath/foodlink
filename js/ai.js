/* ============================================================
   ai.js — AI Features Module
   Smart Food Rescue Network
   
   1. Demand Prediction
   2. Smart NGO Matching
   3. Route Optimization
   ============================================================ */

const AI = {
  // ══════════════════════════════════════════════════════════
  // FEATURE 1: Demand Prediction
  // Analyzes historical donation patterns to predict future demand
  // ══════════════════════════════════════════════════════════

  predictDemand(donorId) {
    const foods = DB.getAll('foods').filter(f => f.donor_id === donorId);
    if (foods.length < 2) {
      return { predicted: false, message: 'Not enough data to predict' };
    }

    // Analyze patterns
    const quantities = foods.map(f => f.quantity);
    const avgQuantity = quantities.reduce((a, b) => a + b, 0) / quantities.length;
    
    // Day-of-week analysis
    const today = new Date().getDay();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayFoods = foods.filter(f => new Date(f.created_at).getDay() === today);
    const dayAvg = todayFoods.length > 0 
      ? todayFoods.reduce((a, f) => a + f.quantity, 0) / todayFoods.length 
      : avgQuantity;

    // Find most common food
    const foodCounts = {};
    foods.forEach(f => {
      foodCounts[f.food_name] = (foodCounts[f.food_name] || 0) + 1;
    });
    const mostCommon = Object.entries(foodCounts).sort((a, b) => b[1] - a[1])[0];

    // Trend: is donation quantity increasing?
    const recentAvg = quantities.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, quantities.length);
    const trend = recentAvg > avgQuantity ? 'increasing' : recentAvg < avgQuantity ? 'decreasing' : 'stable';
    const trendPercent = Math.abs(((recentAvg - avgQuantity) / avgQuantity) * 100).toFixed(0);

    const predicted = Math.round(dayAvg * (1 + (Math.random() * 0.2 - 0.1)));

    return {
      predicted: true,
      expectedQuantity: predicted,
      avgQuantity: Math.round(avgQuantity),
      dayOfWeek: dayNames[today],
      mostCommonFood: mostCommon ? mostCommon[0] : 'Various',
      trend,
      trendPercent,
      totalDonations: foods.length,
      confidence: Math.min(95, 60 + foods.length * 3),
    };
  },

  renderPredictionCard(donorId) {
    const pred = this.predictDemand(donorId);
    if (!pred.predicted) {
      return `
        <div class="ai-card">
          <div class="ai-card-title"><i class="fas fa-brain"></i> AI Demand Prediction</div>
          <div class="ai-card-body text-muted">${pred.message}</div>
        </div>
      `;
    }

    const trendIcon = pred.trend === 'increasing' ? '📈' : pred.trend === 'decreasing' ? '📉' : '➡️';
    const trendColor = pred.trend === 'increasing' ? 'var(--emerald-light)' : pred.trend === 'decreasing' ? 'var(--rose-light)' : 'var(--text-secondary)';

    return `
      <div class="ai-card">
        <div class="ai-card-title"><i class="fas fa-brain"></i> AI Demand Prediction</div>
        <div class="ai-card-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px;">
            <div>
              <div class="text-xs text-muted">Expected Today (${pred.dayOfWeek})</div>
              <div style="font-size:1.5rem;font-weight:800;color:var(--teal-light);">${pred.expectedQuantity} <span class="text-sm" style="font-weight:400;">meals</span></div>
            </div>
            <div>
              <div class="text-xs text-muted">Average Donation</div>
              <div style="font-size:1.5rem;font-weight:800;">${pred.avgQuantity} <span class="text-sm" style="font-weight:400;">meals</span></div>
            </div>
            <div>
              <div class="text-xs text-muted">Trend</div>
              <div style="color:${trendColor};font-weight:600;">${trendIcon} ${pred.trend} (${pred.trendPercent}%)</div>
            </div>
            <div>
              <div class="text-xs text-muted">Most Donated</div>
              <div class="fw-600">${getFoodEmoji(pred.mostCommonFood)} ${pred.mostCommonFood}</div>
            </div>
          </div>
          <div style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;">
            <span class="ai-badge"><i class="fas fa-robot"></i> AI Confidence: ${pred.confidence}%</span>
            <span class="text-xs text-muted">${pred.totalDonations} past donations analyzed</span>
          </div>
        </div>
      </div>
    `;
  },

  // ══════════════════════════════════════════════════════════
  // FEATURE 2: Smart NGO Matching
  // Scores and ranks NGOs based on multiple factors
  // ══════════════════════════════════════════════════════════

  matchNGOs(food) {
    const ngos = DB.getAll('ngos');
    const volunteers = DB.getAll('volunteers');

    const scored = ngos.map(ngo => {
      const ngoUser = DB.getById('users', 'id', ngo.user_id);
      if (!ngoUser) return null;

      // Distance score (closer = better, max 30 points)
      const distance = parseFloat(haversineDistance(
        food.location.lat, food.location.lng,
        ngoUser.location.lat, ngoUser.location.lng
      ));
      const distanceScore = Math.max(0, 30 - (distance * 5));

      // Capacity score (more capacity = better, max 25 points)
      const capacityScore = Math.min(25, (ngo.capacity / food.quantity) * 15);

      // Available volunteers nearby (max 20 points)
      const nearbyVolunteers = volunteers.filter(v => {
        if (!v.availability) return false;
        const vUser = DB.getById('users', 'id', v.user_id);
        if (!vUser) return false;
        const vDist = parseFloat(haversineDistance(
          food.location.lat, food.location.lng,
          vUser.location.lat, vUser.location.lng
        ));
        return vDist < 5;
      });
      const volunteerScore = Math.min(20, nearbyVolunteers.length * 5);

      // Urgency score (less time = higher priority, max 15 points)
      const hoursLeft = (new Date(food.expiry_time) - new Date()) / 3600000;
      const urgencyScore = hoursLeft < 1 ? 15 : hoursLeft < 3 ? 10 : hoursLeft < 6 ? 5 : 2;

      // Verification bonus (10 points)
      const verifiedScore = ngo.verified ? 10 : 0;

      const totalScore = Math.round(distanceScore + capacityScore + volunteerScore + urgencyScore + verifiedScore);

      return {
        ...ngo,
        ngoUser,
        distance: distance.toFixed(1),
        distanceScore: Math.round(distanceScore),
        capacityScore: Math.round(capacityScore),
        volunteerScore: Math.round(volunteerScore),
        urgencyScore: Math.round(urgencyScore),
        verifiedScore,
        totalScore,
        nearbyVolunteers: nearbyVolunteers.length,
        estimatedTime: Math.max(5, Math.round(distance * 4)),
      };
    }).filter(Boolean);

    return scored.sort((a, b) => b.totalScore - a.totalScore);
  },

  renderMatchingCard(food) {
    const matches = this.matchNGOs(food);
    if (matches.length === 0) {
      return '<div class="ai-card"><div class="ai-card-body text-muted">No NGOs available</div></div>';
    }

    const best = matches[0];
    return `
      <div class="ai-card">
        <div class="ai-card-title"><i class="fas fa-brain"></i> AI Smart NGO Matching</div>
        <div class="ai-card-body">
          <div style="background:var(--bg-glass);border-radius:var(--radius-md);padding:12px;margin:8px 0;">
            <div class="flex-between mb-sm">
              <span class="fw-600">${best.ngoUser.avatar} ${best.organization_name}</span>
              <span class="ai-badge">Best Match</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;font-size:0.775rem;">
              <div><span class="text-muted">Distance:</span><br><strong>${best.distance} km</strong></div>
              <div><span class="text-muted">ETA:</span><br><strong>${best.estimatedTime} min</strong></div>
              <div><span class="text-muted">Score:</span><br><strong style="color:var(--teal-light);">${best.totalScore}/100</strong></div>
            </div>
          </div>
          
          ${matches.length > 1 ? `
            <div class="text-xs text-muted mt-md mb-sm">Other Options:</div>
            ${matches.slice(1, 3).map((m, i) => `
              <div class="flex-between" style="padding:6px 0;border-top:1px solid var(--border);">
                <span class="text-sm">${m.ngoUser.avatar} ${m.organization_name}</span>
                <span class="text-xs text-muted">${m.distance} km • Score: ${m.totalScore}</span>
              </div>
            `).join('')}
          ` : ''}
          
          <div style="margin-top:8px;">
            <span class="ai-badge"><i class="fas fa-robot"></i> Multi-factor Scoring</span>
          </div>
        </div>
      </div>
    `;
  },

  // ══════════════════════════════════════════════════════════
  // FEATURE 3: Route Optimization
  // Nearest-neighbor algorithm for multi-stop routes
  // ══════════════════════════════════════════════════════════

  optimizeRoute(volunteerLocation, stops) {
    if (stops.length <= 1) return stops;

    // Nearest neighbor algorithm
    const optimized = [];
    const remaining = [...stops];
    let current = volunteerLocation;

    while (remaining.length > 0) {
      let nearestIdx = 0;
      let nearestDist = Infinity;

      remaining.forEach((stop, i) => {
        const dist = parseFloat(haversineDistance(current.lat, current.lng, stop.lat, stop.lng));
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestIdx = i;
        }
      });

      optimized.push({ ...remaining[nearestIdx], distanceFromPrev: nearestDist.toFixed(1) });
      current = remaining[nearestIdx];
      remaining.splice(nearestIdx, 1);
    }

    // Calculate totals
    const totalDistance = optimized.reduce((sum, s) => sum + parseFloat(s.distanceFromPrev), 0);
    const estimatedTime = Math.round(totalDistance * 3.5); // ~3.5 min per km in city

    return {
      route: optimized,
      totalDistance: totalDistance.toFixed(1),
      estimatedTime,
      stopCount: optimized.length,
    };
  },

  renderRouteCard(volunteerUser, pickups) {
    if (pickups.length === 0) {
      return '';
    }

    const stops = pickups.map(p => {
      const food = DB.getById('foods', 'food_id', p.food_id);
      const donor = food ? DB.getById('users', 'id', food.donor_id) : null;
      return {
        lat: food?.location?.lat || 13.05,
        lng: food?.location?.lng || 80.23,
        name: donor?.name || 'Unknown',
        address: food?.location?.address || '',
        emoji: food?.photo || '🍱',
        foodName: food?.food_name || 'Food',
      };
    });

    const result = this.optimizeRoute(volunteerUser.location, stops);

    return `
      <div class="ai-card">
        <div class="ai-card-title"><i class="fas fa-route"></i> AI Route Optimization</div>
        <div class="ai-card-body">
          <div style="display:flex;gap:12px;margin:8px 0;">
            <div style="text-align:center;flex:1;">
              <div class="text-xs text-muted">Total Distance</div>
              <div style="font-size:1.3rem;font-weight:800;color:var(--teal-light);">${result.totalDistance} km</div>
            </div>
            <div style="text-align:center;flex:1;">
              <div class="text-xs text-muted">Est. Time</div>
              <div style="font-size:1.3rem;font-weight:800;color:var(--amber-light);">${result.estimatedTime} min</div>
            </div>
            <div style="text-align:center;flex:1;">
              <div class="text-xs text-muted">Stops</div>
              <div style="font-size:1.3rem;font-weight:800;color:var(--violet-light);">${result.stopCount}</div>
            </div>
          </div>

          <div class="timeline mt-md">
            <div class="timeline-item">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <h4>📍 Start: Your Location</h4>
                <p>${volunteerUser.location.address}</p>
              </div>
            </div>
            ${result.route.map((stop, i) => `
              <div class="timeline-item">
                <div class="timeline-dot" style="background:var(--amber);"></div>
                <div class="timeline-content">
                  <h4>${stop.emoji} Stop ${i + 1}: ${stop.name}</h4>
                  <p>${stop.address} • ${stop.distanceFromPrev} km</p>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="margin-top:8px;">
            <span class="ai-badge"><i class="fas fa-robot"></i> Nearest Neighbor Algorithm</span>
          </div>
        </div>
      </div>
    `;
  },
};
