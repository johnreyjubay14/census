// ═══════════════════════════════════════════════════════════
// BANTAYAN ISLAND CENSUS SYSTEM - MAIN JAVASCRIPT
// ═══════════════════════════════════════════════════════════

// Global Variables
let currentMunicipality = '';
let currentStep = 1;
const totalSteps = 5;

// Municipality Data
const barangays = {
  'Bantayan': ['Atop-atop', 'Baigad', 'Bantigue', 'Binaobao', 'Botigues', 'Doong', 'Guiwanon', 'Hilotongan', 'Kabac', 'Kampingganon', 'Kangkaibe', 'Lipayran', 'Mojon', 'Obo-ob', 'Patao', 'Pili', 'Sillon', 'Suba', 'Sulangan', 'Sungko', 'Tamiao', 'Ticad', 'Tulang', 'Tungkod', 'Poblacion'],
  'Madridejos': ['Bunakan', 'Kangwayan', 'Kaongkod', 'Kodia', 'Maalat', 'Malbago', 'Mancilang', 'Pili', 'Poblacion', 'San Agustin', 'Tabagak', 'Talangnan', 'Tarong', 'Tugas'],
  'Santa Fe': ['Balidbid', 'Hilantagaan', 'Hinugtan', 'Langub', 'Maricaban', 'Okoy', 'Poblacion', 'Pooc', 'Suba', 'Talisay']
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  initChildrenTables();
  updateRecordsTable();
  
  // Handle window resize
  window.addEventListener('resize', handleResize);
  
  // Initialize map if on map page
  if (document.getElementById('pg-map').classList.contains('on')) {
    initMap();
  }
});

// Handle responsive sidebar
function handleResize() {
  if (window.innerWidth > 768) {
    closeSidebar();
  }
}

// ═══════════════════════════════════════════════════════════
// NAVIGATION FUNCTIONS
// ═══════════════════════════════════════════════════════════

function selectMunicipality(muni) {
  console.log('Selected municipality:', muni);
  
  currentMunicipality = muni;
  
  // Update all municipality displays
  const muniDisplay = document.getElementById('login-municipality');
  const sbMuni = document.getElementById('sb-muni');
  const muniInput = document.getElementById('muni-display');
  const muniSpouse = document.getElementById('muni-spouse');
  const acctMuni = document.getElementById('acct-muni');
  
  if (muniDisplay) muniDisplay.textContent = muni + ' Municipality';
  if (sbMuni) sbMuni.textContent = muni;
  if (muniInput) muniInput.value = muni;
  if (muniSpouse) muniSpouse.value = muni;
  if (acctMuni) acctMuni.value = muni;
  
  // Populate barangay selects
  populateBarangays('bar-hl', muni);
  populateBarangays('bar-sp', muni);
  populateBarangays('barangay-filter', muni, true);
  
  // Switch screens with animation
  const land = document.getElementById('land');
  const login = document.getElementById('staff-login');
  
  if (land && login) {
    land.classList.remove('on');
    login.classList.add('on');
    
    // Focus email field after transition
    setTimeout(() => {
      const emailField = document.getElementById('s-em');
      if (emailField) emailField.focus();
    }, 300);
  }
}

function populateBarangays(selectId, muni, includeAll = false) {
  const select = document.getElementById(selectId);
  if (!select) return;
  
  // Clear existing options
  select.innerHTML = includeAll ? '<option value="">All Barangays</option>' : '<option value="">Select barangay...</option>';
  
  // Add barangays for selected municipality
  if (barangays[muni]) {
    barangays[muni].forEach(barangay => {
      const option = document.createElement('option');
      option.value = barangay;
      option.textContent = barangay;
      select.appendChild(option);
    });
  }
}

function goLanding() {
  const land = document.getElementById('land');
  const login = document.getElementById('staff-login');
  const app = document.getElementById('app');
  
  // Hide login and app, show landing
  if (login) login.classList.remove('on');
  if (app) app.classList.remove('on');
  if (land) land.classList.add('on');
  
  // Reset municipality
  currentMunicipality = '';
}

// ═══════════════════════════════════════════════════════════
// AUTHENTICATION FUNCTIONS
// ═══════════════════════════════════════════════════════════

function tglPass(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input || !btn) return;
  
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  
  // Update icon
  btn.innerHTML = isPass ? 
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>' : 
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
}

function doLogin(e) {
  if (e) e.preventDefault();
  
  const email = document.getElementById('s-em');
  const pw = document.getElementById('s-pw');
  const btn = document.getElementById('s-btn');
  const btnTxt = document.getElementById('s-btn-txt');
  const spin = document.getElementById('s-spin');
  
  if (!email || !pw) return;
  
  // Validation
  if (!email.value.includes('@')) {
    showNotification('Please enter a valid email address', 'error');
    email.focus();
    return;
  }
  
  if (pw.value.length < 6) {
    showNotification('Password must be at least 6 characters', 'error');
    pw.focus();
    return;
  }
  
  // Show loading state
  if (btn) btn.disabled = true;
  if (btnTxt) btnTxt.textContent = 'Authenticating...';
  if (spin) spin.style.display = 'block';
  
  // Simulate API call
  setTimeout(() => {
    const login = document.getElementById('staff-login');
    const app = document.getElementById('app');
    
    if (login) login.classList.remove('on');
    if (app) app.classList.add('on');
    
    // Reset button state
    if (btn) btn.disabled = false;
    if (btnTxt) btnTxt.textContent = 'Sign In to Portal';
    if (spin) spin.style.display = 'none';
    
    // Initialize map if needed
    if (typeof L !== 'undefined' && !window.mapInitialized) {
      setTimeout(initMap, 100);
    }
    
    showNotification('Welcome back, Field Staff!', 'success');
  }, 1500);
}

function doLogout() {
  if (confirm('Are you sure you want to logout?')) {
    const land = document.getElementById('land');
    const app = document.getElementById('app');
    
    if (app) app.classList.remove('on');
    if (land) land.classList.add('on');
    
    // Reset state
    currentMunicipality = '';
    currentStep = 1;
    gotoStep(1);
    
    // Clear form fields
    const email = document.getElementById('s-em');
    const pw = document.getElementById('s-pw');
    if (email) email.value = '';
    if (pw) pw.value = '';
  }
}

// ═══════════════════════════════════════════════════════════
// SIDEBAR FUNCTIONS
// ═══════════════════════════════════════════════════════════

function openSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sb-overlay');
  
  if (sidebar) sidebar.classList.add('open');
  if (overlay) overlay.style.display = 'block';
  
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sb-overlay');
  
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.style.display = 'none';
  
  document.body.style.overflow = '';
}

// ═══════════════════════════════════════════════════════════
// PAGE NAVIGATION
// ═══════════════════════════════════════════════════════════

function showPage(pageId, navItem) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('on'));
  
  // Show target page
  const targetPage = document.getElementById(pageId);
  if (targetPage) targetPage.classList.add('on');
  
  // Update nav active state
  document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(n => n.classList.remove('active'));
  if (navItem) navItem.classList.add('active');
  
  // Update breadcrumb
  const titles = {
    'pg-form': 'New Entry',
    'pg-staff-records': 'Records',
    'pg-map': 'Map View',
    'pg-account': 'My Account'
  };
  
  const bcCurrent = document.getElementById('tb-page');
  if (bcCurrent) bcCurrent.textContent = titles[pageId] || 'Dashboard';
  
  // Close sidebar on mobile
  closeSidebar();
  
  // Refresh map if needed
  if (pageId === 'pg-map' && window.map) {
    setTimeout(() => window.map.invalidateSize(), 100);
  }
  
  // Scroll to top
  const pgWrap = document.querySelector('.pg-wrap');
  if (pgWrap) pgWrap.scrollTop = 0;
}

// ═══════════════════════════════════════════════════════════
// WIZARD FUNCTIONS
// ═══════════════════════════════════════════════════════════

function gotoStep(step) {
  if (step < 1 || step > totalSteps) return;
  
  // Update steps visibility
  document.querySelectorAll('.form-step').forEach((s, i) => {
    s.classList.toggle('active', i + 1 === step);
  });
  
  // Update tabs
  document.querySelectorAll('.wizard-tab').forEach((t, i) => {
    t.classList.toggle('active', i + 1 === step);
  });
  
  // Update progress
  document.querySelectorAll('.progress-step').forEach((p, i) => {
    p.classList.toggle('active', i + 1 <= step);
  });
  
  // Update buttons
  const btnBack = document.getElementById('btn-back');
  const btnNext = document.getElementById('btn-next');
  
  if (btnBack) btnBack.disabled = step === 1;
  
  if (btnNext) {
    if (step === totalSteps) {
      btnNext.innerHTML = 'Submit <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
    } else {
      btnNext.innerHTML = 'Continue <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
    }
  }
  
  currentStep = step;
  
  // Scroll to top of form
  const wizBody = document.getElementById('wiz-body');
  if (wizBody) wizBody.scrollTop = 0;
}

function nextStep() {
  if (currentStep === totalSteps) {
    submitForm();
  } else {
    gotoStep(currentStep + 1);
  }
}

function prevStep() {
  gotoStep(currentStep - 1);
}

function submitForm() {
  // Validate required fields
  const activeStep = document.querySelector('.form-step.active');
  const requiredFields = activeStep ? activeStep.querySelectorAll('[required]') : [];
  
  let isValid = true;
  requiredFields.forEach(field => {
    if (!field.value.trim()) {
      isValid = false;
      field.style.borderColor = 'var(--error)';
      setTimeout(() => {
        field.style.borderColor = '';
      }, 3000);
    }
  });
  
  if (!isValid) {
    showNotification('Please fill in all required fields', 'error');
    return;
  }
  
  // Show success message
  const formSuccess = document.getElementById('form-success');
  const wizFooter = document.querySelector('.wizard-footer');
  
  if (formSuccess) formSuccess.style.display = 'block';
  if (wizFooter) wizFooter.style.display = 'none';
  
  // Hide form steps
  document.querySelectorAll('.form-step').forEach(s => s.style.display = 'none');
  
  showNotification('Form submitted successfully!', 'success');
}

function resetWiz() {
  const formSuccess = document.getElementById('form-success');
  const wizFooter = document.querySelector('.wizard-footer');
  
  if (formSuccess) formSuccess.style.display = 'none';
  if (wizFooter) wizFooter.style.display = 'flex';
  
  // Show first step
  document.querySelectorAll('.form-step').forEach((s, i) => {
    s.style.display = '';
    s.classList.toggle('active', i === 0);
  });
  
  gotoStep(1);
  
  // Clear form fields
  document.querySelectorAll('.field-input:not([readonly]), .field-select').forEach(field => {
    if (!field.hasAttribute('readonly')) {
      field.value = '';
    }
  });
}

// ═══════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════

function calcAge(dateInput, ageInputId) {
  if (!dateInput.value) return;
  
  const birthDate = new Date(dateInput.value);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  const ageInput = document.getElementById(ageInputId);
  if (ageInput) ageInput.value = age > 0 ? age : '';
}

function initChildrenTables() {
  // Working children table
  const wBody = document.getElementById('w-children');
  if (wBody) {
    wBody.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${i}</td>
        <td><input type="text" class="field-input" placeholder="Full name" style="min-width:150px"></td>
        <td><input type="number" class="field-input" placeholder="Age" style="width:70px"></td>
        <td><input type="text" class="field-input" placeholder="Occupation" style="min-width:120px"></td>
        <td><input type="text" class="field-input" placeholder="Income" style="width:100px"></td>
      `;
      wBody.appendChild(row);
    }
  }
  
  // Student children table
  const sBody = document.getElementById('s-children');
  if (sBody) {
    sBody.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${i}</td>
        <td><input type="text" class="field-input" placeholder="Full name" style="min-width:150px"></td>
        <td><input type="number" class="field-input" placeholder="Age" style="width:70px"></td>
        <td><input type="text" class="field-input" placeholder="Year level" style="width:100px"></td>
        <td><input type="text" class="field-input" placeholder="School" style="min-width:150px"></td>
      `;
      sBody.appendChild(row);
    }
  }
}

function updateRecordsTable() {
  const tbody = document.getElementById('records-tbody');
  if (!tbody) return;
  
  const sampleData = [
    {house: '204819', name: 'Juan Dela Cruz', barangay: 'Poblacion', members: 4, status: 'Approved'},
    {house: '204820', name: 'Maria Santos', barangay: 'Mancilang', members: 3, status: 'Pending'},
    {house: '204821', name: 'Pedro Reyes', barangay: 'Kaongkod', members: 5, status: 'Review'},
    {house: '204822', name: 'Ana Garcia', barangay: 'Pili', members: 2, status: 'Approved'},
    {house: '204823', name: 'Miguel Lim', barangay: 'Kangwayan', members: 6, status: 'Pending'}
  ];
  
  tbody.innerHTML = sampleData.map(row => `
    <tr>
      <td class="td-name">${row.house}</td>
      <td>${row.name}</td>
      <td>${row.barangay}</td>
      <td>${row.members}</td>
      <td><span class="badge badge-${row.status === 'Approved' ? 'success' : row.status === 'Pending' ? 'pending' : 'review'}">${row.status}</span></td>
      <td>
        <button class="btn btn-secondary" style="padding:6px 12px;font-size:12px" onclick="viewRecord('${row.house}')">View</button>
      </td>
    </tr>
  `).join('');
}

function filterTable(query) {
  const tbody = document.getElementById('records-tbody');
  if (!tbody) return;
  
  const rows = tbody.querySelectorAll('tr');
  const lowerQuery = query.toLowerCase();
  
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(lowerQuery) ? '' : 'none';
  });
}

function viewRecord(houseNo) {
  showNotification(`Viewing record ${houseNo}`, 'info');
}

function getGPS() {
  if (!navigator.geolocation) {
    showNotification('Geolocation is not supported by your browser', 'error');
    return;
  }
  
  const coordsInput = document.getElementById('coords');
  const btn = event.target;
  
  if (btn) {
    btn.textContent = 'Locating...';
    btn.disabled = true;
  }
  
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const coords = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
      if (coordsInput) coordsInput.value = coords;
      
      if (btn) {
        btn.textContent = 'Location Acquired';
        btn.style.background = 'var(--success)';
        btn.disabled = false;
      }
      
      showNotification('GPS location captured successfully', 'success');
    },
    (error) => {
      let message = 'Unable to retrieve your location';
      if (error.code === 1) message = 'Please allow location access';
      else if (error.code === 2) message = 'Location unavailable';
      else if (error.code === 3) message = 'Location request timed out';
      
      showNotification(message, 'error');
      
      if (btn) {
        btn.textContent = 'Get Location';
        btn.disabled = false;
      }
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
}

function initMap() {
  if (typeof L === 'undefined') {
    console.warn('Leaflet not loaded');
    return;
  }
  
  window.mapInitialized = true;
  
  // Center on Bantayan Island
  window.map = L.map('the-map').setView([11.15, 123.72], 12);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(window.map);
  
  // Sample markers
  const locations = [
    [11.2850, 123.7390, 'Juan Dela Cruz', 4],
    [11.2890, 123.7420, 'Maria Santos', 3],
    [11.2760, 123.7440, 'Pedro Reyes', 5],
    [11.2680, 123.7360, 'Ana Garcia', 2],
    [11.2460, 123.7380, 'Miguel Lim', 6]
  ];
  
  locations.forEach(([lat, lng, name, households]) => {
    const marker = L.marker([lat, lng]).addTo(window.map);
    marker.bindPopup(`
      <div style="font-family:Inter,sans-serif;padding:8px">
        <strong style="font-size:14px;color:var(--primary)">${name}</strong><br>
        <span style="font-size:12px;color:var(--neutral-600)">Households: ${households}</span>
      </div>
    `);
  });
}

function searchMap(query) {
  if (!query) return;
  
  // Simple search simulation
  showNotification(`Searching for "${query}"...`, 'info');
  
  // In real implementation, this would filter map markers
  setTimeout(() => {
    showNotification(`Found 3 results for "${query}"`, 'success');
  }, 500);
}

// Notification system
function showNotification(message, type = 'info') {
  // Remove existing notifications
  document.querySelectorAll('.notification').forEach(n => n.remove());
  
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.style.cssText = `
    position:fixed;
    top:20px;
    right:20px;
    padding:16px 24px;
    background:${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--error)' : 'var(--primary)'};
    color:white;
    border-radius:8px;
    box-shadow:0 10px 15px -3px rgba(0,0,0,0.1);
    z-index:9999;
    font-weight:500;
    animation:slideIn 0.3s ease-out;
    max-width:400px;
    word-wrap:break-word;
  `;
  notification.textContent = message;
  
  // Add animation keyframes if not exists
  if (!document.getElementById('notif-styles')) {
    const style = document.createElement('style');
    style.id = 'notif-styles';
    style.textContent = `
      @keyframes slideIn {
        from { transform:translateX(100%); opacity:0; }
        to { transform:translateX(0); opacity:1; }
      }
      @keyframes slideOut {
        from { transform:translateX(0); opacity:1; }
        to { transform:translateX(100%); opacity:0; }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(notification);
  
  // Auto remove
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // ESC to close sidebar
  if (e.key === 'Escape') {
    closeSidebar();
  }
  
  // Ctrl/Cmd + S to save form
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    if (document.getElementById('pg-form').classList.contains('on')) {
      showNotification('Form auto-saved', 'success');
    }
  }
});

// Prevent accidental navigation with unsaved changes
let formDirty = false;
document.addEventListener('input', (e) => {
  if (e.target.closest('.wizard-container')) {
    formDirty = true;
  }
});

window.addEventListener('beforeunload', (e) => {
  if (formDirty && document.getElementById('app').classList.contains('on')) {
    e.preventDefault();
    e.returnValue = '';
  }
});