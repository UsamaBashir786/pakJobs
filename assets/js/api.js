/**
 * api.js
 * Simple, robust fetch wrapper with retries, timeout, auth and JSON handling.
 * Usage:
 *   api.request('GET', '/api/jobs', { qs: {page:1} })
 *   api.get('/api/jobs')
 */

const api = (() => {
  const defaultOptions = {
    baseURL: '',
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000, // ms
    retries: 1,
    retryDelay: 700, // ms
    authToken: null, // set via setToken()
  };

  let cfg = { ...defaultOptions };

  function setConfig(over) { cfg = { ...cfg, ...over }; }
  function setToken(token) { cfg.authToken = token; }
  function clearToken() { cfg.authToken = null; }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function buildUrl(path, qs) {
    const url = new URL(path, cfg.baseURL || window.location.origin);
    if (qs && typeof qs === 'object') {
      Object.keys(qs).forEach(k => {
        if (qs[k] === undefined || qs[k] === null) return;
        url.searchParams.append(k, qs[k]);
      });
    }
    return url.toString();
  }

  async function fetchWithTimeout(resource, options = {}) {
    const { timeout } = cfg;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(resource, { ...options, signal: controller.signal });
      clearTimeout(id);
      return res;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  }

  async function request(method, path, { qs = null, body = null, headers = {}, timeout = null, retries = null } = {}) {
    const url = buildUrl(path, qs);
    const finalHeaders = { ...cfg.headers, ...headers };
    if (cfg.authToken) finalHeaders.Authorization = `Bearer ${cfg.authToken}`;

    const opts = {
      method,
      headers: finalHeaders,
    };

    if (body && method !== 'GET' && method !== 'HEAD') {
      opts.body = (finalHeaders['Content-Type'] || '').includes('application/json') ? JSON.stringify(body) : body;
    }

    // override timeout / retries if provided
    const prevTimeout = cfg.timeout;
    const prevRetries = cfg.retries;
    if (timeout != null) cfg.timeout = timeout;
    if (retries != null) cfg.retries = retries;

    let attempt = 0;
    const maxAttempts = (cfg.retries || 0) + 1;
    while (attempt < maxAttempts) {
      try {
        const res = await fetchWithTimeout(url, opts);
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok) {
          // Try to parse JSON error
          let errBody = null;
          try { if (contentType.includes('application/json')) errBody = await res.json(); else errBody = await res.text(); } catch(e){}
          const error = new Error(`HTTP ${res.status} ${res.statusText}`);
          error.status = res.status;
          error.body = errBody;
          throw error;
        }
        if (contentType.includes('application/json')) return await res.json();
        return await res.text();
      } catch (err) {
        attempt++;
        if (attempt >= maxAttempts) throw err;
        // transient network errors: wait then retry
        await sleep(cfg.retryDelay * attempt);
      }
    }

    // restore defaults
    cfg.timeout = prevTimeout;
    cfg.retries = prevRetries;
  }

  // convenience helpers
  const get = (path, opts) => request('GET', path, opts);
  const post = (path, body, opts = {}) => request('POST', path, { ...opts, body });
  const put = (path, body, opts = {}) => request('PUT', path, { ...opts, body });
  const del = (path, opts = {}) => request('DELETE', path, opts);

  return { setConfig, setToken, clearToken, request, get, post, put, del };
})();

// expose for non-module usage
if (typeof window !== 'undefined') window.api = api;
export default api;
