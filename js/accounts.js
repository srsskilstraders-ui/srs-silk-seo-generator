/**
 * accounts.js - Team Management (Super Admin only)
 * Approve, block, delete, and assign roles for user accounts.
 */

import { FB } from './firebase.js';
import { getUser, hasPermission, ROLES, PERMISSION_KEYS } from './auth.js';
import { safeStr, formatDate } from './utils.js';
import { showToast } from './ui.js';

const PERMISSION_LABELS = {
  campaigns:       'Campaigns',
  metaCatalog:     'Meta Catalog',
  teamManagement:  'Team Mgmt',
  permissions:     'Permissions',
  clearHistory:    'Clear History',
  pagespeedKey:    'PageSpeed Key',
  deleteProduct:   'Delete Product',
  subscription:    'Subscription'
};

// ── RENDER TEAM MANAGEMENT PAGE ───────────────────────────────
export async function render() {
  if (!hasPermission('teamManagement')) return;
  const container = document.getElementById('accounts-container');
  if (!container) return;
  container.innerHTML = '<p class="empty-msg">Loading users...</p>';

  try {
    const snap  = await FB.getDocs(FB.col('users'));
    const users = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    const pending  = users.filter(u => !u.approved && !u.blocked);
    const approved = users.filter(u => u.approved  && !u.blocked);
    const blocked  = users.filter(u => u.blocked);

    container.innerHTML = `
      <div class="card" style="margin-bottom:1.25rem">
        <div class="card-header"><h3>Team Management</h3></div>
        <div class="card-body">
          <div class="info-box info-box-orange">
            Approve, block, delete, assign roles, and grant individual feature access to user accounts from here. Super Admin always has full access; Admin and Member access is off by default until granted below.
          </div>
          <div class="acct-stats">
            <div class="stat-card"><div class="stat-label">Pending</div><div class="stat-val">${pending.length}</div></div>
            <div class="stat-card"><div class="stat-label">Approved</div><div class="stat-val">${approved.length}</div></div>
            <div class="stat-card"><div class="stat-label">Blocked</div><div class="stat-val">${blocked.length}</div></div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <div class="card-header"><h3>Pending Approval (${pending.length})</h3></div>
        <div class="card-body" id="list-pending">
          ${pending.length ? _userList(pending, ['approve','block']) : '<p class="empty-msg">No pending users.</p>'}
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <div class="card-header"><h3>Approved Users (${approved.length})</h3></div>
        <div class="card-body" id="list-approved">
          ${approved.length ? _userList(approved, ['block','delete'], true) : '<p class="empty-msg">No approved users.</p>'}
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Blocked Users (${blocked.length})</h3></div>
        <div class="card-body" id="list-blocked">
          ${blocked.length ? _userList(blocked, ['unblock','delete']) : '<p class="empty-msg">No blocked users.</p>'}
        </div>
      </div>
    `;
  } catch (e) {
    container.innerHTML = `<p class="empty-msg">Error loading users: ${e.message}</p>`;
  }
}

// ── USER LIST HTML ────────────────────────────────────────────
function _userList(users, actions, showPermissions = false) {
  const selfUid = getUser()?.uid;
  return users.map(u => {
    const isSelf = u.id === selfUid;
    const statusLabel = u.blocked ? 'Blocked' : u.approved ? 'Approved' : 'Pending';
    const statusCls   = u.blocked ? 'sb-blocked' : u.approved ? 'sb-approved' : 'sb-pending';
    const role = [ROLES.MEMBER, ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(u.role) ? u.role : ROLES.MEMBER;
    const roleSelect = `
      <select ${isSelf ? 'disabled title="You cannot change your own role"' : ''}
              onchange="window.Accounts.setRole('${u.id}', this.value)">
        <option value="${ROLES.MEMBER}" ${role === ROLES.MEMBER ? 'selected' : ''}>Member</option>
        <option value="${ROLES.ADMIN}" ${role === ROLES.ADMIN ? 'selected' : ''}>Admin</option>
        <option value="${ROLES.SUPER_ADMIN}" ${role === ROLES.SUPER_ADMIN ? 'selected' : ''}>Super Admin</option>
      </select>`;
    const btns = actions.map(a => {
      const labels = { approve: 'Approve', block: 'Block', unblock: 'Unblock', delete: 'Delete' };
      const styles = {
        approve: 'btn-accent',
        block:   'btn-danger',
        unblock: 'btn-outline',
        delete:  'btn-danger'
      };
      const disabled = isSelf ? 'disabled title="You cannot act on your own account"' : '';
      return `<button class="btn ${styles[a]} btn-sm" ${disabled} onclick="window.Accounts.action('${a}','${u.id}')">${labels[a]}</button>`;
    }).join('');

    let permissionsBlock = '';
    if (showPermissions) {
      if (role === ROLES.SUPER_ADMIN) {
        permissionsBlock = `<div class="account-meta" style="margin-top:.5rem"><span class="status-badge sb-approved">Full access (Super Admin)</span></div>`;
      } else {
        const checks = PERMISSION_KEYS.map(key => {
          const checked = u.permissions?.[key] === true;
          return `<label style="display:inline-flex;align-items:center;gap:.3rem;font-size:.78rem;margin:.25rem .75rem .25rem 0">
            <input type="checkbox" ${checked ? 'checked' : ''} ${isSelf ? 'disabled' : ''}
                   onchange="window.Accounts.setPermission('${u.id}','${key}',this.checked)"/>
            ${PERMISSION_LABELS[key]}
          </label>`;
        }).join('');
        permissionsBlock = `
          <div class="account-meta" style="margin-top:.5rem">
            <span style="font-weight:600;font-size:.78rem">Access:</span>
            <div style="display:flex;flex-wrap:wrap;margin-top:.25rem">${checks}</div>
          </div>`;
      }
    }

    return `
      <div class="account-row">
        <div class="account-details">
          <p class="account-name">${safeStr(u.displayName || u.name || u.email || 'Unknown')}</p>
          <p class="account-meta">${safeStr(u.email)} &middot; ${roleSelect}</p>
          <p class="account-meta">Last login: ${formatDate(u.lastLogin)} &middot; Created: ${formatDate(u.createdAt)}</p>
          ${permissionsBlock}
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:.4rem">
          <span class="status-badge ${statusCls}">${statusLabel}</span>
          <div class="account-actions">${btns}</div>
        </div>
      </div>`;
  }).join('');
}

// ── ROLE ASSIGNMENT ────────────────────────────────────────────
export async function setRole(uid, role) {
  if (!hasPermission('teamManagement')) return;
  if (![ROLES.MEMBER, ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(role)) return;
  if (uid === getUser()?.uid) { showToast('You cannot change your own role.'); render(); return; }
  try {
    await FB.updateDoc(FB.docRef('users', uid), { role });
    showToast('Role updated.');
  } catch (e) { showToast('Error: ' + e.message); }
  render();
}

// ── PER-PERSON FEATURE ACCESS ─────────────────────────────────
export async function setPermission(uid, key, checked) {
  if (!hasPermission('teamManagement')) return;
  if (!PERMISSION_KEYS.includes(key)) return;
  if (uid === getUser()?.uid) { showToast('You cannot change your own access.'); render(); return; }
  try {
    await FB.updateDoc(FB.docRef('users', uid), { [`permissions.${key}`]: !!checked });
    showToast('Access updated.');
  } catch (e) { showToast('Error: ' + e.message); }
  render();
}

// ── ACTIONS ───────────────────────────────────────────────────
export async function action(type, uid) {
  if (!hasPermission('teamManagement')) return;
  if (uid === getUser()?.uid) { showToast('You cannot act on your own account.'); return; }
  const updates = {
    approve:  { approved: true,  blocked: false },
    block:    { blocked: true,   approved: false },
    unblock:  { blocked: false },
    delete:   null
  };

  if (type === 'delete') {
    if (!confirm('Delete this user record from Firestore? Their Firebase Auth account remains.')) return;
    try {
      await FB.deleteDoc(FB.docRef('users', uid));
      showToast('User record deleted.');
    } catch (e) { showToast('Error: ' + e.message); }
  } else if (updates[type]) {
    try {
      await FB.updateDoc(FB.docRef('users', uid), updates[type]);
      showToast(`User ${type}d.`);
    } catch (e) { showToast('Error: ' + e.message); }
  }
  render();
}
