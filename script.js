let currentUserId     = null;
let currentConvoId    = null;
let currentResourceId = null;
let adminInitialized  = false;
let adminButtonListenerAdded = false;
const portfolioItems  = {};

const adminState = {
  tab: 'overview',
  flagged: [],
  flaggedFilter: 'all',
  users: [],
  userFilter: 'all',
  userSearch: '',
  contentFilter: 'projects',
  contentSearch: '',
  datasets: {
    projects: [],
    resources: [],
    portfolio: []
  }
};

function setCurrentUserId(id) {
  currentUserId = id;
}

async function refreshUnreadCount() {
  try {
    const badge = document.getElementById('msgBadge');
    if (!badge) return;
    const res = await fetch('/Creative-hub/php/get_unread_count.php');
    if (!res.ok) return;
    const json = await res.json();
    if (!json.success) return;
    const count = Number(json.unread || 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  } catch (err) {
    // silent
  }
}

window.addEventListener('error', e => { console.error('Global error:', e.error); e.preventDefault(); return true; });
window.addEventListener('unhandledrejection', e => { console.error('Unhandled promise:', e.reason); e.preventDefault(); return true; });

function toast(success, msg) {
  const box = document.createElement('div');
  box.className = `toast ${success ? 'success' : 'error'}`;
  box.innerHTML = `<i class="fas ${success ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i> ${msg}`;
  document.body.appendChild(box);
  setTimeout(() => box.classList.add('show'), 10);
  setTimeout(() => box.remove(), 4000);
}
function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed: ${url} (${res.status})`);
  }
  return res.json();
}
function formatNumber(value = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat().format(num);
}
function formatDate(dateInput) {
  if (!dateInput) return 'Just now';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
let openModalCount = 0;
function openModal(modal) { 
  if (!modal) {
    console.error('openModal called with null/undefined modal');
    return;
  }
  console.log('openModal called for:', modal.id, 'current classes:', modal.className);
  
  document.querySelectorAll('.modal.show').forEach(m => {
    if (m !== modal) {
      console.log('Closing other modal:', m.id);
      closeModal(m);
    }
  });
  
  modal.classList.add('show');
  modal.style.display = 'flex';
  modal.style.visibility = 'visible';
  modal.style.opacity = '1';
  openModalCount++;
  document.body.style.overflow = 'hidden';
  
  console.log('Modal opened, count:', openModalCount, 'modal id:', modal.id);
  console.log('Modal display:', modal.style.display, 'classes:', modal.className);
  
  setTimeout(() => {
    const computedStyle = window.getComputedStyle(modal);
    console.log('Modal computed display after 100ms:', computedStyle.display, 'visibility:', computedStyle.visibility);
  }, 100);
}
function closeModal(modal) { 
  if (!modal) return;
  modal.classList.remove('show'); 
  modal.style.display = '';
  modal.style.visibility = '';
  modal.style.opacity = '';
  openModalCount = Math.max(0, openModalCount - 1);
  console.log('Modal closed, count:', openModalCount, 'modal id:', modal.id);
  
  if (openModalCount === 0) {
    document.body.style.overflow = 'auto';
  }
}
function forceRestoreScroll() {
  openModalCount = 0;
  document.body.style.overflow = 'auto';
  console.warn('Forcefully restored scroll');
}
function isLoggedIn() { 
  const loggedIn = !!currentUserId && currentUserId !== 'null' && currentUserId !== null;
  console.log('isLoggedIn check:', loggedIn, 'currentUserId:', currentUserId);
  return loggedIn;
}

const hamburger = document.getElementById('hamburger'), navMenu = document.getElementById('nav-menu');
if (hamburger) hamburger.addEventListener('click', () => { hamburger.classList.toggle('active'); navMenu.classList.toggle('active'); });
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => { navMenu.classList.remove('active'); hamburger.classList.remove('active'); }));

const loginModal = document.getElementById('loginModal'), signupModal = document.getElementById('signupModal'), profileModal = document.getElementById('profileModal'), projectModal = document.getElementById('projectModal'), resourceModal = document.getElementById('resourceModal'), searchModal = document.getElementById('searchModal'), messagesModal = document.getElementById('messagesModal'), adminModal = document.getElementById('adminModal'), ratingModal = document.getElementById('ratingModal'), resetPasswordModal = document.getElementById('resetPasswordModal');
document.querySelectorAll('.close').forEach(btn => btn.addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();
  const targetModal = document.getElementById(btn.dataset.modal);
  if (targetModal && targetModal.id === 'messagesModal') {
    stopMessageCheck();
  }
  closeModal(targetModal);
}));
window.addEventListener('click', e => {
  if (e.target.classList.contains('modal')) {
    if (e.target.id === 'messagesModal') {
      stopMessageCheck();
    }
    closeModal(e.target);
  }
});

const forgotPasswordLink = document.getElementById('forgotPasswordLink');
if (forgotPasswordLink && resetPasswordModal) {
  forgotPasswordLink.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    closeModal(loginModal);
    openModal(resetPasswordModal);
  });
}

const forgotPasswordForm = document.getElementById('forgotPasswordForm');
if (forgotPasswordForm) {
  forgotPasswordForm.addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation();
    try {
      const data = new FormData(e.target);
      const res  = await fetch('/Creative-hub/php/forgot_password.php', { method: 'POST', body: data });
      const json = await res.json();
      toast(json.success, json.message);
      if (json.reset_token) {
        console.log('Reset token:', json.reset_token);
      }
    } catch (err) {
      toast(false, 'Could not request password reset');
    }
  });
}

const resetPasswordForm = document.getElementById('resetPasswordForm');
if (resetPasswordForm) {
  resetPasswordForm.addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation();
    try {
      const data = new FormData(e.target);
      const res  = await fetch('/Creative-hub/php/reset_password.php', { method: 'POST', body: data });
      const json = await res.json();
      toast(json.success, json.message);
      if (json.success) {
        e.target.reset();
        closeModal(resetPasswordModal);
        openModal(loginModal);
      }
    } catch (err) {
      toast(false, 'Could not reset password');
    }
  });
}

/* ============================= AUTH FLOW ============================= */

document.getElementById('loginBtn').onclick = e => { e.preventDefault(); openModal(loginModal); };
document.getElementById('signupBtn').onclick = e => { e.preventDefault(); openModal(signupModal); };
document.querySelectorAll('[data-switch]').forEach(link => link.addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  if (link.dataset.switch === 'login') { closeModal(signupModal); openModal(loginModal); } else { closeModal(loginModal); openModal(signupModal); }
}));

document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  try {
    const res = await fetch('/Creative-hub/php/login.php', { method: 'POST', body: new FormData(e.target) });
    const json = await res.json();
    toast(json.success, json.message);
    if (json.success) {
  
      setCurrentUserId(String(json.user_id));
      
      localStorage.setItem('userLoggedIn', 'true');
      localStorage.setItem('userName', json.name);
      localStorage.setItem('userId', String(json.user_id));
      
      closeModal(loginModal);
      
      showUserBar(json.name);
      loadUserData(); 
      loadProjects(); 
      loadLearningResources(); 
      loadPublicPortfolio(); 
      checkAdmin();
      refreshUnreadCount();
    }
  } catch (err) { 
    console.error('Login error:', err);
    toast(false, 'Login failed'); 
  }
});

document.getElementById('signupForm').addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  try {
    const res = await fetch('/Creative-hub/php/register.php', { method: 'POST', body: new FormData(e.target) });
    const json = await res.json();
    toast(json.success, json.message || json.messages?.join('<br>'));
    if (json.success) { closeModal(signupModal); openModal(loginModal); }
  } catch (err) { toast(false, 'Signup failed'); }
});

document.getElementById('logoutBtn').onclick = async e => {
  e.preventDefault(); e.stopPropagation();
  await fetch('/Creative-hub/php/logout.php');
  localStorage.clear();
  setCurrentUserId(null);
  stopMessageCheck();
  location.reload();
};

// Notifications
async function refreshNotifications() {
  try {
    const res = await fetch('/Creative-hub/php/get_notifications.php');
    if (!res.ok) return;
    const json = await res.json();
    if (!json.success) return;

    const list = document.getElementById('notificationsList');
    const badge = document.getElementById('notifBadge');
    if (!list || !badge) return;

    list.innerHTML = '';
    if (json.notifications && json.notifications.length) {
      json.notifications.forEach(n => {
        const item = document.createElement('div');
        item.style.cssText = 'padding:0.5rem 0.75rem;border-bottom:1px solid #f5f5f5;font-size:0.85rem;cursor:pointer;';
        if (!n.is_read) item.style.background = '#f9fbff';
        item.innerHTML = `<div>${escapeHTML(n.message)}</div><small style="color:var(--text-light);">${formatDate(n.created_at)}</small>`;
        item.addEventListener('click', async () => {
          await markNotificationRead(n.id);
        });
        list.appendChild(item);
      });
    } else {
      list.innerHTML = '<p style="padding:0.5rem 0.75rem;color:var(--text-light);font-size:0.85rem;">No notifications yet.</p>';
    }

    const unread = Number(json.unread || 0);
    badge.textContent = unread;
    badge.style.display = unread > 0 ? 'inline-block' : 'none';
  } catch (err) {
    // silent
  }
}

async function markNotificationRead(id) {
  try {
    await fetch('/Creative-hub/php/mark_notification_read.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    refreshNotifications();
  } catch (err) {}
}

const notifToggle = document.getElementById('notificationsToggle');
const notifDropdown = document.getElementById('notificationsDropdown');
const notifMarkAll = document.getElementById('notificationsMarkAll');

if (notifToggle && notifDropdown) {
  notifToggle.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    const isOpen = notifDropdown.style.display === 'block';
    notifDropdown.style.display = isOpen ? 'none' : 'block';
    if (!isOpen) refreshNotifications();
  });
}

if (notifMarkAll) {
  notifMarkAll.addEventListener('click', async e => {
    e.preventDefault(); e.stopPropagation();
    try {
      await fetch('/Creative-hub/php/mark_notification_read.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true })
      });
      refreshNotifications();
    } catch (err) {}
  });
}

function showUserBar(name = '') {
  document.getElementById('navButtons').style.display = 'none';
  document.getElementById('userBar').style.display = 'flex';
  document.getElementById('myProfileWrapper').style.display = 'inline';
  document.getElementById('userNameNav').textContent = 'Welcome, ' + name;
  document.getElementById('messagesLink').style.display = 'inline-block';
  
  setTimeout(() => {
    const discoverBtn = document.getElementById('searchUsersBtn');
    if (discoverBtn) {
      discoverBtn.style.display = 'inline-block';
    }
  }, 100);

  const notifWrap = document.getElementById('notificationsWrapper');
  if (notifWrap) notifWrap.style.display = 'inline-flex';
  refreshNotifications();
}

/* ============================= USER DATA ============================= */

async function loadUserData() {
  try {
    const profRes = await fetch('/Creative-hub/php/get_profile.php');
    const prof = await profRes.json();
    if (prof.success) {
      const u = prof.user;
      
      const avatarSrc = u.profile_picture || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name) + '&background=007bff&color=fff';
      ['userAvatar', 'profileAvatar'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.src = avatarSrc;
      });
      
      ['profileName', 'userNameNav'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = u.name;
      });
      
      ['profileCountry', 'profileCity', 'profileSkills', 'profileBio', 'profileCityInput', 'profileSkillsInput'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = u[id.replace('profile', '').toLowerCase()] || '';
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.value = u[id.replace('profile', '').toLowerCase()] || '';
        }
      });
      
      // Load privacy setting
      const privateCheckbox = document.getElementById('profilePrivate');
      if (privateCheckbox) {
        privateCheckbox.checked = u.is_private == 1;
      }
    }
    await loadUserPortfolio();
  } catch (err) { 
    console.error('Error loading profile:', err);
    toast(false, 'Error loading profile'); 
  }
}

document.getElementById('profileFormModal').addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  try {
    const formData = new FormData(e.target);
    const res = await fetch('/Creative-hub/php/save_profile.php', { method: 'POST', body: formData });
    const json = await res.json();
    toast(json.success, json.message);
    if (json.success) loadUserData();
  } catch (err) { toast(false, 'Profile update failed'); }
});

// Account controls: deactivate / delete
const deactivateBtn = document.getElementById('deactivateAccountBtn');
if (deactivateBtn) {
  deactivateBtn.addEventListener('click', async e => {
    e.preventDefault(); e.stopPropagation();
    if (!confirm('Are you sure you want to deactivate your account? You can reactivate later by contacting support or logging in again if allowed.')) return;
    try {
      const res = await fetch('/Creative-hub/php/deactivate_account.php', { method: 'POST' });
      const json = await res.json();
      toast(json.success, json.message || 'Account deactivated');
      if (json.success) {
        // After deactivation, log out locally and reload to clear UI state
        localStorage.clear();
        setCurrentUserId(null);
        location.reload();
      }
    } catch (err) {
      toast(false, 'Could not deactivate account');
    }
  });
}

const deleteBtn = document.getElementById('deleteAccountBtn');
if (deleteBtn) {
  deleteBtn.addEventListener('click', async e => {
    e.preventDefault(); e.stopPropagation();
    if (!confirm('This will permanently delete your account and data. This action cannot be undone. Continue?')) return;
    try {
      const res = await fetch('/Creative-hub/php/delete_account.php', { method: 'POST' });
      const json = await res.json();
      toast(json.success, json.message || 'Account deleted');
      if (json.success) {
        localStorage.clear();
        setCurrentUserId(null);
        location.reload();
      }
    } catch (err) {
      toast(false, 'Could not delete account');
    }
  });
}

/* ============================= PORTFOLIO ============================= */

document.getElementById('portfolioFilesModal').addEventListener('change', async e => {
  const files = Array.from(e.target.files);
  for (const file of files) {
    const desc = await showDescriptionModal(file.name);
    if (!desc) continue;
    const formData = new FormData();
    formData.append('portfolio_file', file);
    Object.keys(desc).forEach(k => formData.append(k, desc[k]));
    try {
      const res = await fetch('/Creative-hub/php/upload_portfolio.php', { method: 'POST', body: formData });
      const json = await res.json();
      toast(json.success, json.message);
      if (json.success) appendPortfolioItem(json.item);
    } catch (err) { toast(false, 'Upload failed'); }
  }
  e.target.value = '';
});
function appendPortfolioItem(item) {
  const grid = document.getElementById('portfolioGridModal');
  if (!grid) return;
  const div = document.createElement('div');
  div.className = 'portfolio-thumb';
  div.dataset.id = item.id;
  div.innerHTML = `
    <div class="portfolio-media" onclick="openPortfolioViewer('${item.file_path}', '${item.file_type}', '${item.title.replace(/'/g, "\\'")}', '${item.description ? item.description.replace(/'/g, "\\'") : ''}')">
      ${item.file_type === 'image' ? `<img src="${item.file_path}" alt="${item.title}">` : `<video src="${item.file_path}" muted></video>`}
      <div class="play-overlay" style="${item.file_type === 'video' ? 'display:flex;' : 'display:none;'}"><i class="fas fa-play"></i></div>
    </div>
    <div class="portfolio-info">
      <h4>${item.title || 'Untitled'}</h4>
      ${item.description ? `<p>${item.description}</p>` : '<p>No description</p>'}
      ${item.category ? `<span class="portfolio-category">${item.category}</span>` : ''}
      <span class="portfolio-visibility" style="display:inline-block;margin-top:0.25rem;font-size:0.8rem;color:var(--text-light);">
        ${item.visibility === 'private' ? '<i class="fas fa-lock"></i> Private' : '<i class="fas fa-globe-africa"></i> Public'}
      </span>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.25rem;gap:0.25rem;">
      <button class="btn-secondary" style="flex:1;font-size:0.75rem;padding:0.25rem 0.5rem;" onclick="editPortfolioItem(${item.id})">Edit</button>
      <button class="delete" style="flex:0;" onclick="deletePortfolioItem(${item.id})">&times;</button>
    </div>
  `;
  grid.appendChild(div);
}
async function editPortfolioItem(id) {
  const item = portfolioItems[id];
  if (!item) return;

  const newTitle = prompt('Title:', item.title || '');
  if (newTitle === null) return;
  const newDesc  = prompt('Description:', item.description || '');
  if (newDesc === null) return;
  const newCat   = prompt('Category:', item.category || '');
  if (newCat === null) return;
  const newTags  = prompt('Tags (comma separated):', item.tags || '');
  if (newTags === null) return;
  const visibility = prompt("Visibility (public/private):", item.visibility || 'public');
  if (visibility === null) return;

  try {
    const res = await fetch('/Creative-hub/php/update_portfolio.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        title: newTitle,
        description: newDesc,
        category: newCat,
        tags: newTags,
        visibility: visibility === 'private' ? 'private' : 'public'
      })
    });
    const json = await res.json();
    toast(json.success, json.message || 'Update complete');
    if (json.success) {
      // refresh items so UI matches latest data
      await loadUserPortfolio();
    }
  } catch (err) {
    toast(false, 'Could not update item');
  }
}
async function deletePortfolioItem(id) {
  if (!confirm('Delete this item?')) return;
  try {
    const res = await fetch('/Creative-hub/php/delete_portfolio.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    const json = await res.json();
    toast(json.success, json.message);
    if (json.success) {
      const elem = document.querySelector(`.portfolio-thumb[data-id="${id}"]`);
      if (elem) elem.remove();
      await loadUserPortfolio();
    }
  } catch (err) { toast(false, 'Delete failed'); }
}
async function loadUserPortfolio() {
  try {
    const res = await fetch('/Creative-hub/php/get_portfolio.php');
    const data = await res.json();
    const grid = document.getElementById('portfolioGridModal');
    if (!grid) return;
    grid.innerHTML = '';
    // cache items for editing
    Object.keys(portfolioItems).forEach(k => delete portfolioItems[k]);
    if (data.success && data.items && data.items.length) {
      data.items.forEach(item => {
        portfolioItems[item.id] = item;
        appendPortfolioItem(item);
      });
    }
    else grid.innerHTML = '<p style="text-align:center;color:var(--text-light);grid-column:1/-1;">No items yet. Upload your first work!</p>';
  } catch (err) {
    const grid = document.getElementById('portfolioGridModal');
    if (grid) grid.innerHTML = '<p style="text-align:center;color:red;grid-column:1/-1;">Error loading portfolio</p>';
  }
}

/* ============================= PROJECTS ============================= */

let currentProjectId = null;

async function loadProjects() {
  try {
    const res = await fetch('/Creative-hub/php/get_projects.php');
    const data = await res.json();
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    grid.innerHTML = '';
    if (data.success && data.projects && data.projects.length) {
      data.projects.forEach(p => {
        const div = document.createElement('div');
        div.className = 'project-card';
        div.innerHTML = `
          <h3>${p.title}</h3><p>${p.description}</p>
          <div class="project-meta">
            <span><i class="fas fa-user"></i> ${p.creator_name}</span>
            <span><i class="fas fa-users"></i> ${p.team_size} members</span>
            <span><i class="fas fa-tag"></i> ${p.category}</span>
          </div>
          <div class="project-skills">${p.skills_needed ? p.skills_needed.split(',').map(s => `<span class="skill-tag">${s.trim()}</span>`).join('') : ''}</div>
          <div style="display:flex;gap:0.5rem;margin-top:0.5rem;flex-wrap:wrap;">
            <button class="btn-primary" onclick="joinProject(${p.id})">Join Project</button>
            <button class="btn-secondary" onclick="openProjectDetails(${p.id}, '${p.title.replace(/'/g, "\\'")}')">Details</button>
          </div>
        `;
        grid.appendChild(div);
      });
    } else grid.innerHTML = '<p style="text-align:center;color:var(--text-light);">No projects yet. Create the first one!</p>';
  } catch (err) {
    const grid = document.getElementById('projectsGrid');
    if (grid) grid.innerHTML = '<p style="text-align:center;color:red;">Error loading projects</p>';
  }
}

document.getElementById('createProjectBtn').addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  if (!isLoggedIn()) return openModal(loginModal);
  openModal(projectModal);
});

document.getElementById('projectForm').addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  try {
    const res = await fetch('/Creative-hub/php/create_project.php', { method: 'POST', body: new FormData(e.target) });
    const json = await res.json();
    toast(json.success, json.message);
    if (json.success) { closeModal(projectModal); e.target.reset(); loadProjects(); }
  } catch (err) { toast(false, 'Project creation failed'); }
});

async function joinProject(projectId) {
  if (!isLoggedIn()) return openModal(loginModal);
  try {
    const res = await fetch('/Creative-hub/php/join_project.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project_id: projectId })
    });
    const json = await res.json();
    toast(json.success, json.message);
    
    // If successfully joined, open project details modal
    if (json.success) {
      setTimeout(() => openProjectDetails(projectId), 800);
    }
  } catch (err) { toast(false, 'Error joining project'); }
}

async function loadProjectMessages(projectId) {
  try {
    const res = await fetch(`/Creative-hub/php/get_project_messages.php?project_id=${projectId}`);
    const data = await res.json();
    const box = document.getElementById('projectChatBox');
    if (!box) return;
    box.innerHTML = '';
    if (data.success && data.messages && data.messages.length) {
      data.messages.forEach(m => {
        const row = document.createElement('div');
        row.style.marginBottom = '0.5rem';
        row.innerHTML = `<strong>${escapeHTML(m.sender_name)}:</strong> ${escapeHTML(m.message)}<br><small style="color:var(--text-light);">${formatDate(m.created_at)}</small>`;
        box.appendChild(row);
      });
    } else {
      box.innerHTML = '<p style="text-align:center;color:var(--text-light);">No messages yet. Start the discussion!</p>';
    }
    box.scrollTop = box.scrollHeight;
  } catch (err) {
    const box = document.getElementById('projectChatBox');
    if (box) box.innerHTML = '<p style="text-align:center;color:red;">Error loading project chat.</p>';
  }
}

async function loadProjectFiles(projectId) {
  try {
    const res = await fetch(`/Creative-hub/php/get_project_files.php?project_id=${projectId}`);
    const data = await res.json();
    const box = document.getElementById('projectFilesBox');
    if (!box) return;
    box.innerHTML = '';
    if (data.success && data.files && data.files.length) {
      data.files.forEach(f => {
        const row = document.createElement('div');
        row.style.marginBottom = '0.35rem';
        row.innerHTML = `
          <a href="${f.file_path}" target="_blank">${escapeHTML(f.file_name)}</a><br>
          <small style="color:var(--text-light);">Uploaded by ${escapeHTML(f.uploader_name)} · ${formatDate(f.created_at)}</small>
        `;
        box.appendChild(row);
      });
    } else {
      box.innerHTML = '<p style="text-align:center;color:var(--text-light);">No files yet.</p>';
    }
  } catch (err) {
    const box = document.getElementById('projectFilesBox');
    if (box) box.innerHTML = '<p style="text-align:center;color:red;">Error loading files.</p>';
  }
}

const projectFileForm = document.getElementById('projectFileForm');
if (projectFileForm) {
  projectFileForm.addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation();
    if (!currentProjectId) {
      toast(false, 'No project selected');
      return;
    }
    const fileInput = projectFileForm.querySelector('input[type="file"]');
    if (!fileInput || !fileInput.files.length) {
      toast(false, 'Please choose a file');
      return;
    }
    const formData = new FormData();
    formData.append('project_id', currentProjectId);
    formData.append('project_file', fileInput.files[0]);
    try {
      const res = await fetch('/Creative-hub/php/upload_project_file.php', {
        method: 'POST',
        body: formData
      });
      const json = await res.json();
      toast(json.success, json.message);
      if (json.success) {
        fileInput.value = '';
        await loadProjectFiles(currentProjectId);
      }
    } catch (err) {
      toast(false, 'Could not upload file');
    }
  });
}

async function openProjectDetails(projectId, title = null) {
  currentProjectId = projectId;
  const modal = document.getElementById('projectDetailsModal');
  const titleEl = document.getElementById('projectDetailsTitle');
  const metaEl  = document.getElementById('projectDetailsMeta');
  
  // If title not provided, fetch project data from backend
  if (!title) {
    try {
      const res = await fetch(`/Creative-hub/php/get_project_details.php?project_id=${projectId}`);
      const data = await res.json();
      if (data.success && data.project) {
        title = data.project.title;
        if (titleEl) titleEl.textContent = title;
        if (metaEl) metaEl.innerHTML = `
          <strong>Creator:</strong> ${data.project.creator_name} | 
          <strong>Category:</strong> ${data.project.category} | 
          <strong>Team Size:</strong> ${data.project.team_size}
        `;
      } else {
        toast(false, 'Could not load project details');
        return;
      }
    } catch (err) {
      toast(false, 'Error loading project details');
      return;
    }
  } else {
    if (titleEl) titleEl.textContent = title;
    if (metaEl) metaEl.textContent = `Project ID #${projectId}`;
  }
  
  if (modal) openModal(modal);
  loadProjectMessages(projectId);
  loadProjectFiles(projectId);
}

const sendProjectMsgBtn = document.getElementById('sendProjectMsgBtn');
const projectMessageInput = document.getElementById('projectMessageInput');
if (sendProjectMsgBtn && projectMessageInput) {
  sendProjectMsgBtn.addEventListener('click', async () => {
    const text = projectMessageInput.value.trim();
    if (!text) {
      toast(false, 'Type a message for the team');
      return;
    }
    if (!currentProjectId) {
      toast(false, 'No project selected');
      return;
    }
    try {
      const res = await fetch('/Creative-hub/php/send_project_message.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: currentProjectId, message: text })
      });
      const json = await res.json();
      toast(json.success, json.message);
      if (json.success) {
        projectMessageInput.value = '';
        await loadProjectMessages(currentProjectId);
      }
    } catch (err) {
      toast(false, 'Could not send project message');
    }
  });
}

/* ============================= LEARNING RESOURCES ============================= */

async function loadLearningResources() {
  try {
    const catSel  = document.getElementById('resourceCategoryFilter');
    const lvlSel  = document.getElementById('resourceLevelFilter');
    const catVal  = catSel ? catSel.value : '';
    const lvlVal  = lvlSel ? lvlSel.value : '';

    const params = new URLSearchParams();
    if (catVal) params.append('category', catVal);
    if (lvlVal) params.append('skill_level', lvlVal);

    const url = '/Creative-hub/php/get_resources.php' + (params.toString() ? '?' + params.toString() : '');
    const res = await fetch(url);
    const data = await res.json();
    const grid = document.getElementById('learningGrid');
    if (!grid) return;
    grid.innerHTML = '';
    if (data.success && data.resources && data.resources.length) {
      data.resources.forEach(r => {
        const div = document.createElement('div');
        div.className = 'resource-card';
        div.innerHTML = `
          <h3>${r.title}</h3><p>${r.description}</p>
          <div class="resource-meta">
            <span><i class="fas fa-tag"></i> ${r.category}</span>
            <span><i class="fas fa-chart-bar"></i> ${r.skill_level}</span>
            <span><i class="fas fa-user"></i> ${r.contributor_name}</span>
          </div>
          <div class="resource-actions">
            <a href="${r.resource_url || '#'}" class="btn-primary" target="_blank">Access</a>
            <button class="btn-secondary bookmark-btn" data-resource-id="${r.id}"><i class="fas fa-bookmark"></i> Bookmark</button>
            <button class="btn-secondary rate-btn" data-resource-id="${r.id}"><i class="fas fa-star"></i> Rate</button>
          </div>
        `;
        grid.appendChild(div);
      });
      
      // Add event listeners using delegation
      grid.querySelectorAll('.bookmark-btn').forEach(btn => {
        btn.addEventListener('click', () => bookmarkResource(btn.dataset.resourceId));
      });
      
      grid.querySelectorAll('.rate-btn').forEach(btn => {
        btn.addEventListener('click', () => openRating(btn.dataset.resourceId));
      });
    } else grid.innerHTML = '<p style="text-align:center;color:var(--text-light);">No resources match your filters yet.</p>';
  } catch (err) {
    const grid = document.getElementById('learningGrid');
    if (grid) grid.innerHTML = '<p style="text-align:center;color:red;">Error loading resources</p>';
  }
}
const resourceCategoryFilter = document.getElementById('resourceCategoryFilter');
if (resourceCategoryFilter) {
  resourceCategoryFilter.addEventListener('change', () => loadLearningResources());
}
const resourceLevelFilter = document.getElementById('resourceLevelFilter');
if (resourceLevelFilter) {
  resourceLevelFilter.addEventListener('change', () => loadLearningResources());
}

document.getElementById('browseResourcesBtn').addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  if (!isLoggedIn()) return openModal(loginModal);
  openModal(resourceModal);
});
document.getElementById('resourceForm').addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  try {
    const res = await fetch('/Creative-hub/php/upload_resource.php', { method: 'POST', body: new FormData(e.target) });
    const json = await res.json();
    toast(json.success, json.message);
    if (json.success) { closeModal(resourceModal); e.target.reset(); loadLearningResources(); }
  } catch (err) { toast(false, 'Resource upload failed'); }
});
async function bookmarkResource(resourceId) {
  if (!isLoggedIn()) return openModal(loginModal);
  try {
    const res = await fetch('/Creative-hub/php/bookmark_resource.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource_id: resourceId })
    });
    const json = await res.json();
    toast(json.success, json.message);
  } catch (err) { toast(false, 'Error bookmarking'); }
}
function openRating(resourceId) {
  console.log('openRating called with ID:', resourceId);
  if (!isLoggedIn()) {
    console.log('User not logged in, opening login modal');
    return openModal(loginModal);
  }
  currentResourceId = resourceId;
  console.log('Opening rating modal for resource:', currentResourceId);
  const modal = document.getElementById('ratingModal');
  if (modal) {
    openModal(modal);
  } else {
    console.error('ratingModal not found in DOM');
    toast(false, 'Rating modal not available');
  }
}
document.getElementById('submitRatingBtn').addEventListener('click', async () => {
  const rating = document.getElementById('ratingSelect').value;
  const comment = document.getElementById('ratingComment').value;
  try {
    const res = await fetch('/Creative-hub/php/rate_resource.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource_id: currentResourceId, rating, comment })
    });
    const json = await res.json();
    toast(json.success, json.message);
    closeModal(ratingModal);
  } catch (err) { toast(false, 'Rating failed'); }
});
let messageSendHandler = null;
let messageCheckInterval = null;

document.getElementById('messagesLink').addEventListener('click', e => {
  e.preventDefault(); 
  e.stopPropagation();
  e.stopImmediatePropagation();
  
  console.log('Messages clicked, currentUserId:', currentUserId);
  
  // Use isLoggedIn() function
  if (!isLoggedIn()) {
    toast(false, 'Please login first');
    openModal(loginModal);
    return;
  }
  
  // Explicitly ensure we're opening the messages modal
  if (messagesModal) {
    openModal(messagesModal);
    refreshConversations();
    setupMessageSending();
    startMessageCheck();
    refreshUnreadCount();
  }
});

function startMessageCheck() {
  // Clear any existing interval
  if (messageCheckInterval) {
    clearInterval(messageCheckInterval);
  }
  
  // Check for new messages every 3 seconds if a conversation is open
  messageCheckInterval = setInterval(() => {
    if (currentConvoId) {
      loadMessages(currentConvoId, true); // true = silent update
    }
    refreshUnreadCount();
  }, 3000);
}

function stopMessageCheck() {
  if (messageCheckInterval) {
    clearInterval(messageCheckInterval);
    messageCheckInterval = null;
  }
}

function setupMessageSending() {
  const btn = document.getElementById('sendMsgBtn');
  const input = document.getElementById('messageInput');
  if (!btn || !input) return;
  
  if (messageSendHandler) {
    btn.removeEventListener('click', messageSendHandler);
  }
  
  messageSendHandler = async () => {
    const content = input.value.trim();
    if (!content) {
      toast(false, 'Please type a message');
      return;
    }
    if (!currentConvoId) {
      toast(false, 'Please select a conversation first');
      return;
    }
    
    const originalContent = content;
    input.value = '';
    input.disabled = true;
    btn.disabled = true;
    
    try {
      const res = await fetch('/Creative-hub/php/send_message.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          conversation_id: parseInt(currentConvoId), 
          content: originalContent 
        })
      });
      
      const json = await res.json();
      
      if (json.success) {
        await loadMessages(currentConvoId, true);
        refreshConversations();
        refreshUnreadCount();
        toast(true, 'Message sent');
      } else {
        toast(false, json.message || 'Failed to send message');
        input.value = originalContent;
      }
    } catch (err) {
      console.error('Send message error:', err);
      toast(false, 'Connection error. Check console for details.');
      input.value = originalContent;
    } finally {
      input.disabled = false;
      btn.disabled = false;
      input.focus();
    }
  };
  
  btn.addEventListener('click', messageSendHandler);
  
  input.onkeypress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      messageSendHandler();
    }
  };
}

async function refreshConversations() {
  try {
    const res = await fetch('/Creative-hub/php/get_conversations.php');
    const data = await res.json();
    const list = document.getElementById('conversationsList');
    if (!list) return;
    list.innerHTML = '';
    
    if (data.success && data.conversations && data.conversations.length) {
      data.conversations.forEach(c => {
        const div = document.createElement('div');
        div.className = 'convo-item';
        div.style.cssText = `
          padding: 0.75rem;
          border-bottom: 1px solid #e0e0e0;
          cursor: pointer;
          transition: background 0.2s;
          border-radius: 4px;
          margin-bottom: 0.25rem;
        `;
        div.onmouseover = () => div.style.background = '#f5f5f5';
        div.onmouseout = () => div.style.background = 'white';
        
        div.innerHTML = `
          <strong style="color:#333;font-size:0.95rem;">${c.other_name}</strong><br>
          <small style="color:#666;font-size:0.85rem;">${c.last_message || 'No messages yet'}</small>
        `;
        div.onclick = () => openConversation(c.conversation_id, c.other_name);
        list.appendChild(div);
      });
      
      // Update message badge - count conversations
      const badge = document.getElementById('msgBadge');
      if (badge) {
        const count = data.conversations.length;
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
      }
    } else {
      list.innerHTML = '<p style="padding:.5rem;color:var(--text-light);text-align:center;">No conversations yet.</p>';
      const badge = document.getElementById('msgBadge');
      if (badge) badge.style.display = 'none';
    }
  } catch (err) { 
    console.error('Refresh conversations error:', err);
    toast(false, 'Error loading conversations'); 
  }
}
function openConversation(id, name) {
  currentConvoId = id;
  document.getElementById('chatHeader').textContent = name;
  const box = document.getElementById('chatBox');
  if (box) box.innerHTML = '<p style="color:var(--text-light);text-align:center;">Loading messages...</p>';
  loadMessages(id, false);
  refreshUnreadCount();
}

async function loadMessages(conversationId, silent = false) {
  try {
    const res = await fetch(`/Creative-hub/php/get_messages.php?conversation_id=${conversationId}`);
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    const box = document.getElementById('chatBox');
    if (!box) return;
    
    // Always clear for fresh load - prevents duplicates
    if (!silent) {
      box.innerHTML = '';
    }
    
    if (data.success && data.messages && data.messages.length) {
      // Remove duplicates based on message ID
      const uniqueMessages = [];
      const seenIds = new Set();
      
      data.messages.forEach(m => {
        if (!seenIds.has(m.id)) {
          seenIds.add(m.id);
          uniqueMessages.push(m);
        }
      });
      
      if (silent) {
        // For silent updates, only add NEW messages
        const existingMessages = box.querySelectorAll('div[data-msg-id]');
        const existingIds = Array.from(existingMessages).map(el => el.dataset.msgId);
        uniqueMessages.forEach(m => {
          if (!existingIds.includes(String(m.id))) {
            appendMessage(m);
          }
        });
      } else {
        // Full load - clear and add all
        box.innerHTML = '';
        uniqueMessages.forEach(m => appendMessage(m));
      }
    } else if (!silent) {
      box.innerHTML = '<p style="color:var(--text-light);text-align:center;padding:2rem;">Start the conversation!</p>';
    }
    
    box.scrollTop = box.scrollHeight;
  } catch (err) { 
    console.error('Load messages error:', err);
    if (!silent) {
      const box = document.getElementById('chatBox');
      if (box) box.innerHTML = '<p style="color:red;text-align:center;">Error loading messages. Please try again.</p>';
      toast(false, 'Error loading messages'); 
    }
  }
}
function appendMessage(m) {
  const box = document.getElementById('chatBox');
  if (!box) return;
  
  const isOwn = String(m.sender_id) === String(currentUserId);
  const messageId = m.id ? String(m.id) : `${m.sender_id}-${m.sent_at}-${Date.now()}`;
  
  const wrapper = document.createElement('div');
  wrapper.className = `chat-message${isOwn ? ' own' : ''}`;
  wrapper.dataset.msgId = messageId;
  
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.innerHTML = escapeHTML(m.content || '').replace(/\n/g, '<br>');
  
  const meta = document.createElement('small');
  meta.className = 'chat-meta';
  const date = m.sent_at ? new Date(m.sent_at) : new Date();
  meta.textContent = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  wrapper.appendChild(bubble);
  wrapper.appendChild(meta);
  box.appendChild(wrapper);
  box.scrollTop = box.scrollHeight;
}

/* ============================= USER SEARCH ============================= */
function initDiscoveryButton() {
  const messagesLink = document.getElementById('messagesLink');
  if (!messagesLink || document.getElementById('searchUsersBtn')) return;
  
  const discoveryHTML = '<a href="#" class="nav-link" id="searchUsersBtn" style="display:none;">Discover</a>';
  messagesLink.insertAdjacentHTML('afterend', discoveryHTML);
  
  // Add click handler immediately after creating button
  const searchBtn = document.getElementById('searchUsersBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', function(e) {
      e.preventDefault(); 
      e.stopPropagation();
      
      console.log('Discovery clicked, currentUserId:', currentUserId);
      
      // Use isLoggedIn() function
      if (!isLoggedIn()) {
        toast(false, 'Please login first');
        openModal(loginModal);
        return;
      }
      openModal(searchModal);
    });
  }
}

document.getElementById('searchBtn').addEventListener('click', async () => {
  const q = document.getElementById('searchInput').value.trim();
  const country = document.getElementById('filterCountry').value;
  try {
    const res = await fetch(`/Creative-hub/php/search_users.php?q=${encodeURIComponent(q)}&country=${encodeURIComponent(country)}`);
    const data = await res.json();
    const box = document.getElementById('searchResults');
    if (!box) return;
    box.innerHTML = '';
    if (data.success && data.users.length) {
      data.users.forEach(u => {
        const div = document.createElement('div');
        div.style.cssText = 'display:flex;align-items:center;gap:.5rem;padding:.5rem;border-bottom:1px solid #eee;';
        
        // Use placeholder avatar if missing
        const avatarUrl = u.profile_picture || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name) + '&background=007bff&color=fff';
        
        div.innerHTML = `
          <img src="${avatarUrl}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=007bff&color=fff'">
          <div style="flex:1;">
            <strong>${u.name}</strong><br><small>${u.country}${u.city ? ', ' + u.city : ''} · ${u.skills || ''}</small>
          </div>
          <button class="btn-secondary" onclick="startConversation(${u.id})">Message</button>
          <button class="btn-secondary" onclick="followUser(${u.id})">Follow</button>
        `;
        box.appendChild(div);
      });
    } else box.innerHTML = '<p style="color:var(--text-light);">No users found.</p>';
  } catch (err) { 
    console.error('Search error:', err);
    toast(false, 'Search error'); 
  }
});

async function startConversation(userId) {
  try {
    const res = await fetch('/Creative-hub/php/start_conversation.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId })
    });
    const json = await res.json();
    if (json.success) {
      closeModal(searchModal);
      openModal(messagesModal);
      setupMessageSending();
      refreshConversations();
      openConversation(json.conversation_id, json.other_name);
    }
  } catch (err) { toast(false, 'Error starting conversation'); }
}
async function followUser(userId) {
  try {
    const res = await fetch('/Creative-hub/php/follow_user.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ follow_id: userId })
    });
    const json = await res.json();
    toast(json.success, json.message);
  } catch (err) { toast(false, 'Follow failed'); }
}

/* ============================= ADMIN DASHBOARD ============================= */
function ensureAdminUI() {
  if (adminInitialized) return;
  adminInitialized = true;
  const tabButtons = document.querySelectorAll('.admin-tab');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => setAdminTab(btn.dataset.adminTab));
  });
  setAdminTab(adminState.tab);
  
  const refreshBtn = document.getElementById('adminRefreshBtn');
  if (refreshBtn) refreshBtn.addEventListener('click', loadAdminData);
  
  const forceSyncBtn = document.getElementById('adminForceSyncBtn');
  if (forceSyncBtn) forceSyncBtn.addEventListener('click', () => {
    toast(true, 'Requesting latest platform data...');
    loadAdminData();
  });
  
  const flaggedFilter = document.getElementById('flaggedFilter');
  if (flaggedFilter) flaggedFilter.addEventListener('change', e => {
    adminState.flaggedFilter = e.target.value;
    renderFlaggedContent();
  });
  
  const contentFilter = document.getElementById('adminContentFilter');
  if (contentFilter) contentFilter.addEventListener('change', e => {
    adminState.contentFilter = e.target.value;
    renderAdminContent();
  });
  const contentSearch = document.getElementById('adminContentSearch');
  if (contentSearch) contentSearch.addEventListener('input', e => {
    adminState.contentSearch = e.target.value.toLowerCase();
    renderAdminContent();
  });
  
  const userFilter = document.getElementById('adminUserFilter');
  if (userFilter) userFilter.addEventListener('change', e => {
    adminState.userFilter = e.target.value;
    renderAdminUsers(adminState.users);
  });
  const userSearch = document.getElementById('adminUserSearch');
  if (userSearch) userSearch.addEventListener('input', e => {
    adminState.userSearch = e.target.value.toLowerCase();
    renderAdminUsers(adminState.users);
  });
}
async function checkAdmin() {
  try {
    const res = await fetch('/Creative-hub/php/check_admin.php');
    const json = await res.json();
    if (json.success && json.is_admin) {
      if (!document.getElementById('adminBtn')) {
        // Add admin button in userBar before logout button
        const userBar = document.getElementById('userBar');
        const logoutBtn = document.getElementById('logoutBtn');
        if (userBar && logoutBtn) {
          logoutBtn.insertAdjacentHTML('beforebegin', `<button class="btn-admin" id="adminBtn"><i class="fas fa-shield-alt"></i> Admin</button>`);
        }
        const adminBtn = document.getElementById('adminBtn');
        if (adminBtn && !adminButtonListenerAdded) {
          adminButtonListenerAdded = true; // Prevent duplicate listeners
          adminBtn.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Admin button clicked - redirecting to admin page');
            window.location.href = '/Creative-hub/admin.html';
          }, { once: false }); // Allow multiple clicks but only one listener
        } else if (!adminBtn) {
          console.error('Admin button element not found after creation');
        }
      }
      ensureAdminUI();
    }
  } catch (err) {
    console.warn('Admin check failed:', err);
  }
}
async function loadAdminData() {
  const refreshBtn = document.getElementById('adminRefreshBtn');
  if (refreshBtn) {
    refreshBtn.disabled = true;
    refreshBtn.textContent = 'Refreshing...';
  }
  try {
    const [statsRes, flaggedRes, usersRes, projectsRes, resourcesRes, portfolioRes] = await Promise.allSettled([
      getJSON('/Creative-hub/php/admin_stats.php'),
      getJSON('/Creative-hub/php/flagged_content.php'),
      getJSON('/Creative-hub/php/admin_users.php'),
      getJSON('/Creative-hub/php/get_projects.php'),
      getJSON('/Creative-hub/php/get_resources.php'),
      getJSON('/Creative-hub/php/get_public_portfolio.php')
    ]);
    
    const unwrap = res => res.status === 'fulfilled' ? res.value : null;
    const stats = unwrap(statsRes);
    const flagged = unwrap(flaggedRes);
    const users = unwrap(usersRes);
    const projects = unwrap(projectsRes);
    const resources = unwrap(resourcesRes);
    const portfolio = unwrap(portfolioRes);
    
    adminState.flagged = flagged?.flagged || [];
    adminState.users = users?.users || [];
    adminState.datasets = {
      projects: projects?.projects || [],
      resources: resources?.resources || [],
      portfolio: portfolio?.items || []
    };
    
    renderAdminOverview(stats);
    renderFlaggedContent();
    renderAdminUsers(adminState.users);
    renderAdminContent();
    renderAdminActivity();
    
    if (!stats?.success) {
      toast(false, 'Failed to refresh platform stats');
    }
  } catch (err) {
    console.error('Admin data error:', err);
    toast(false, 'Unable to load admin data');
    // Safety: ensure scrolling is restored on error
    setTimeout(() => forceRestoreScroll(), 500);
  } finally {
    if (refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.textContent = 'Refresh Data';
    }
  }
}
function setAdminTab(tab) {
  adminState.tab = tab;
  document.querySelectorAll('.admin-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.adminTab === tab);
  });
  document.querySelectorAll('[data-admin-section]').forEach(section => {
    if (section.dataset.adminSection === tab) {
      section.removeAttribute('hidden');
    } else {
      section.setAttribute('hidden', 'hidden');
    }
  });
}
function renderAdminOverview(stats) {
  const grid = document.getElementById('adminStatsGrid');
  const detail = document.getElementById('adminStats');
  if (!grid || !detail) return;
  if (!stats || !stats.success) {
    grid.innerHTML = '<p class="panel-subtitle">Stats unavailable. Try refreshing.</p>';
    detail.innerHTML = '<p class="panel-subtitle">Stats unavailable.</p>';
    return;
  }
  const cards = [
    { label: 'Creatives', value: stats.users, hint: 'Total registered users' },
    { label: 'Projects', value: stats.projects, hint: 'Active collaboration spaces' },
    { label: 'Resources', value: stats.resources, hint: 'Learning items shared' },
    { label: 'Portfolio', value: stats.portfolio_items, hint: 'Showcase entries' },
    { label: 'Flagged', value: adminState.flagged.length, hint: 'Awaiting moderation' }
  ];
  grid.innerHTML = cards.map(card => `
    <div class="admin-stat-card">
      <span>${card.label}</span>
      <strong>${formatNumber(card.value || 0)}</strong>
      <small>${card.hint || ''}</small>
    </div>
  `).join('');
  
  detail.innerHTML = `
    <p>Total projects live: <strong>${formatNumber(stats.projects || 0)}</strong></p>
    <p>Resources shared this week: <strong>${formatNumber(stats.resources || 0)}</strong></p>
    <p>Portfolio submissions: <strong>${formatNumber(stats.portfolio_items || 0)}</strong></p>
    <p>Items waiting review: <strong>${formatNumber(adminState.flagged.length)}</strong></p>
  `;
}
function renderFlaggedContent() {
  const box = document.getElementById('flaggedList');
  if (!box) return;
  const selected = adminState.flaggedFilter;
  const filtered = adminState.flagged.filter(item => {
    const type = item.title ? 'projects' : 'portfolio';
    return selected === 'all' || selected === type;
  });
  if (!filtered.length) {
    box.innerHTML = '<p class="panel-subtitle">No flagged items 🎉</p>';
    return;
  }
  box.innerHTML = filtered.map(item => {
    const type = item.title ? 'Project' : 'Portfolio';
    const subject = item.title || item.portfolio_title || 'Content item';
    return `
      <div class="flagged-card">
        <strong>${escapeHTML(subject)}</strong>
        <p>${type} by ${escapeHTML(item.user_name || 'Unknown')}</p>
        <small>${item.reason ? escapeHTML(item.reason) : 'No reason provided'}</small>
        <div class="flagged-actions">
          <button class="btn-secondary btn-compact" onclick="moderateItem(${item.id}, 'approve')">Approve</button>
          <button class="btn-secondary btn-compact" onclick="moderateItem(${item.id}, 'remove')">Remove</button>
        </div>
      </div>
    `;
  }).join('');
}
function renderAdminContent() {
  const list = document.getElementById('adminContentList');
  if (!list) return;
  const filter = adminState.contentFilter;
  const search = adminState.contentSearch;
  const dataset = adminState.datasets[filter] || [];
  const filtered = dataset.filter(item => {
    const field = `${item.title || ''} ${item.creator_name || item.contributor_name || item.user_name || ''}`.toLowerCase();
    return !search || field.includes(search);
  });
  if (!filtered.length) {
    list.innerHTML = '<p class="empty-state">No records match your filters.</p>';
    return;
  }
  const template = filtered.slice(0, 10).map(item => {
    const sectionTarget = filter === 'projects' ? 'projects' : filter === 'resources' ? 'learning' : 'portfolio';
    const baseMeta = filter === 'projects'
      ? `<span><i class="fas fa-user"></i> ${escapeHTML(item.creator_name || 'Unknown')}</span>
         <span><i class="fas fa-users"></i> ${item.team_size || 0} spots</span>
         <span><i class="fas fa-tag"></i> ${escapeHTML(item.category || 'General')}</span>`
      : filter === 'resources'
        ? `<span><i class="fas fa-user"></i> ${escapeHTML(item.contributor_name || 'Unknown')}</span>
           <span><i class="fas fa-chart-line"></i> ${escapeHTML(item.skill_level || 'All levels')}</span>
           <span><i class="fas fa-tag"></i> ${escapeHTML(item.category || 'General')}</span>`
        : `<span><i class="fas fa-user"></i> ${escapeHTML(item.user_name || 'Unknown')}</span>
           <span><i class="fas fa-photo-video"></i> ${escapeHTML(item.file_type || 'media')}</span>`;
    const rawDescription = (item.description || item.summary || '').trim();
    const description = rawDescription
      ? `${rawDescription.slice(0, 160)}${rawDescription.length > 160 ? '...' : ''}`
      : 'No description provided.';
    return `
      <div class="admin-content-card">
        <div>
          <strong>${escapeHTML(item.title || 'Untitled')}</strong>
          <p class="panel-subtitle">${escapeHTML(description)}</p>
        </div>
        <div class="admin-content-meta">${baseMeta}</div>
        <div class="admin-content-actions">
          <button class="btn-secondary btn-compact" onclick="focusSection('${sectionTarget}')">Open</button>
          <button class="btn-secondary btn-compact" onclick="copyContentSummary('${encodeURIComponent(item.title || 'Untitled')}', '${sectionTarget}')">Share</button>
        </div>
      </div>
    `;
  }).join('');
  list.innerHTML = template;
}
function renderAdminUsers(users = []) {
  const tbody = document.getElementById('adminUserTableBody');
  if (!tbody) {
    console.error('adminUserTableBody not found');
    return;
  }
  console.log('Rendering', users.length, 'users');
  if (!users.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-light);padding:2rem;">No users found.</td></tr>';
    return;
  }
  const query = adminState.userSearch;
  const filter = adminState.userFilter;
  const filtered = users.filter(user => {
    const target = `${user.name} ${user.email}`.toLowerCase();
    const matchesSearch = !query || target.includes(query);
    let matchesFilter = true;
    if (filter === 'suspended') matchesFilter = Number(user.is_suspended) === 1;
    else if (filter === 'admins') matchesFilter = Number(user.is_admin) === 1;
    else if (filter === 'active') matchesFilter = Number(user.is_suspended) !== 1;
    return matchesSearch && matchesFilter;
  }).slice(0, 15);
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-light);padding:2rem;">No users match your filters.</td></tr>';
    return;
  }
  let rows = '';
  filtered.forEach(user => {
    const encodedLabel = encodeURIComponent(user.name || user.username || 'this user');
    rows += `
      <tr>
        <td>${escapeHTML(user.name || '')}</td>
        <td>${escapeHTML(user.username || '')}</td>
        <td>${escapeHTML(user.email || '')}</td>
        <td>${escapeHTML(user.country || 'N/A')}</td>
        <td><span class="status-pill ${Number(user.is_suspended) === 1 ? 'warning' : 'success'}">${Number(user.is_suspended) === 1 ? 'Suspended' : 'Active'}</span></td>
        <td><span class="status-pill ${Number(user.is_admin) === 1 ? 'info' : ''}">${Number(user.is_admin) === 1 ? 'Admin' : 'Member'}</span></td>
        <td>
          <div class="admin-content-actions">
            <button class="btn-secondary btn-compact" onclick="adminUserAction(${user.id}, '${Number(user.is_suspended) === 1 ? 'restore' : 'suspend'}')">
              ${Number(user.is_suspended) === 1 ? 'Restore' : 'Suspend'}
            </button>
            <button class="btn-secondary btn-compact" onclick="adminUserAction(${user.id}, '${Number(user.is_admin) === 1 ? 'demote' : 'promote'}')">
              ${Number(user.is_admin) === 1 ? 'Remove Admin' : 'Promote'}
            </button>
            <button class="btn-danger btn-compact" data-user="${encodedLabel}" onclick="confirmAdminDelete(${user.id}, this.dataset.user)">Delete</button>
          </div>
        </td>
      </tr>
    `;
  });
  tbody.innerHTML = rows;
}
function renderAdminActivity() {
  const box = document.getElementById('adminActivity');
  if (!box) return;
  const events = [];
  adminState.flagged.slice(0, 5).forEach(item => {
    events.push({
      label: 'Flagged content',
      detail: `${item.user_name || 'Member'} flagged ${item.title || item.portfolio_title || 'an item'}`,
      date: item.created_at
    });
  });
  adminState.users.slice(0, 5).forEach(user => {
    events.push({
      label: 'New creative',
      detail: `${user.name} joined from ${user.country || 'Unknown'}`,
      date: user.created_at
    });
  });
  adminState.datasets.projects.slice(0, 5).forEach(project => {
    events.push({
      label: 'Project created',
      detail: `${project.creator_name || 'Member'} posted ${project.title || 'a new project'}`,
      date: project.created_at
    });
  });
  adminState.datasets.resources.slice(0, 5).forEach(resource => {
    events.push({
      label: 'Resource shared',
      detail: `${resource.contributor_name || 'Member'} shared ${resource.title || 'a resource'}`,
      date: resource.created_at
    });
  });
  adminState.datasets.portfolio.slice(0, 5).forEach(item => {
    events.push({
      label: 'Portfolio upload',
      detail: `${item.user_name || 'Member'} uploaded ${item.title || 'a piece'}`,
      date: item.uploaded_at
    });
  });
  events.sort((a, b) => new Date(b.date || Date.now()) - new Date(a.date || Date.now()));
  const latest = events.slice(0, 8);
  if (!latest.length) {
    box.innerHTML = '<p class="empty-state">No recent activity.</p>';
    return;
  }
  box.innerHTML = `
    <div class="admin-activity">
      ${latest.map(activity => `
        <div class="activity-item">
          <strong>${activity.label}</strong>
          <small>${formatDate(activity.date)}</small>
          <p>${escapeHTML(activity.detail)}</p>
        </div>
      `).join('')}
    </div>
  `;
}
function focusSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) {
    toast(false, 'Section not found on page');
    return;
  }
  closeModal(adminModal);
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
async function copyContentSummary(encodedTitle, sectionId) {
  const title = decodeURIComponent(encodedTitle);
  const url = `${location.origin}${location.pathname}#${sectionId}`;
  const payload = `Review "${title}" on Creative Hub: ${url}`;
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      throw new Error('Clipboard API unavailable');
    }
    await navigator.clipboard.writeText(payload);
    toast(true, 'Share link copied');
  } catch (err) {
    console.warn('Clipboard copy failed:', err);
    toast(false, 'Clipboard not available');
  }
}
async function moderateItem(id, action) {
  try {
    const res = await fetch('/Creative-hub/php/moderate_item.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action })
    });
    const json = await res.json();
    toast(json.success, json.message);
    loadAdminData();
  } catch (err) {
    toast(false, 'Moderation failed');
  }
}
async function adminUserAction(userId, action) {
  try {
    const res = await fetch('/Creative-hub/php/admin_user_action.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, action })
    });
    const json = await res.json();
    toast(json.success, json.message || 'Action completed');
    loadAdminData();
  } catch (err) {
    toast(false, 'Action failed');
  }
}
function confirmAdminDelete(userId, encodedLabel = '') {
  const label = encodedLabel ? decodeURIComponent(encodedLabel) : 'this user';
  if (!confirm(`Delete ${label}? This cannot be undone.`)) return;
  adminUserAction(userId, 'delete');
}

/* ============================= HERO BUTTONS ============================= */
document.getElementById('getStartedBtn').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openModal(signupModal); });
document.getElementById('explorePortfolioBtn').addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  document.getElementById('portfolio').scrollIntoView({ behavior: 'smooth' });
});
document.getElementById('viewAllPortfolioBtn').addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  if (!isLoggedIn()) return openModal(loginModal);
  openModal(profileModal);
});

/* ============================= CONTACT FORM ============================= */
document.getElementById('contactForm').addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  try {
    const res = await fetch('/Creative-hub/php/contact.php', { method: 'POST', body: new FormData(e.target) });
    const json = await res.json();
    toast(json.success, json.message);
    if (json.success) e.target.reset();
  } catch (err) { toast(false, 'Message failed'); }
});

/* ============================= DESCRIPTION MODAL FOR PORTFOLIO ============================= */
function showDescriptionModal(filename) {
  return new Promise(resolve => {
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.style.display = 'flex';
    modal.innerHTML = `
      <div class="modal-content" style="max-width:500px;">
        <span class="close" onclick="window.currentDescModalResolver && window.currentDescModalResolver(null)">&times;</span>
        <h2>Add Description</h2>
        <p style="margin-bottom:1.5rem;color:var(--text-light);">Adding: <strong>${filename}</strong></p>
        <form id="descForm">
          <div class="form-group"><label>Title *</label><input type="text" id="itemTitle" name="title" value="${filename.replace(/\.[^/.]+$/, "")}" required></div>
          <div class="form-group"><label>Description</label><textarea id="itemDesc" name="description" rows="4" placeholder="Describe your creative work..."></textarea></div>
          <div class="form-group"><label>Category *</label>
            <select id="itemCategory" name="category" required>
              <option value="">Select Category</option><option value="design">Design</option><option value="photography">Photography</option><option value="illustration">Illustration</option><option value="animation">Animation</option><option value="film">Film/Video</option><option value="music">Music</option><option value="writing">Writing</option><option value="other">Other</option>
            </select>
          </div>
          <div class="form-group"><label>Tags (comma separated)</label><input type="text" id="itemTags" name="tags" placeholder="e.g., african, art, digital"></div>
          <div class="form-actions"><button type="button" class="btn-secondary" onclick="window.currentDescModalResolver && window.currentDescModalResolver(null)">Cancel</button><button type="submit" class="btn-primary">Upload Item</button></div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    window.currentDescModalResolver = resolve;
    modal.querySelector('#descForm').onsubmit = e => {
      e.preventDefault(); e.stopPropagation();
      const formData = new FormData(e.target);
      const desc = { title: formData.get('title').trim(), description: formData.get('description').trim(), category: formData.get('category'), tags: formData.get('tags').trim() };
      if (!desc.title || !desc.category) { toast(false, 'Title and category required'); return; }
      modal.remove(); window.currentDescModalResolver = null; resolve(desc);
    };
    modal.onclick = e => { if (e.target === modal) { modal.remove(); window.currentDescModalResolver = null; resolve(null); } };
  });
}

/* ============================= PORTFOLIO VIEWER ============================= */
function openPortfolioViewer(filePath, fileType, title, description) {
  const modal = document.createElement('div');
  modal.className = 'modal show';
  modal.style.cssText = 'display:flex;z-index:10000;';
  modal.innerHTML = `
    <div class="modal-content" style="max-width:95vw;max-height:95vh;background:transparent;box-shadow:none;">
      <span class="close" onclick="this.parentElement.parentElement.remove()" style="color:white;font-size:2rem;position:fixed;top:20px;right:20px;z-index:10001;">&times;</span>
      <div style="display:flex;justify-content:center;align-items:center;height:100%;">
        ${fileType === 'image' ? `<img src="${filePath}" alt="${title}" style="max-width:90vw;max-height:80vh;object-fit:contain;">` : `<video src="${filePath}" controls autoplay style="max-width:90vw;max-height:80vh;"></video>`}
      </div>
      <div style="position:fixed;bottom:20px;left:0;right:0;text-align:center;color:white;background:rgba(0,0,0,0.7);padding:10px;">
        <h3 style="margin:0 0 5px 0;">${title}</h3>
        ${description ? `<p style="margin:0;">${description}</p>` : ''}
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.onclick = e => { if (e.target === modal) modal.remove(); };
  const closeHandler = e => { if (e.key === 'Escape') { modal.remove(); document.removeEventListener('keydown', closeHandler); } };
  document.addEventListener('keydown', closeHandler);
}

/* ============================= PUBLIC PORTFOLIO ============================= */
async function loadPublicPortfolio() {
  try {
    const res = await fetch('/Creative-hub/php/get_public_portfolio.php');
    const data = await res.json();
    const grid = document.getElementById('publicPortfolioGrid');
    if (!grid) return;
    grid.innerHTML = '';
    if (data.success && data.items && data.items.length) {
      data.items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'portfolio-item';
        div.innerHTML = `
          <div class="portfolio-media" onclick="openPortfolioViewer('${item.file_path}', '${item.file_type}', '${item.title.replace(/'/g, "\\'")}', 'By ${item.user_name}')">
            ${item.file_type === 'image' ? `<img src="${item.file_path}" alt="${item.title}">` : `<video src="${item.file_path}" muted></video>`}
            <div class="play-overlay" style="${item.file_type === 'video' ? 'display:flex;' : 'display:none;'}"><i class="fas fa-play"></i></div>
          </div>
          <div class="portfolio-overlay"><h4>${item.title || 'Untitled'}</h4><p>By ${item.user_name || 'Unknown'}</p>${item.category ? `<span class="portfolio-category">${item.category}</span>` : ''}</div>
        `;
        grid.appendChild(div);
      });
    } else grid.innerHTML = '<p style="text-align:center;color:var(--text-light);grid-column:1/-1;">No public items yet.</p>';
  } catch (err) {
    const grid = document.getElementById('publicPortfolioGrid');
    if (grid) grid.innerHTML = '<p style="text-align:center;color:red;grid-column:1/-1;">Error loading portfolio</p>';
  }
}

/* ============================= PAGE INIT ============================= */
window.addEventListener('DOMContentLoaded', () => {
  console.log('=== PAGE LOADED ===');
  console.log('localStorage userId:', localStorage.getItem('userId'));
  console.log('localStorage userLoggedIn:', localStorage.getItem('userLoggedIn'));
  console.log('localStorage userName:', localStorage.getItem('userName'));
  
  initDiscoveryButton();
  checkLoginState();
  
  console.log('After checkLoginState, currentUserId:', currentUserId);
  
  loadPublicPortfolio();
  loadProjects();
  loadLearningResources();
  
  const myProfileBtn = document.getElementById('myProfileBtn');
  if (myProfileBtn) {
    myProfileBtn.addEventListener('click', e => {
      e.preventDefault(); 
      e.stopPropagation();
      
      console.log('My Profile clicked, currentUserId:', currentUserId);
      
      // Use isLoggedIn() function
      if (!isLoggedIn()) {
        toast(false, 'Please login first');
        openModal(loginModal);
        return;
      }
      openModal(profileModal);
    });
  }
  
  // Close message check when modal closes
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal && modal.id === 'messagesModal') {
        stopMessageCheck();
      }
    });
  });
});

function checkLoginState() {
  const logged = localStorage.getItem('userLoggedIn') === 'true';
  const name = localStorage.getItem('userName');
  const uid  = localStorage.getItem('userId');
  const openAdmin = localStorage.getItem('openAdminOnLoad') === 'true';
  
  console.log('Checking login state:', { logged, name, uid, openAdmin });
  
  if (logged && name && uid) {
    // CRITICAL: Set as string to match localStorage type
    setCurrentUserId(String(uid));
    
    // Show UI elements
    showUserBar(name);
    
    // Load data
    loadUserData();
    loadProjects();
    loadLearningResources();
    loadPublicPortfolio();
    checkAdmin();
    
    // If admin login flag is set, open admin panel after short delay
    if (openAdmin) {
      localStorage.removeItem('openAdminOnLoad'); // Clear flag
      setTimeout(() => {
        console.log('Auto-opening admin panel after login...');
        const modal = document.getElementById('adminModal');
        if (modal) {
          openModal(modal);
          loadAdminData();
        }
      }, 1000);
    }
  }
}

/* ============================= KEYBOARD ============================= */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const openModal = document.querySelector('.modal.show');
    if (openModal) {
      if (openModal.id === 'messagesModal') {
        stopMessageCheck();
      }
      closeModal(openModal);
    }
  }
});

/* ============================= HASH NAVIGATION ============================= */
window.addEventListener('hashchange', handleHashChange);
window.addEventListener('load', handleHashChange);

function handleHashChange() {
  const hash = window.location.hash;
  console.log('Hash changed to:', hash);
  
  if (hash === '#admin' && isLoggedIn()) {
    // Direct access to admin panel
    const modal = document.getElementById('adminModal');
    if (modal) {
      console.log('Opening admin via hash...');
      openModal(modal);
      loadAdminData();
    } else {
      console.error('Admin modal not found');
    }
  }
}

/* ============================= FLOATING ADMIN ACCESS ============================= */
const floatingAdminBtn = document.getElementById('floatingAdminBtn');
const adminLoginModal = document.getElementById('adminLoginModal');
const adminLoginForm = document.getElementById('adminLoginForm');

if (floatingAdminBtn) {
  floatingAdminBtn.addEventListener('click', () => {
    console.log('Floating admin button clicked');
    if (adminLoginModal) {
      openModal(adminLoginModal);
    }
  });
}

if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
      // First, logout any existing session to prevent conflicts
      try {
        await fetch('/Creative-hub/php/logout.php');
      } catch (e) {
        // Ignore logout errors
      }
      
      // Clear any existing user data
      localStorage.clear();
      
      const res = await fetch('/Creative-hub/php/login.php', {
        method: 'POST',
        body: formData
      });
      const json = await res.json();
      
      if (json.success) {
        // Check if user is admin
        const adminCheck = await fetch('/Creative-hub/php/check_admin.php');
        const adminJson = await adminCheck.json();
        
        if (adminJson.success && adminJson.is_admin) {
          // Store login state
          localStorage.setItem('userId', json.user_id);
          localStorage.setItem('userName', json.name);
          localStorage.setItem('userLoggedIn', 'true');
          
          toast(true, 'Admin access granted - Redirecting...');
          
          // Redirect to admin page
          setTimeout(() => {
            window.location.href = '/Creative-hub/admin.html';
          }, 500);
        } else {
          toast(false, 'Access denied: Admin privileges required');
          adminLoginForm.reset();
        }
      } else {
        toast(false, json.message || 'Invalid credentials');
      }
    } catch (err) {
      console.error('Admin login error:', err);
      toast(false, 'Login failed');
    }
  });
}