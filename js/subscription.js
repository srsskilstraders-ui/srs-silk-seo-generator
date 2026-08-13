/**
 * subscription.js - Org-wide 28-day subscription lock
 * Super Admin activates/deactivates access for Admin & Member tiers.
 */

import { FB } from './firebase.js';
import { getUser, isSuperAdmin } from './auth.js';
import { showToast } from './ui.js';

// ── GET SUBSCRIPTION STATE ───────────────────────────────────
export async function getSubscription() {
  try {
    const snap = await FB.getDoc(FB.docRef('settings', 'subscription'));
    return snap.exists() ? snap.data() : null;
  } catch (e) {
    console.warn('[Subscription] Failed to fetch subscription:', e.message);
    return null;
  }
}

// ── ACTIVATE (SUPER ADMIN ONLY) ──────────────────────────────
export async function activateSubscription() {
  if (!isSuperAdmin()) {
    showToast('Only Super Admins can manage the subscription.');
    return false;
  }

  const user = getUser();
  if (!user) return false;

  try {
    await FB.setDoc(FB.docRef('settings', 'subscription'), {
      active: true,
      activatedAt: FB.serverTimestamp(),
      activatedBy: user.uid
    }, { merge: true });
    return true;
  } catch (e) {
    console.warn('[Subscription] Failed to activate:', e.message);
    return false;
  }
}

// ── DEACTIVATE (SUPER ADMIN ONLY) ────────────────────────────
export async function deactivateSubscription() {
  if (!isSuperAdmin()) {
    showToast('Only Super Admins can manage the subscription.');
    return false;
  }

  try {
    await FB.setDoc(FB.docRef('settings', 'subscription'), { active: false }, { merge: true });
    return true;
  } catch (e) {
    console.warn('[Subscription] Failed to deactivate:', e.message);
    return false;
  }
}
