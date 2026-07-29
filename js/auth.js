/* ============================================================
   auth.js — Authentication Module (Login / Register)
   Smart Food Rescue Network
   ============================================================ */

const Auth = {
  currentMode: 'login', // 'login' or 'register'
  selectedRole: 'donor',

  render() {
    return `
      <div class="auth-page" id="auth-page">
        <div class="auth-container">
          <div class="auth-card">
            <div class="auth-header">
              <div class="auth-logo" style="color: white;"><i class="fas fa-link"></i></div>
              <h1>FoodLink</h1>
              <p>Connecting surplus food to those in need</p>
            </div>
            <div id="auth-form-container">
              ${this.currentMode === 'login' ? this.renderLogin() : this.renderRegister()}
            </div>
          </div>
        </div>

        <!-- Floating food emojis background -->
        <div style="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;">
          <span style="position:absolute;top:10%;left:5%;font-size:2rem;opacity:0.08;animation:float 6s ease-in-out infinite;">🍚</span>
          <span style="position:absolute;top:20%;right:10%;font-size:2.5rem;opacity:0.06;animation:float 8s ease-in-out infinite 1s;">🥗</span>
          <span style="position:absolute;bottom:20%;left:15%;font-size:1.8rem;opacity:0.07;animation:float 7s ease-in-out infinite 0.5s;">🍛</span>
          <span style="position:absolute;bottom:30%;right:20%;font-size:2rem;opacity:0.05;animation:float 9s ease-in-out infinite 2s;">🫓</span>
          <span style="position:absolute;top:50%;left:80%;font-size:1.5rem;opacity:0.06;animation:float 7s ease-in-out infinite 1.5s;">🍲</span>
          <span style="position:absolute;top:70%;left:60%;font-size:2rem;opacity:0.05;animation:float 8s ease-in-out infinite 0.8s;">🥪</span>
        </div>
      </div>
    `;
  },

  renderLogin() {
    return `
      <div class="role-selector" id="role-selector">
        <div class="role-option ${this.selectedRole === 'donor' ? 'selected' : ''}" onclick="Auth.selectRole('donor')">
          <div class="role-option-icon">🏪</div>
          <div class="role-option-label">Food Donor</div>
        </div>
        <div class="role-option ${this.selectedRole === 'ngo' ? 'selected' : ''}" onclick="Auth.selectRole('ngo')">
          <div class="role-option-icon">🤝</div>
          <div class="role-option-label">NGO</div>
        </div>
        <div class="role-option ${this.selectedRole === 'volunteer' ? 'selected' : ''}" onclick="Auth.selectRole('volunteer')">
          <div class="role-option-icon">🚴</div>
          <div class="role-option-label">Volunteer</div>
        </div>
        <div class="role-option ${this.selectedRole === 'admin' ? 'selected' : ''}" onclick="Auth.selectRole('admin')">
          <div class="role-option-icon">👑</div>
          <div class="role-option-label">Admin</div>
        </div>
      </div>

      <form onsubmit="Auth.handleLogin(event)">
        <div class="form-group">
          <label class="form-label">Email Address</label>
          <input type="email" class="form-input" id="login-email" placeholder="Enter your email" required>
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" class="form-input" id="login-password" placeholder="Enter your password" required>
        </div>
        <button type="submit" class="btn btn-primary btn-lg w-full">
          <i class="fas fa-sign-in-alt"></i> Sign In
        </button>
      </form>

      <div class="auth-switch">
        Don't have an account? <a href="#" onclick="Auth.switchMode('register'); return false;">Register here</a>
      </div>

      <div style="margin-top: var(--space-lg); padding-top: var(--space-md); border-top: 1px solid var(--border);">
        <p class="text-xs text-muted text-center mb-sm">Quick Login (Demo Accounts):</p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
          <button class="btn btn-secondary btn-sm" onclick="Auth.quickLogin('donor')" style="font-size:0.7rem">🏪 Donor Demo</button>
          <button class="btn btn-secondary btn-sm" onclick="Auth.quickLogin('ngo')" style="font-size:0.7rem">🤝 NGO Demo</button>
          <button class="btn btn-secondary btn-sm" onclick="Auth.quickLogin('volunteer')" style="font-size:0.7rem">🚴 Volunteer Demo</button>
          <button class="btn btn-secondary btn-sm" onclick="Auth.quickLogin('admin')" style="font-size:0.7rem">👑 Admin Demo</button>
        </div>
      </div>
    `;
  },

  renderRegister() {
    return `
      <div class="role-selector" id="role-selector">
        <div class="role-option ${this.selectedRole === 'donor' ? 'selected' : ''}" onclick="Auth.selectRole('donor')">
          <div class="role-option-icon">🏪</div>
          <div class="role-option-label">Food Donor</div>
        </div>
        <div class="role-option ${this.selectedRole === 'ngo' ? 'selected' : ''}" onclick="Auth.selectRole('ngo')">
          <div class="role-option-icon">🤝</div>
          <div class="role-option-label">NGO</div>
        </div>
        <div class="role-option ${this.selectedRole === 'volunteer' ? 'selected' : ''}" onclick="Auth.selectRole('volunteer')">
          <div class="role-option-icon">🚴</div>
          <div class="role-option-label">Volunteer</div>
        </div>
        <div class="role-option ${this.selectedRole === 'admin' ? 'selected' : ''}" onclick="Auth.selectRole('admin')">
          <div class="role-option-icon">👑</div>
          <div class="role-option-label">Admin</div>
        </div>
      </div>

      <form onsubmit="Auth.handleRegister(event)">
        <div class="form-group">
          <label class="form-label">Full Name / Organization Name</label>
          <input type="text" class="form-input" id="reg-name" placeholder="Enter your name" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="reg-email" placeholder="your@email.com" required>
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input type="tel" class="form-input" id="reg-phone" placeholder="98765 43210" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Address / Location</label>
          <input type="text" class="form-input" id="reg-address" placeholder="e.g. Anna Nagar, Chennai" required>
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" class="form-input" id="reg-password" placeholder="Create a password" required minlength="6">
        </div>

        ${this.selectedRole === 'volunteer' ? `
          <div class="form-group">
            <label class="form-label">Vehicle Type</label>
            <select class="form-select" id="reg-vehicle">
              <option value="bicycle">🚲 Bicycle</option>
              <option value="bike" selected>🏍️ Bike / Scooter</option>
              <option value="car">🚗 Car</option>
              <option value="van">🚐 Van</option>
            </select>
          </div>
        ` : ''}

        ${this.selectedRole === 'ngo' ? `
          <div class="form-group">
            <label class="form-label">Daily Capacity (meals)</label>
            <input type="number" class="form-input" id="reg-capacity" placeholder="e.g. 100" required min="1">
          </div>
        ` : ''}

        <button type="submit" class="btn btn-primary btn-lg w-full">
          <i class="fas fa-user-plus"></i> Create Account
        </button>
      </form>

      <div class="auth-switch">
        Already have an account? <a href="#" onclick="Auth.switchMode('login'); return false;">Sign in</a>
      </div>
    `;
  },

  selectRole(role) {
    this.selectedRole = role;
    const container = document.getElementById('auth-form-container');
    if (container) {
      container.innerHTML = this.currentMode === 'login' ? this.renderLogin() : this.renderRegister();
    }
  },

  switchMode(mode) {
    this.currentMode = mode;
    const container = document.getElementById('auth-form-container');
    if (container) {
      container.innerHTML = mode === 'login' ? this.renderLogin() : this.renderRegister();
    }
  },

  handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const users = DB.getAll('users');
    const user = users.find(u => u.email === email && u.password === password && u.role === this.selectedRole);

    if (user) {
      DB.setCurrentUser(user);
      Notifications.success('Welcome back!', `Logged in as ${user.name}`);
      App.init();
    } else {
      Notifications.error('Login Failed', 'Invalid email, password, or role. Try a demo account!');
    }
  },

  handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const address = document.getElementById('reg-address').value;
    const password = document.getElementById('reg-password').value;

    // Check if email exists
    const existing = DB.getAll('users').find(u => u.email === email);
    if (existing) {
      Notifications.error('Registration Failed', 'Email already registered.');
      return;
    }

    const userId = DB.uid('u');
    const avatarMap = { donor: '🏪', ngo: '🤝', volunteer: '🚴', admin: '👑' };

    const newUser = {
      id: userId,
      name,
      role: this.selectedRole,
      phone,
      email,
      location: { lat: 13.05 + (Math.random() - 0.5) * 0.1, lng: 80.23 + (Math.random() - 0.5) * 0.1, address },
      avatar: avatarMap[this.selectedRole],
      password,
    };

    DB.add('users', newUser);

    // Add role-specific records
    if (this.selectedRole === 'ngo') {
      const capacity = document.getElementById('reg-capacity')?.value || 50;
      DB.add('ngos', {
        ngo_id: DB.uid('n'),
        user_id: userId,
        organization_name: name,
        address,
        phone,
        capacity: parseInt(capacity),
        verified: false,
      });
    } else if (this.selectedRole === 'volunteer') {
      const vehicle = document.getElementById('reg-vehicle')?.value || 'bike';
      DB.add('volunteers', {
        volunteer_id: DB.uid('v'),
        user_id: userId,
        name,
        vehicle,
        availability: true,
      });
    }

    DB.setCurrentUser(newUser);
    Notifications.success('Account Created!', `Welcome to FoodLink, ${name}!`);
    App.init();
  },

  quickLogin(role) {
    const roleUserMap = {
      donor: 'u1',
      ngo: 'u13',
      volunteer: 'u18',
      admin: 'u26',
    };
    const user = DB.getById('users', 'id', roleUserMap[role]);
    if (user) {
      DB.setCurrentUser(user);
      Notifications.success('Welcome!', `Logged in as ${user.name} (${role})`);
      App.init();
    }
  },

  logout() {
    DB.logout();
    Notifications.info('Logged Out', 'See you soon!');
    App.init();
  },
};
