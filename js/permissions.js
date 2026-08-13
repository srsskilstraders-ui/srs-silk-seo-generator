/**
 * permissions.js - Permissions reference page
 * Read-only summary of default access. Super Admin always has everything;
 * Admin/Member defaults can be individually overridden per person in
 * Team Management, so this table reflects the default, not a hard rule.
 */

import { hasPermission } from './auth.js';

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
  if (!hasPermission('permissions')) return;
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
          These are the default access levels. Super Admin always has everything. Admin and Member start with none of the restricted rows below — Super Admin can grant any of them to a specific person in Team Management, so an individual's actual access may be higher than their role's default shown here.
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
