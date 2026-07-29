/* ============================================================
   maps.js — Leaflet Map Integration
   Smart Food Rescue Network
   ============================================================ */

const Maps = {
  instances: {},

  // ── Create a map ───────────────────────────────────────────
  create(containerId, centerLat = 13.0827, centerLng = 80.2707, zoom = 12) {
    // Destroy existing map on same container
    if (this.instances[containerId]) {
      this.instances[containerId].remove();
      delete this.instances[containerId];
    }

    const container = document.getElementById(containerId);
    if (!container) return null;

    const map = L.map(containerId, {
      scrollWheelZoom: true,
      zoomControl: true,
    }).setView([centerLat, centerLng], zoom);

    // Dark-themed tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    this.instances[containerId] = map;
    
    // Fix map rendering issues
    setTimeout(() => map.invalidateSize(), 100);
    setTimeout(() => map.invalidateSize(), 500);
    
    return map;
  },

  // ── Custom Markers ─────────────────────────────────────────
  createMarkerIcon(emoji, color = '#14b8a6') {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: ${color};
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.1rem;
        border: 2px solid rgba(255,255,255,0.3);
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      ">${emoji}</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -20],
    });
  },

  // ── Add marker ─────────────────────────────────────────────
  addMarker(map, lat, lng, emoji, color, popupHtml) {
    const icon = this.createMarkerIcon(emoji, color);
    const marker = L.marker([lat, lng], { icon }).addTo(map);
    if (popupHtml) {
      marker.bindPopup(popupHtml, {
        className: 'dark-popup',
        maxWidth: 250,
      });
    }
    return marker;
  },

  // ── Draw route line ────────────────────────────────────────
  drawRoute(map, points, color = '#14b8a6') {
    const latlngs = points.map(p => [p.lat, p.lng]);
    const polyline = L.polyline(latlngs, {
      color,
      weight: 3,
      opacity: 0.8,
      dashArray: '8, 8',
    }).addTo(map);
    map.fitBounds(polyline.getBounds(), { padding: [40, 40] });
    return polyline;
  },

  // ── Show food donations on map ─────────────────────────────
  showDonationsMap(containerId, foods, userLocation) {
    const map = this.create(containerId);
    if (!map) return;

    // User location marker
    if (userLocation) {
      this.addMarker(map, userLocation.lat, userLocation.lng, '📍', '#f43f5e',
        `<div style="color:#0f172a;"><strong>Your Location</strong><br>${userLocation.address}</div>`
      );
    }

    // Food donation markers
    foods.forEach(food => {
      if (food.location) {
        const donor = DB.getById('users', 'id', food.donor_id);
        const distance = userLocation 
          ? haversineDistance(userLocation.lat, userLocation.lng, food.location.lat, food.location.lng) 
          : '—';
        
        this.addMarker(map, food.location.lat, food.location.lng, food.photo || '🍱', '#14b8a6',
          `<div style="color:#0f172a;">
            <strong>${food.food_name}</strong><br>
            ${food.quantity} ${food.unit}<br>
            ${donor ? donor.name : 'Unknown Donor'}<br>
            <small>📏 ${distance} km away</small>
          </div>`
        );
      }
    });

    return map;
  },

  // ── Show route on map ──────────────────────────────────────
  showRouteMap(containerId, stops) {
    const map = this.create(containerId);
    if (!map) return;

    const colors = ['#14b8a6', '#f59e0b', '#8b5cf6', '#f43f5e', '#0ea5e9'];
    stops.forEach((stop, i) => {
      this.addMarker(map, stop.lat, stop.lng, stop.emoji || `${i + 1}️⃣`, colors[i % colors.length],
        `<div style="color:#0f172a;"><strong>Stop ${i + 1}</strong><br>${stop.name}<br>${stop.address}</div>`
      );
    });

    if (stops.length > 1) {
      this.drawRoute(map, stops);
    }

    return map;
  },

  // ── Destroy map ────────────────────────────────────────────
  destroy(containerId) {
    if (this.instances[containerId]) {
      this.instances[containerId].remove();
      delete this.instances[containerId];
    }
  },
};
