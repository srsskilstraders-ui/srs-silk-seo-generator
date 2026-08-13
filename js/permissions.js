/**
 * permissions.js - Permissions reference page (Super Admin only)
 * Static read-only summary of what each role can access.
 */

import { isSuperAdmin } from './auth.js';

const MATRIX = [
  { feature: 'Dashboard / Generate SEO / History / SEO Audit / Audit History / Products', member: true,  admin: true,  superAdmin: true },
  { feature: 'Sale Campaigns',                     member: false, admin: false, superAdmin: true },
  { feature: 'Meta Product Catalog',                member: false, admin: false, superAdmin: true },
  { feature: 'Team Management',                     member: false, admin: false, superAdmin: true },
  { feature: 'Permissions (this page)',             member: false, admin: false, superAdmin: true },
  { feature: 'Clear All History',                   member: false, admin: false, superAdmin: true },
  { feature: 'PageSpeed API Key (Settings)',         member: false, admin: false, superAdmin: true },
  { feature: 'Delete Product',                       member: false, admin: false, superAdmin: true },
  { feature: 'Subscription Activate/Deactivate',      member: false, admin: false, superAdmin: true }
];

function _mark(allowed) {
  return allowed
    ? '<span style="color:#10b981;font-weight:700">&#10003;</span>'
    : '<span style="color:#94a3b8;font-weight:700">&#10007;</span>';
}

export function render() {
  if (!isSuperAdmin()) return;
  const container = document.getElementById('permissions-container');
  if (!container) return;

  const rows = MATRIX.map(row => `
    <div style="display:grid;grid-template-columns:1fr repeat(3,90px);align-items:center;gap:.5rem;padding:.6rem 0;border-bottom:1px solid var(--border,#e2e8f0)">
      <div>${row.feature}</div>
      <div style="text-align:center">${_mark(row.member)}</div>
      <div style="text-align:center">${_mark(row.admin)}</div>
      <div style="text-align:center">${_mark(row.superAdmin)}</div>
    </div>`).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header"><h3>Permissions</h3></div>
      <div class="card-body">
        <div class="info-box info-box-orange">
          Super Admin only. This is a fixed, read-only summary of what each role can access — role assignment happens in Team Management.
        </div>
        <div style="display:grid;grid-template-columns:1fr repeat(3,90px);gap:.5rem;padding:.6rem 0;border-bottom:2px solid var(--border,#e2e8f0);font-weight:700;font-size:.85rem;margin-top:1rem">
          <div>Feature</div>
          <div style="text-align:center">Member</div>
          <div style="text-align:center">Admin</div>
          <div style="text-align:center">Super Admin</div>
        </div>
        ${rows}
      </div>
    </div>`;
}
