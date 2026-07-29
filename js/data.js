/* ============================================================
   data.js — Seed Data, Constants & localStorage Helpers
   Smart Food Rescue Network
   ============================================================ */

// ── Status Enums ──────────────────────────────────────────────
const FOOD_STATUS = {
  AVAILABLE: 'available',
  ACCEPTED: 'accepted',
  PICKED_UP: 'picked_up',
  DELIVERED: 'delivered',
  EXPIRED: 'expired',
};

const PICKUP_STATUS = {
  ASSIGNED: 'assigned',
  PICKED_UP: 'picked_up',
  IN_TRANSIT: 'in_transit',
  DELIVERED: 'delivered',
};

const ROLES = {
  DONOR: 'donor',
  NGO: 'ngo',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin',
};

const VEHICLE_TYPES = ['bicycle', 'bike', 'car', 'van'];

const FOOD_EMOJIS = {
  'Veg Biryani': '🍚',
  'Sambar Rice': '🍛',
  'Chapati': '🫓',
  'Idli Sambar': '🥟',
  'Dosa': '🥞',
  'Curd Rice': '🍚',
  'Poori Masala': '🫓',
  'Pongal': '🍲',
  'Lemon Rice': '🍋',
  'Fried Rice': '🍜',
  'Pasta': '🍝',
  'Sandwich': '🥪',
  'Fruit Salad': '🥗',
  'Dal Rice': '🍛',
  'Pulao': '🍚',
  'Paneer Butter Masala': '🧈',
  'Mixed Vegetables': '🥦',
  'Roti Sabzi': '🫓',
  'Upma': '🍲',
  'Bread Rolls': '🍞',
  'default': '🍱',
};

// ── Seed: Users ───────────────────────────────────────────────
const SEED_USERS = [
  // Donors (Restaurants / Hotels / Hostels / Supermarkets / Marriage Halls)
  { id: 'u1',  name: 'Hotel Saravana Bhavan',    role: 'donor',     phone: '9876543201', email: 'saravana@example.com',   location: { lat: 13.0858, lng: 80.2101, address: 'Anna Nagar, Chennai' },          avatar: '🏨', password: 'demo123' },
  { id: 'u2',  name: 'Adyar Ananda Bhavan',      role: 'donor',     phone: '9876543202', email: 'a2b@example.com',        location: { lat: 13.0067, lng: 80.2573, address: 'Adyar, Chennai' },               avatar: '🍽️', password: 'demo123' },
  { id: 'u3',  name: 'Taj Coromandel',            role: 'donor',     phone: '9876543203', email: 'taj@example.com',        location: { lat: 13.0605, lng: 80.2496, address: 'Nungambakkam, Chennai' },        avatar: '🏰', password: 'demo123' },
  { id: 'u4',  name: 'ITC Grand Chola',           role: 'donor',     phone: '9876543204', email: 'itc@example.com',        location: { lat: 13.0107, lng: 80.2206, address: 'Guindy, Chennai' },              avatar: '🏛️', password: 'demo123' },
  { id: 'u5',  name: 'VIT Hostel Mess',           role: 'donor',     phone: '9876543205', email: 'vit@example.com',        location: { lat: 12.9692, lng: 79.1559, address: 'VIT Vellore' },                 avatar: '🎓', password: 'demo123' },
  { id: 'u6',  name: 'SRM Hostel Canteen',        role: 'donor',     phone: '9876543206', email: 'srm@example.com',        location: { lat: 12.8231, lng: 80.0442, address: 'SRM Nagar, Kattankulathur' },   avatar: '🎓', password: 'demo123' },
  { id: 'u7',  name: 'Reliance Fresh',            role: 'donor',     phone: '9876543207', email: 'reliance@example.com',   location: { lat: 13.0474, lng: 80.2090, address: 'Vadapalani, Chennai' },         avatar: '🛒', password: 'demo123' },
  { id: 'u8',  name: 'Spencer\'s Supermarket',    role: 'donor',     phone: '9876543208', email: 'spencers@example.com',   location: { lat: 13.0627, lng: 80.2784, address: 'Anna Salai, Chennai' },         avatar: '🏬', password: 'demo123' },
  { id: 'u9',  name: 'Sangeetha Restaurant',      role: 'donor',     phone: '9876543209', email: 'sangeetha@example.com',  location: { lat: 13.0339, lng: 80.2677, address: 'Mylapore, Chennai' },           avatar: '🍛', password: 'demo123' },
  { id: 'u10', name: 'Vasanta Bhavan',             role: 'donor',     phone: '9876543210', email: 'vasanta@example.com',    location: { lat: 13.0418, lng: 80.2341, address: 'T. Nagar, Chennai' },           avatar: '🍲', password: 'demo123' },
  { id: 'u11', name: 'Grand Marriage Hall',        role: 'donor',     phone: '9876543211', email: 'grandhall@example.com',  location: { lat: 13.0700, lng: 80.2200, address: 'Koyambedu, Chennai' },          avatar: '💒', password: 'demo123' },
  { id: 'u12', name: 'Murugan Idli Shop',          role: 'donor',     phone: '9876543212', email: 'murugan@example.com',    location: { lat: 13.0478, lng: 80.2494, address: 'Ashok Nagar, Chennai' },        avatar: '🥟', password: 'demo123' },

  // NGOs
  { id: 'u13', name: 'Helping Hands Foundation',  role: 'ngo',       phone: '9876543213', email: 'helping@example.com',    location: { lat: 13.0674, lng: 80.2376, address: 'Aminjikarai, Chennai' },        avatar: '🤝', password: 'demo123' },
  { id: 'u14', name: 'Food For All Trust',        role: 'ngo',       phone: '9876543214', email: 'foodforall@example.com', location: { lat: 13.0475, lng: 80.2090, address: 'Vadapalani, Chennai' },         avatar: '🍽️', password: 'demo123' },
  { id: 'u15', name: 'No Hunger India',           role: 'ngo',       phone: '9876543215', email: 'nohunger@example.com',   location: { lat: 13.0300, lng: 80.2550, address: 'Saidapet, Chennai' },           avatar: '🇮🇳', password: 'demo123' },
  { id: 'u16', name: 'Robin Hood Army Chennai',   role: 'ngo',       phone: '9876543216', email: 'rha@example.com',        location: { lat: 13.0827, lng: 80.2707, address: 'George Town, Chennai' },        avatar: '🏹', password: 'demo123' },
  { id: 'u17', name: 'Annalakshmi Foundation',    role: 'ngo',       phone: '9876543217', email: 'anna@example.com',       location: { lat: 13.0100, lng: 80.2300, address: 'Guindy, Chennai' },             avatar: '🙏', password: 'demo123' },

  // Volunteers
  { id: 'u18', name: 'Karthik R',                 role: 'volunteer', phone: '9876543218', email: 'karthik@example.com',    location: { lat: 13.0700, lng: 80.2350, address: 'Anna Nagar West, Chennai' },    avatar: '🚴', password: 'demo123' },
  { id: 'u19', name: 'Priya S',                   role: 'volunteer', phone: '9876543219', email: 'priya@example.com',      location: { lat: 13.0500, lng: 80.2200, address: 'Ashok Nagar, Chennai' },        avatar: '🏍️', password: 'demo123' },
  { id: 'u20', name: 'Arun Kumar',                role: 'volunteer', phone: '9876543220', email: 'arun@example.com',       location: { lat: 13.0350, lng: 80.2600, address: 'Mylapore, Chennai' },           avatar: '🚗', password: 'demo123' },
  { id: 'u21', name: 'Meena V',                   role: 'volunteer', phone: '9876543221', email: 'meena@example.com',      location: { lat: 13.0100, lng: 80.2150, address: 'Guindy, Chennai' },             avatar: '🛵', password: 'demo123' },
  { id: 'u22', name: 'Ravi Shankar',              role: 'volunteer', phone: '9876543222', email: 'ravi@example.com',       location: { lat: 13.0600, lng: 80.2700, address: 'Egmore, Chennai' },             avatar: '🚴', password: 'demo123' },
  { id: 'u23', name: 'Divya P',                   role: 'volunteer', phone: '9876543223', email: 'divya@example.com',      location: { lat: 13.0450, lng: 80.2400, address: 'Kodambakkam, Chennai' },        avatar: '🏍️', password: 'demo123' },
  { id: 'u24', name: 'Suresh M',                  role: 'volunteer', phone: '9876543224', email: 'suresh@example.com',     location: { lat: 13.0900, lng: 80.2100, address: 'Mogappair, Chennai' },          avatar: '🚗', password: 'demo123' },
  { id: 'u25', name: 'Lakshmi N',                 role: 'volunteer', phone: '9876543225', email: 'lakshmi@example.com',    location: { lat: 13.0200, lng: 80.2450, address: 'West Mambalam, Chennai' },     avatar: '🛵', password: 'demo123' },

  // Admin
  { id: 'u26', name: 'Admin User',                role: 'admin',     phone: '9876543226', email: 'admin@foodlink.in',    location: { lat: 13.0827, lng: 80.2707, address: 'Chennai, TN' },                avatar: '👑', password: 'admin123' },
];

// ── Seed: NGO Details ─────────────────────────────────────────
const SEED_NGOS = [
  { ngo_id: 'n1', user_id: 'u13', organization_name: 'Helping Hands Foundation',  address: 'Aminjikarai, Chennai',  phone: '9876543213', capacity: 120, verified: true },
  { ngo_id: 'n2', user_id: 'u14', organization_name: 'Food For All Trust',        address: 'Vadapalani, Chennai',   phone: '9876543214', capacity: 80,  verified: true },
  { ngo_id: 'n3', user_id: 'u15', organization_name: 'No Hunger India',           address: 'Saidapet, Chennai',     phone: '9876543215', capacity: 200, verified: true },
  { ngo_id: 'n4', user_id: 'u16', organization_name: 'Robin Hood Army Chennai',   address: 'George Town, Chennai',  phone: '9876543216', capacity: 150, verified: false },
  { ngo_id: 'n5', user_id: 'u17', organization_name: 'Annalakshmi Foundation',    address: 'Guindy, Chennai',       phone: '9876543217', capacity: 100, verified: true },
];

// ── Seed: Volunteer Details ───────────────────────────────────
const SEED_VOLUNTEERS = [
  { volunteer_id: 'v1', user_id: 'u18', name: 'Karthik R',     vehicle: 'bike',    availability: true },
  { volunteer_id: 'v2', user_id: 'u19', name: 'Priya S',       vehicle: 'bike',    availability: true },
  { volunteer_id: 'v3', user_id: 'u20', name: 'Arun Kumar',    vehicle: 'car',     availability: true },
  { volunteer_id: 'v4', user_id: 'u21', name: 'Meena V',       vehicle: 'bike',    availability: false },
  { volunteer_id: 'v5', user_id: 'u22', name: 'Ravi Shankar',  vehicle: 'bicycle', availability: true },
  { volunteer_id: 'v6', user_id: 'u23', name: 'Divya P',       vehicle: 'bike',    availability: true },
  { volunteer_id: 'v7', user_id: 'u24', name: 'Suresh M',      vehicle: 'car',     availability: false },
  { volunteer_id: 'v8', user_id: 'u25', name: 'Lakshmi N',     vehicle: 'bike',    availability: true },
];

// ── Helper: Generate past dates ───────────────────────────────
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function hoursFromNow(n) {
  const d = new Date();
  d.setHours(d.getHours() + n);
  return d.toISOString();
}

// ── Seed: Food Donations ──────────────────────────────────────
const SEED_FOODS = [
  // Currently available
  { food_id: 'f1',  donor_id: 'u1',  food_name: 'Veg Biryani',           quantity: 40, unit: 'meals', prepared_time: hoursFromNow(-2), expiry_time: hoursFromNow(4),  status: 'available', photo: '🍚', location: { lat: 13.0858, lng: 80.2101, address: 'Anna Nagar, Chennai' },      created_at: hoursFromNow(-1) },
  { food_id: 'f2',  donor_id: 'u2',  food_name: 'Idli Sambar',           quantity: 60, unit: 'meals', prepared_time: hoursFromNow(-1), expiry_time: hoursFromNow(5),  status: 'available', photo: '🥟', location: { lat: 13.0067, lng: 80.2573, address: 'Adyar, Chennai' },           created_at: hoursFromNow(-0.5) },
  { food_id: 'f3',  donor_id: 'u3',  food_name: 'Paneer Butter Masala',  quantity: 25, unit: 'meals', prepared_time: hoursFromNow(-3), expiry_time: hoursFromNow(3),  status: 'available', photo: '🧈', location: { lat: 13.0605, lng: 80.2496, address: 'Nungambakkam, Chennai' },    created_at: hoursFromNow(-2) },
  { food_id: 'f4',  donor_id: 'u7',  food_name: 'Bread Rolls',           quantity: 100,unit: 'pieces',prepared_time: hoursFromNow(-4), expiry_time: hoursFromNow(6),  status: 'available', photo: '🍞', location: { lat: 13.0474, lng: 80.2090, address: 'Vadapalani, Chennai' },      created_at: hoursFromNow(-3) },
  { food_id: 'f5',  donor_id: 'u9',  food_name: 'Sambar Rice',           quantity: 35, unit: 'meals', prepared_time: hoursFromNow(-1), expiry_time: hoursFromNow(4),  status: 'available', photo: '🍛', location: { lat: 13.0339, lng: 80.2677, address: 'Mylapore, Chennai' },        created_at: hoursFromNow(-0.5) },
  { food_id: 'f6',  donor_id: 'u11', food_name: 'Mixed Vegetables',      quantity: 80, unit: 'meals', prepared_time: hoursFromNow(-2), expiry_time: hoursFromNow(3),  status: 'available', photo: '🥦', location: { lat: 13.0700, lng: 80.2200, address: 'Koyambedu, Chennai' },       created_at: hoursFromNow(-1) },

  // Accepted (in progress)
  { food_id: 'f7',  donor_id: 'u10', food_name: 'Chapati',               quantity: 50, unit: 'pieces',prepared_time: hoursFromNow(-3), expiry_time: hoursFromNow(2),  status: 'accepted',  photo: '🫓', location: { lat: 13.0418, lng: 80.2341, address: 'T. Nagar, Chennai' },        created_at: hoursFromNow(-2) },
  { food_id: 'f8',  donor_id: 'u12', food_name: 'Dosa',                  quantity: 30, unit: 'meals', prepared_time: hoursFromNow(-2), expiry_time: hoursFromNow(3),  status: 'accepted',  photo: '🥞', location: { lat: 13.0478, lng: 80.2494, address: 'Ashok Nagar, Chennai' },    created_at: hoursFromNow(-1.5) },

  // Picked up (in transit)
  { food_id: 'f9',  donor_id: 'u4',  food_name: 'Fried Rice',            quantity: 45, unit: 'meals', prepared_time: hoursFromNow(-4), expiry_time: hoursFromNow(1),  status: 'picked_up', photo: '🍜', location: { lat: 13.0107, lng: 80.2206, address: 'Guindy, Chennai' },          created_at: hoursFromNow(-3) },

  // Delivered (past)
  { food_id: 'f10', donor_id: 'u1',  food_name: 'Curd Rice',             quantity: 55, unit: 'meals', prepared_time: daysAgo(1), expiry_time: daysAgo(0.5), status: 'delivered', photo: '🍚', location: { lat: 13.0858, lng: 80.2101, address: 'Anna Nagar, Chennai' },      created_at: daysAgo(1) },
  { food_id: 'f11', donor_id: 'u2',  food_name: 'Poori Masala',          quantity: 70, unit: 'meals', prepared_time: daysAgo(1), expiry_time: daysAgo(0.5), status: 'delivered', photo: '🫓', location: { lat: 13.0067, lng: 80.2573, address: 'Adyar, Chennai' },           created_at: daysAgo(1) },
  { food_id: 'f12', donor_id: 'u3',  food_name: 'Pasta',                 quantity: 20, unit: 'meals', prepared_time: daysAgo(2), expiry_time: daysAgo(1.5), status: 'delivered', photo: '🍝', location: { lat: 13.0605, lng: 80.2496, address: 'Nungambakkam, Chennai' },    created_at: daysAgo(2) },
  { food_id: 'f13', donor_id: 'u9',  food_name: 'Pongal',                quantity: 40, unit: 'meals', prepared_time: daysAgo(2), expiry_time: daysAgo(1.5), status: 'delivered', photo: '🍲', location: { lat: 13.0339, lng: 80.2677, address: 'Mylapore, Chennai' },        created_at: daysAgo(2) },
  { food_id: 'f14', donor_id: 'u10', food_name: 'Lemon Rice',            quantity: 30, unit: 'meals', prepared_time: daysAgo(3), expiry_time: daysAgo(2.5), status: 'delivered', photo: '🍋', location: { lat: 13.0418, lng: 80.2341, address: 'T. Nagar, Chennai' },        created_at: daysAgo(3) },
  { food_id: 'f15', donor_id: 'u4',  food_name: 'Dal Rice',              quantity: 65, unit: 'meals', prepared_time: daysAgo(3), expiry_time: daysAgo(2.5), status: 'delivered', photo: '🍛', location: { lat: 13.0107, lng: 80.2206, address: 'Guindy, Chennai' },          created_at: daysAgo(3) },
  { food_id: 'f16', donor_id: 'u7',  food_name: 'Sandwich',              quantity: 50, unit: 'pieces',prepared_time: daysAgo(4), expiry_time: daysAgo(3.5), status: 'delivered', photo: '🥪', location: { lat: 13.0474, lng: 80.2090, address: 'Vadapalani, Chennai' },      created_at: daysAgo(4) },
  { food_id: 'f17', donor_id: 'u8',  food_name: 'Fruit Salad',           quantity: 25, unit: 'bowls', prepared_time: daysAgo(4), expiry_time: daysAgo(3.5), status: 'delivered', photo: '🥗', location: { lat: 13.0627, lng: 80.2784, address: 'Anna Salai, Chennai' },      created_at: daysAgo(4) },
  { food_id: 'f18', donor_id: 'u11', food_name: 'Roti Sabzi',            quantity: 90, unit: 'meals', prepared_time: daysAgo(5), expiry_time: daysAgo(4.5), status: 'delivered', photo: '🫓', location: { lat: 13.0700, lng: 80.2200, address: 'Koyambedu, Chennai' },       created_at: daysAgo(5) },
  { food_id: 'f19', donor_id: 'u12', food_name: 'Upma',                  quantity: 35, unit: 'meals', prepared_time: daysAgo(5), expiry_time: daysAgo(4.5), status: 'delivered', photo: '🍲', location: { lat: 13.0478, lng: 80.2494, address: 'Ashok Nagar, Chennai' },    created_at: daysAgo(5) },
  { food_id: 'f20', donor_id: 'u1',  food_name: 'Pulao',                 quantity: 48, unit: 'meals', prepared_time: daysAgo(6), expiry_time: daysAgo(5.5), status: 'delivered', photo: '🍚', location: { lat: 13.0858, lng: 80.2101, address: 'Anna Nagar, Chennai' },      created_at: daysAgo(6) },

  // More delivered for historical data
  { food_id: 'f21', donor_id: 'u2',  food_name: 'Veg Biryani',           quantity: 55, unit: 'meals', prepared_time: daysAgo(7),  expiry_time: daysAgo(6.5),  status: 'delivered', photo: '🍚', location: { lat: 13.0067, lng: 80.2573, address: 'Adyar, Chennai' },           created_at: daysAgo(7) },
  { food_id: 'f22', donor_id: 'u3',  food_name: 'Sambar Rice',           quantity: 42, unit: 'meals', prepared_time: daysAgo(8),  expiry_time: daysAgo(7.5),  status: 'delivered', photo: '🍛', location: { lat: 13.0605, lng: 80.2496, address: 'Nungambakkam, Chennai' },    created_at: daysAgo(8) },
  { food_id: 'f23', donor_id: 'u9',  food_name: 'Idli Sambar',           quantity: 60, unit: 'meals', prepared_time: daysAgo(9),  expiry_time: daysAgo(8.5),  status: 'delivered', photo: '🥟', location: { lat: 13.0339, lng: 80.2677, address: 'Mylapore, Chennai' },        created_at: daysAgo(9) },
  { food_id: 'f24', donor_id: 'u10', food_name: 'Chapati',               quantity: 75, unit: 'pieces',prepared_time: daysAgo(10), expiry_time: daysAgo(9.5),  status: 'delivered', photo: '🫓', location: { lat: 13.0418, lng: 80.2341, address: 'T. Nagar, Chennai' },        created_at: daysAgo(10) },
  { food_id: 'f25', donor_id: 'u4',  food_name: 'Fried Rice',            quantity: 38, unit: 'meals', prepared_time: daysAgo(11), expiry_time: daysAgo(10.5), status: 'delivered', photo: '🍜', location: { lat: 13.0107, lng: 80.2206, address: 'Guindy, Chennai' },          created_at: daysAgo(11) },
  { food_id: 'f26', donor_id: 'u7',  food_name: 'Bread Rolls',           quantity: 120,unit: 'pieces',prepared_time: daysAgo(12), expiry_time: daysAgo(11.5), status: 'delivered', photo: '🍞', location: { lat: 13.0474, lng: 80.2090, address: 'Vadapalani, Chennai' },      created_at: daysAgo(12) },
  { food_id: 'f27', donor_id: 'u11', food_name: 'Paneer Butter Masala',  quantity: 100,unit: 'meals', prepared_time: daysAgo(13), expiry_time: daysAgo(12.5), status: 'delivered', photo: '🧈', location: { lat: 13.0700, lng: 80.2200, address: 'Koyambedu, Chennai' },       created_at: daysAgo(13) },
  { food_id: 'f28', donor_id: 'u12', food_name: 'Curd Rice',             quantity: 45, unit: 'meals', prepared_time: daysAgo(14), expiry_time: daysAgo(13.5), status: 'delivered', photo: '🍚', location: { lat: 13.0478, lng: 80.2494, address: 'Ashok Nagar, Chennai' },    created_at: daysAgo(14) },
  { food_id: 'f29', donor_id: 'u1',  food_name: 'Dosa',                  quantity: 50, unit: 'meals', prepared_time: daysAgo(7),  expiry_time: daysAgo(6.5),  status: 'delivered', photo: '🥞', location: { lat: 13.0858, lng: 80.2101, address: 'Anna Nagar, Chennai' },      created_at: daysAgo(7) },
  { food_id: 'f30', donor_id: 'u9',  food_name: 'Pongal',                quantity: 35, unit: 'meals', prepared_time: daysAgo(14), expiry_time: daysAgo(13.5), status: 'delivered', photo: '🍲', location: { lat: 13.0339, lng: 80.2677, address: 'Mylapore, Chennai' },        created_at: daysAgo(14) },
];

// ── Seed: Pickups ─────────────────────────────────────────────
const SEED_PICKUPS = [
  { pickup_id: 'p1', food_id: 'f7',  ngo_id: 'n1', volunteer_id: 'v1', pickup_time: null,        delivery_time: null,        status: 'assigned' },
  { pickup_id: 'p2', food_id: 'f8',  ngo_id: 'n2', volunteer_id: 'v2', pickup_time: null,        delivery_time: null,        status: 'assigned' },
  { pickup_id: 'p3', food_id: 'f9',  ngo_id: 'n5', volunteer_id: 'v3', pickup_time: hoursFromNow(-1), delivery_time: null,   status: 'picked_up' },
  { pickup_id: 'p4', food_id: 'f10', ngo_id: 'n1', volunteer_id: 'v1', pickup_time: daysAgo(1),  delivery_time: daysAgo(0.9),status: 'delivered' },
  { pickup_id: 'p5', food_id: 'f11', ngo_id: 'n3', volunteer_id: 'v5', pickup_time: daysAgo(1),  delivery_time: daysAgo(0.9),status: 'delivered' },
  { pickup_id: 'p6', food_id: 'f12', ngo_id: 'n2', volunteer_id: 'v6', pickup_time: daysAgo(2),  delivery_time: daysAgo(1.9),status: 'delivered' },
  { pickup_id: 'p7', food_id: 'f13', ngo_id: 'n4', volunteer_id: 'v2', pickup_time: daysAgo(2),  delivery_time: daysAgo(1.9),status: 'delivered' },
  { pickup_id: 'p8', food_id: 'f14', ngo_id: 'n1', volunteer_id: 'v3', pickup_time: daysAgo(3),  delivery_time: daysAgo(2.9),status: 'delivered' },
  { pickup_id: 'p9', food_id: 'f15', ngo_id: 'n5', volunteer_id: 'v1', pickup_time: daysAgo(3),  delivery_time: daysAgo(2.9),status: 'delivered' },
  { pickup_id: 'p10',food_id: 'f16', ngo_id: 'n3', volunteer_id: 'v6', pickup_time: daysAgo(4),  delivery_time: daysAgo(3.9),status: 'delivered' },
];

// ── Seed: Notifications ───────────────────────────────────────
const SEED_NOTIFICATIONS = [
  { id: 'notif1', user_id: 'u13', type: 'new_food',    title: '40 Meals Available!',           message: 'Hotel Saravana Bhavan donated Veg Biryani. 2.4 km away. Pickup before 9 PM.', time: hoursFromNow(-1), read: false },
  { id: 'notif2', user_id: 'u14', type: 'new_food',    title: '60 Meals Available!',           message: 'Adyar Ananda Bhavan donated Idli Sambar. 1.8 km away.',                      time: hoursFromNow(-0.5), read: false },
  { id: 'notif3', user_id: 'u18', type: 'pickup_task', title: 'New Pickup Task Assigned',      message: 'Pick up Chapati from Vasanta Bhavan → Deliver to Helping Hands Foundation',   time: hoursFromNow(-2), read: false },
  { id: 'notif4', user_id: 'u19', type: 'pickup_task', title: 'New Pickup Task Assigned',      message: 'Pick up Dosa from Murugan Idli Shop → Deliver to Food For All Trust',         time: hoursFromNow(-1.5), read: true },
  { id: 'notif5', user_id: 'u1',  type: 'accepted',    title: 'Donation Accepted!',            message: 'Helping Hands Foundation accepted your Curd Rice donation.',                  time: daysAgo(1), read: true },
];

// ── Impact / Analytics Data ───────────────────────────────────
const IMPACT_DATA = {
  totalMealsSaved: 1280,
  foodWastePrevented: 430,   // kg
  co2Reduced: 720,           // kg
  familiesHelped: 380,
  restaurantsJoined: 42,
  activeNGOs: 5,
  activeVolunteers: 6,
  // Weekly trend (last 7 weeks)
  weeklyMeals: [120, 155, 180, 165, 210, 195, 255],
  weeklyWaste: [40, 52, 61, 56, 72, 66, 83],
  weeklyCO2:   [65, 85, 99, 92, 118, 108, 153],
  weekLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7'],
  // By donor type
  donorTypeLabels: ['Restaurants', 'Hotels', 'Hostels', 'Supermarkets', 'Marriage Halls'],
  donorTypeMeals:  [480, 320, 180, 150, 150],
  // Monthly donations
  monthlyLabels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  monthlyDonations: [85, 110, 135, 160, 190, 220, 280],
};

// ── localStorage Helpers ──────────────────────────────────────
const DB = {
  _key(collection) { return `sfr_${collection}`; },

  init() {
    // Only seed if not already initialized
    if (!localStorage.getItem(this._key('initialized'))) {
      this.set('users', SEED_USERS);
      this.set('ngos', SEED_NGOS);
      this.set('volunteers', SEED_VOLUNTEERS);
      this.set('foods', SEED_FOODS);
      this.set('pickups', SEED_PICKUPS);
      this.set('notifications', SEED_NOTIFICATIONS);
      this.set('impact', IMPACT_DATA);
      localStorage.setItem(this._key('initialized'), 'true');
    }
  },

  reset() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('sfr_'));
    keys.forEach(k => localStorage.removeItem(k));
    this.init();
  },

  get(collection) {
    const raw = localStorage.getItem(this._key(collection));
    return raw ? JSON.parse(raw) : null;
  },

  set(collection, data) {
    localStorage.setItem(this._key(collection), JSON.stringify(data));
  },

  // ── CRUD on arrays ─────────────────────────────────
  getAll(collection) {
    return this.get(collection) || [];
  },

  getById(collection, idField, idValue) {
    return this.getAll(collection).find(item => item[idField] === idValue) || null;
  },

  add(collection, item) {
    const arr = this.getAll(collection);
    arr.push(item);
    this.set(collection, arr);
    return item;
  },

  update(collection, idField, idValue, updates) {
    const arr = this.getAll(collection);
    const idx = arr.findIndex(item => item[idField] === idValue);
    if (idx !== -1) {
      arr[idx] = { ...arr[idx], ...updates };
      this.set(collection, arr);
      return arr[idx];
    }
    return null;
  },

  remove(collection, idField, idValue) {
    const arr = this.getAll(collection).filter(item => item[idField] !== idValue);
    this.set(collection, arr);
  },

  // ── Auth helpers ───────────────────────────────────
  setCurrentUser(user) {
    localStorage.setItem(this._key('currentUser'), JSON.stringify(user));
  },

  getCurrentUser() {
    const raw = localStorage.getItem(this._key('currentUser'));
    return raw ? JSON.parse(raw) : null;
  },

  logout() {
    localStorage.removeItem(this._key('currentUser'));
  },

  // ── Unique ID generator ────────────────────────────
  uid(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  },
};

// ── Distance Calculation (Haversine) ──────────────────────────
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
}

// ── Time Helpers ──────────────────────────────────────────────
function formatTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(isoString) {
  if (!isoString) return '—';
  return `${formatDate(isoString)} ${formatTime(isoString)}`;
}

function timeAgo(isoString) {
  const now = new Date();
  const past = new Date(isoString);
  const diff = Math.floor((now - past) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function timeRemaining(isoString) {
  const now = new Date();
  const future = new Date(isoString);
  const diff = Math.floor((future - now) / 1000);
  if (diff <= 0) return 'Expired';
  if (diff < 3600) return `${Math.floor(diff / 60)} min left`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ${Math.floor((diff % 3600) / 60)}m left`;
  return `${Math.floor(diff / 86400)} days left`;
}

// ── Status Badge Helper ───────────────────────────────────────
function statusBadge(status) {
  const map = {
    available:  { label: 'Available',  class: 'badge-available' },
    accepted:   { label: 'Accepted',   class: 'badge-accepted' },
    picked_up:  { label: 'Picked Up',  class: 'badge-pickedup' },
    in_transit: { label: 'In Transit', class: 'badge-pickedup' },
    delivered:  { label: 'Delivered',  class: 'badge-delivered' },
    expired:    { label: 'Expired',    class: 'badge-expired' },
    assigned:   { label: 'Assigned',   class: 'badge-accepted' },
  };
  const s = map[status] || { label: status, class: '' };
  return `<span class="badge ${s.class}">${s.label}</span>`;
}

// ── Food Emoji Helper ─────────────────────────────────────────
function getFoodEmoji(name) {
  return FOOD_EMOJIS[name] || FOOD_EMOJIS['default'];
}
