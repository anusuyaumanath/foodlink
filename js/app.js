console.log("APP.JS LOADED");
/* ============================================================
   app.js — Main Application Entry Point
   Smart Food Rescue Network
   ============================================================ */

const App = {
  init() {
    DB.init();
   if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light-mode");
}
    Notifications.initClickOutside();
    this.render();
    this.startLiveStats();
     const icon = document.getElementById("themeIcon");
if (icon) {
    icon.className = document.body.classList.contains("light-mode")
        ? "fas fa-moon"
        : "fas fa-sun";
}
  },

  render() {
    const appDiv = document.getElementById('app');
    const currentUser = DB.getCurrentUser();

    if (!currentUser) {
      appDiv.innerHTML = Auth.render();
    } else {
      appDiv.innerHTML = this.renderDashboardLayout(currentUser);
      this.initDashboard();
      this.renderRoleDashboard(currentUser);
    }
  },

  renderDashboardLayout(user) {
    return `
      <div class="app-layout">
        <!-- Sidebar -->
        <aside class="sidebar">
          <div class="sidebar-header">
            <div class="sidebar-logo" style="color: white;"><i class="fas fa-link"></i></div>
            <div class="sidebar-brand">
              <h2>FoodLink</h2>
              <span>App</span>
            </div>
          </div>
          
          <nav class="sidebar-nav">
            <div class="nav-section">
              <div class="nav-section-title">Main</div>
              <div class="nav-item active" onclick="App.renderRoleDashboard(DB.getCurrentUser())">
                <i class="fas fa-home"></i> Dashboard
              </div>
            </div>
            ${this.renderSidebarLinks(user.role)}
          </nav>

          <div class="sidebar-footer">
            <div class="sidebar-avatar">${user.avatar || '👤'}</div>
            <div class="sidebar-user-info">
              <div class="sidebar-user-name">${user.name}</div>
              <div class="sidebar-user-role">${user.role}</div>
            </div>
            <button class="sidebar-logout" onclick="Auth.logout()" title="Logout">
              <i class="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </aside>

        <!-- Main Content Area -->
        <main class="main-content">
         <header class="top-bar">
           <h1>Overview</h1>
         
           <div class="top-bar-actions">
                  <button class="btn btn-secondary btn-sm" onclick="App.toggleTheme()">
                  <i id="themeIcon" class="fas fa-sun"></i>
               </button>
             ${Notifications.renderBell()}
           </div>
         </header>
                   
          <div id="dashboard-content" class="page-content animate animate-fade-in-up">
            <!-- Role-specific content will be injected here -->
          </div>
        </main>
      </div>
    `;
  },

  renderSidebarLinks(role) {
  let links = '';

  if (role === 'donor') {
    links = `
      <div class="nav-item" onclick="Donor.showDonateModal()"><i class="fas fa-plus-circle"></i> Donate Food</div>
      <div class="nav-item" onclick="Donor.switchTab('donations')"><i class="fas fa-history"></i> My Donations</div>
    `;
  } else if (role === 'ngo') {
    links = `
      <div class="nav-item" onclick="NGO.switchTab('available')"><i class="fas fa-search"></i> Find Food</div>
      <div class="nav-item" onclick="NGO.switchTab('accepted')"><i class="fas fa-list-check"></i> Accepted Requests</div>
    `;
  } else if (role === 'volunteer') {
    links = `
      <div class="nav-item" onclick="Volunteer.switchTab('tasks')"><i class="fas fa-tasks"></i> Active Pickups</div>
      <div class="nav-item" onclick="Volunteer.switchTab('history')"><i class="fas fa-route"></i> Delivery History</div>
    `;
  } else if (role === 'admin') {
    links = `
      <div class="nav-item" onclick="Admin.switchTab('users')"><i class="fas fa-users"></i> User Management</div>
      <div class="nav-item" onclick="Admin.switchTab('analytics')"><i class="fas fa-chart-line"></i> Analytics</div>
      <div class="nav-item" onclick="Admin.switchTab('reports')"><i class="fas fa-file-alt"></i> Reports</div>
    `;
  }

  return links;
},

  initDashboard() {
    // Optionally setup charting, maps, or global listeners for the dashboard layout
    if (typeof Charts !== 'undefined' && Charts.init) {
      Charts.init();
    }
  },
   startLiveStats() {
    setInterval(() => {

        let impact = DB.get("impact") || IMPACT_DATA;

        impact.totalMealsSaved += Math.floor(Math.random() * 3);
        impact.foodWastePrevented += Math.floor(Math.random() * 2);
        impact.co2Reduced += Math.floor(Math.random() * 2);
        impact.familiesHelped += Math.floor(Math.random() * 2);

        DB.set("impact", impact);

        if (DB.getCurrentUser()?.role === "admin") {
            Admin.afterRender();
        }

    }, 10000); // every 10 seconds
},
  toggleTheme() {
    document.body.classList.toggle("light-mode");

    const icon = document.getElementById("themeIcon");

    if (document.body.classList.contains("light-mode")) {
        localStorage.setItem("theme", "light");
        if (icon) icon.className = "fas fa-moon";
    } else {
        localStorage.setItem("theme", "dark");
        if (icon) icon.className = "fas fa-sun";
    }
},
  renderRoleDashboard(user) {
    const contentDiv = document.getElementById('dashboard-content');
    if (!contentDiv) return;

    if (user.role === 'donor' && typeof Donor !== 'undefined') {
      contentDiv.classList.remove("animate");
      void contentDiv.offsetWidth;
      contentDiv.classList.add("animate");
      contentDiv.innerHTML = Donor.render();
         Donor.afterRender();
    } else if (user.role === 'ngo' && typeof NGO !== 'undefined') {
      contentDiv.classList.remove("animate");
      void contentDiv.offsetWidth;
      contentDiv.classList.add("animate");
      contentDiv.innerHTML = NGO.render();
         NGO.afterRender();
    } else if (user.role === 'volunteer' && typeof Volunteer !== 'undefined') {
      contentDiv.classList.remove("animate");
      void contentDiv.offsetWidth;
      contentDiv.classList.add("animate");
      contentDiv.innerHTML = Volunteer.render();
         Volunteer.afterRender();
    } else if (user.role === 'admin' && typeof Admin !== 'undefined') {
      contentDiv.classList.remove("animate");
      void contentDiv.offsetWidth;
      contentDiv.classList.add("animate");
      contentDiv.innerHTML = Admin.render();
         Admin.afterRender();
    } else {
      contentDiv.innerHTML = `<div class="card"><p>Welcome to the dashboard, ${user.name}. Your role (${user.role}) specific view is under construction.</p></div>`;
    }
  }
  };

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
