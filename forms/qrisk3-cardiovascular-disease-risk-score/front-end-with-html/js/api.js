// Backend API client for the QRISK3 clinician dashboard.
//
// Calls GET /api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments
// documented in openapi/hand/routes.yaml and combined/openapi.yaml.
// Base URL priority: ?api= (same-origin or loopback only), window.__API_BASE__,
// then http://localhost:5150.
//
// A secured API needs a bearer token. It is sent only when the user types one,
// and is kept in the page: never in storage or the URL.

const DEFAULT_API_BASE = 'http://localhost:5150';
export const DASHBOARD_PATH = '/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments';

function resolveApiBase() {
  let base = '';
  try {
    const q = new URLSearchParams(window.location.search).get('api') || '';
    if (q) {
      const u = new URL(q, window.location.href);
      const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
      if (u.origin === window.location.origin || loopback) base = q;
    }
  } catch {
    // Non-browser environment.
  }
  if (!base && typeof window !== 'undefined' && window.__API_BASE__) {
    base = String(window.__API_BASE__);
  }
  return (base || DEFAULT_API_BASE).replace(/\/+$/, '');
}

/**
 * Fetch live QRISK3 dashboard rows from the back-end API.
 * Throws on any network or HTTP error so the dashboard can show an explicit
 * error with Retry rather than silently substituting sample data.
 *

 * @param {string} [token] bearer token, when the API requires one
 * @returns {Promise<{ items: import('./dashboard-types.js').AssessmentRow[], total: number }>}
 */
export async function fetchDashboardAssessments(token = '') {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(resolveApiBase() + DASHBOARD_PATH, { headers });
  if (res.status === 401) {
    throw new Error('HTTP 401: enter a valid API token, then Retry');
  }
  if (!res.ok) {
    throw new Error(`Dashboard request failed (HTTP ${res.status})`);
  }
  const data = await res.json();
  if (!data || !Array.isArray(data.items)) {
    throw new Error('Invalid dashboard response payload');
  }
  return {
    items: data.items,
    total: typeof data.total === 'number' ? data.total : data.items.length
  };
}
