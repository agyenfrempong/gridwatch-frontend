// Shared page pieces: navigation bar, footer, toast messages and formatting helpers.

const STATUS_CLASS = { 'Power On': 'on', Outage: 'out', 'Low Voltage': 'low' };
const STATUS_ICON = { 'Power On': '💡', Outage: '⚫', 'Low Voltage': '⚠️' };

// Escape text before putting it into HTML (stops script injection / XSS)
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  if (seconds < 60) return 'just now';
  const units = [['year', 31536000], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, size] of units) {
    const n = Math.floor(seconds / size);
    if (n >= 1) return `${n} ${name}${n > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

function statusBadge(status) {
  return `<span class="badge ${STATUS_CLASS[status] || ''}">${STATUS_ICON[status] || ''} ${esc(status)}</span>`;
}

function toast(message, type = 'success', ms = 3500) {
  let box = document.getElementById('toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

// Pages call requireLogin() / requireAdmin() at the top to protect themselves
function requireLogin() {
  if (!Auth.isLoggedIn()) {
    location.href = `login.html?next=${encodeURIComponent(location.pathname.split('/').pop())}`;
    return false;
  }
  return true;
}
function requireAdmin() {
  if (!requireLogin()) return false;
  if (!Auth.isAdmin()) {
    document.querySelector('main').innerHTML =
      '<div class="card empty"><h2>Admins only</h2><p>You need an admin account to view this page.</p></div>';
    return false;
  }
  return true;
}

function renderNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const user = Auth.user;
  const links = [
    ['index.html', 'Home'],
    ['feed.html', 'Outage Feed'],
    ['area.html', 'My Area'],
    ['tips.html', 'Safety Tips'],
  ];
  if (user) links.push(['profile.html', 'Profile']);
  if (user?.role === 'admin') links.push(['admin.html', 'Admin']);

  const nav = document.createElement('header');
  nav.className = 'topbar';
  nav.innerHTML = `
    <div class="container nav-inner">
      <a href="index.html" class="brand"><span class="bolt">⚡</span> GridWatch <small>GH</small></a>
      <button class="menu-btn" aria-label="Open menu">☰</button>
      <nav class="nav-links">
        ${links.map(([href, label]) => `<a href="${href}" class="${page === href ? 'active' : ''}">${label}</a>`).join('')}
        ${user
          ? `<span class="nav-user">Hi, ${esc(user.name.split(' ')[0])}${user.role === 'admin' ? ' <em>(admin)</em>' : ''}</span>
             <button class="btn btn-sm btn-ghost" id="logoutBtn">Log out</button>`
          : `<a href="login.html" class="btn btn-sm btn-ghost">Log in</a>
             <a href="register.html" class="btn btn-sm btn-primary">Sign up</a>`}
      </nav>
    </div>`;
  document.body.prepend(nav);

  nav.querySelector('.menu-btn').onclick = () => nav.classList.toggle('open');
  const logoutBtn = nav.querySelector('#logoutBtn');
  if (logoutBtn) logoutBtn.onclick = () => Auth.logout();

  const footer = document.createElement('footer');
  footer.className = 'footer';
  footer.innerHTML = `<div class="container">GridWatch GH &middot; Community power outage log &amp; backup planner &middot; CS3139 Web Technologies</div>`;
  document.body.appendChild(footer);
}

document.addEventListener('DOMContentLoaded', renderNav);
