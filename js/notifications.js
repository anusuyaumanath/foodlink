/* ============================================================
   notifications.js — Toast & In-App Notification System
   Smart Food Rescue Network
   ============================================================ */

const Notifications = {
  // ── Toast Notifications ────────────────────────────────────
  showToast(type, title, message, duration = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      info: 'fa-info-circle',
      warning: 'fa-exclamation-triangle',
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i class="fas ${icons[type] || icons.info} toast-icon"></i>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.classList.add('toast-out'); setTimeout(() => this.parentElement.remove(), 300);">
        <i class="fas fa-times"></i>
      </button>
    `;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  },

  success(title, message) { this.showToast('success', title, message); },
  error(title, message)   { this.showToast('error', title, message); },
  info(title, message)    { this.showToast('info', title, message); },
  warning(title, message) { this.showToast('warning', title, message); },

  // ── In-App Notifications ───────────────────────────────────
  getUnreadCount() {
    const user = DB.getCurrentUser();
    if (!user) return 0;
    const all = DB.getAll('notifications');
    return all.filter(n => n.user_id === user.id && !n.read).length;
  },

  getUserNotifications() {
    const user = DB.getCurrentUser();
    if (!user) return [];
    return DB.getAll('notifications')
      .filter(n => n.user_id === user.id)
      .sort((a, b) => new Date(b.time) - new Date(a.time));
  },

  markAllRead() {
    const user = DB.getCurrentUser();
    if (!user) return;
    const all = DB.getAll('notifications');
    all.forEach(n => {
      if (n.user_id === user.id) n.read = true;
    });
    DB.set('notifications', all);
    this.updateBellBadge();
  },

  addNotification(userId, type, title, message) {
    const notif = {
      id: DB.uid('notif'),
      user_id: userId,
      type,
      title,
      message,
      time: new Date().toISOString(),
      read: false,
    };
    DB.add('notifications', notif);
    
    // If this notification is for the current user, show a toast
    const currentUser = DB.getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      this.info(title, message);
      this.updateBellBadge();
    }
    return notif;
  },

  updateBellBadge() {
    const badge = document.getElementById('notif-badge');
    if (badge) {
      const count = this.getUnreadCount();
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  },

  renderBell() {
    const count = this.getUnreadCount();
    return `
      <div class="notif-bell" id="notif-bell" onclick="Notifications.toggleDropdown()">
        <button class="btn btn-icon btn-secondary">
          <i class="fas fa-bell"></i>
        </button>
        <span class="notif-count" id="notif-badge" style="display: ${count > 0 ? 'flex' : 'none'}">${count}</span>
        <div class="notif-dropdown" id="notif-dropdown">
          <div class="notif-dropdown-header">
            <h4>Notifications</h4>
            <button class="btn btn-ghost btn-sm" onclick="Notifications.markAllRead(); Notifications.renderDropdownItems();">Mark all read</button>
          </div>
          <div id="notif-dropdown-items"></div>
        </div>
      </div>
    `;
  },

  toggleDropdown() {
    const dd = document.getElementById('notif-dropdown');
    if (dd) {
      dd.classList.toggle('show');
      if (dd.classList.contains('show')) {
        this.renderDropdownItems();
      }
    }
  },

  renderDropdownItems() {
    const container = document.getElementById('notif-dropdown-items');
    if (!container) return;
    const notifs = this.getUserNotifications().slice(0, 8);
    if (notifs.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 24px;">
          <p class="text-muted text-sm">No notifications yet</p>
        </div>
      `;
      return;
    }
    container.innerHTML = notifs.map(n => `
      <div class="notif-item ${n.read ? '' : 'unread'}">
        <div class="notif-item-title">${n.title}</div>
        <div class="notif-item-msg">${n.message}</div>
        <div class="notif-item-time">${timeAgo(n.time)}</div>
      </div>
    `).join('');
  },

  // Close dropdown when clicking outside
  initClickOutside() {
    document.addEventListener('click', (e) => {
      const bell = document.getElementById('notif-bell');
      const dd = document.getElementById('notif-dropdown');
      if (bell && dd && !bell.contains(e.target)) {
        dd.classList.remove('show');
      }
    });
  },
};
