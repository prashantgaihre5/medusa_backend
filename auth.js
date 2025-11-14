/* Authentication System for Luxury Haven - WORKING VERSION */

const MEDUSA_BASE = "http://localhost:9000";
const STORE_BASE = `${MEDUSA_BASE}/store`;
const PUBLIC_KEY = "pk_b1e55c90533b3f9a7e6f20c58d62144e554fada36e7275a884de909b555c9795";

// ============ API HELPER ============
async function authFetch(path, opts = {}) {
  try {
    const headers = {
      "Accept": "application/json",
      "Content-Type": "application/json",
    };

    if (PUBLIC_KEY) {
      headers["x-publishable-api-key"] = PUBLIC_KEY;
    }

    const url = `${STORE_BASE}${path}`;
    console.log('🔐 Request:', url);

    const res = await fetch(url, {
      ...opts,
      headers,
      credentials: "include",
    });

    console.log('📡 Status:', res.status);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const errorMsg = errorData.message || `Error ${res.status}`;
      throw new Error(errorMsg);
    }

    return await res.json();
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

// ============ FORM TOGGLE ============
function showRegisterForm() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('register-form').style.display = 'block';
  document.getElementById('register-error').style.display = 'none';
  document.getElementById('register-success').style.display = 'none';
}

function showLoginForm() {
  document.getElementById('register-form').style.display = 'none';
  document.getElementById('login-form').style.display = 'block';
  document.getElementById('login-error').style.display = 'none';
}

// ============ LOGIN ============
async function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');
  const errorDiv = document.getElementById('login-error');

  btn.disabled = true;
  btn.textContent = 'Signing in...';
  errorDiv.style.display = 'none';

  try {
    const response = await authFetch('/auth', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    console.log('✅ Login successful');

    if (response.customer) {
      localStorage.setItem('lux_customer', JSON.stringify(response.customer));
      localStorage.setItem('lux_logged_in', 'true');
    }

    alert('Login successful!');
    window.location.href = 'index.html';

  } catch (error) {
    errorDiv.textContent = error.message;
    errorDiv.style.display = 'block';
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
}

// ============ REGISTER ============
async function handleRegister(event) {
  event.preventDefault();

  const firstname = document.getElementById('register-firstname').value.trim();
  const lastname = document.getElementById('register-lastname').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  const btn = document.getElementById('register-btn');
  const errorDiv = document.getElementById('register-error');
  const successDiv = document.getElementById('register-success');

  btn.disabled = true;
  btn.textContent = 'Creating account...';
  errorDiv.style.display = 'none';
  successDiv.style.display = 'none';

  try {
    const response = await authFetch('/customers', {
      method: 'POST',
      body: JSON.stringify({
        first_name: firstname,
        last_name: lastname,
        email: email,
        password: password,
      }),
    });

    console.log('✅ Registration successful');

    successDiv.textContent = 'Account created! You can now sign in.';
    successDiv.style.display = 'block';

    document.getElementById('register-firstname').value = '';
    document.getElementById('register-lastname').value = '';
    document.getElementById('register-email').value = '';
    document.getElementById('register-password').value = '';

    setTimeout(() => {
      showLoginForm();
      document.getElementById('login-email').value = email;
    }, 2000);

  } catch (error) {
    errorDiv.textContent = error.message;
    errorDiv.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
}

// ============ LOGOUT ============
async function handleLogout() {
  try {
    await authFetch('/auth', { method: 'DELETE' });
  } catch (error) {
    console.error('Logout error:', error);
  }

  localStorage.removeItem('lux_customer');
  localStorage.removeItem('lux_logged_in');
  alert('Logged out successfully');
  window.location.href = 'index.html';
}

// ============ INIT ============
document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const cartCountEl = document.getElementById('cart-count');
  if (cartCountEl) cartCountEl.textContent = '0';
});

// Global functions
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.handleLogout = handleLogout;
window.showRegisterForm = showRegisterForm;
window.showLoginForm = showLoginForm;

console.log('✅ Auth.js loaded');
