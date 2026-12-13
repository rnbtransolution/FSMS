const GAS_API_URL = (import.meta.env.VITE_GAS_API_URL || '').trim();
export const isGasMode = Boolean(GAS_API_URL);

const GAS_TOKEN_KEY = 'rnb_fh_session_token';
const MAX_SLIP_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

let csrfTokenMemory = null;

export function setCsrfToken(token) {
  csrfTokenMemory = token || null;
}

export function getCsrfToken() {
  return csrfTokenMemory;
}

function getStoredGasToken() {
  try {
    return window.localStorage.getItem(GAS_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function setStoredGasToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(GAS_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(GAS_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_SLIP_SIZE_BYTES) {
      reject(new ApiError(422, 'FILE_TOO_LARGE', 'Slip file must not exceed 5 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new ApiError(400, 'FILE_READ_FAILED', 'Unable to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

async function serializeFormData(formData) {
  const out = {};
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      if (value.size > 0) {
        const base64 = await fileToBase64(value);
        out[key] = {
          name: value.name,
          mimeType: value.type || 'application/octet-stream',
          base64,
        };
      }
    } else {
      out[key] = value;
    }
  }
  return out;
}

async function gasApiFetch(path, options = {}) {
  const { method = 'GET', body, isFormData = false, headers = {} } = options;
  const upperMethod = method.toUpperCase();

  const qIndex = path.indexOf('?');
  const route = qIndex !== -1 ? path.slice(0, qIndex) : path;
  const query = {};
  if (qIndex !== -1) {
    const searchParams = new URLSearchParams(path.slice(qIndex + 1));
    for (const [k, v] of searchParams.entries()) {
      query[k] = v;
    }
  }

  let serializedBody = {};
  if (body !== undefined) {
    serializedBody = isFormData && body instanceof FormData ? await serializeFormData(body) : body;
  }

  const envelope = {
    route,
    query,
    method: upperMethod,
    token: getStoredGasToken(),
    csrfToken: csrfTokenMemory || '',
    headers,
    body: serializedBody,
  };

  // Use text/plain to keep CORS simple without preflight OPTIONS against script.google.com
  const response = await fetch(GAS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    redirect: 'follow',
    body: JSON.stringify(envelope),
  });

  const text = await response.text();
  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ApiError(
      response.status || 502,
      'GAS_BAD_RESPONSE',
      'Unable to parse server response from R&B backend.'
    );
  }

  if (!parsed || !parsed.ok) {
    const status = parsed?.status || response.status || 500;
    const err = parsed?.error || {};
    if (status === 401) {
      setStoredGasToken(null);
    }
    throw new ApiError(
      status,
      err.code || 'REQUEST_FAILED',
      err.message || `Request failed (${status})`,
      err.details || null
    );
  }

  const data = parsed.data;
  if (data && typeof data === 'object' && 'sessionToken' in data && data.sessionToken) {
    setStoredGasToken(data.sessionToken);
  }
  if (route === '/api/auth/logout' || route === '/api/auth/account') {
    if (upperMethod === 'POST' || upperMethod === 'DELETE') {
      setStoredGasToken(null);
    }
  }

  return data;
}

export async function apiFetch(path, options = {}) {
  if (isGasMode) {
    return gasApiFetch(path, options);
  }

  const { method = 'GET', body, isFormData = false, headers = {} } = options;
  const reqHeaders = { ...headers };

  if (!isFormData && body !== undefined) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  const upperMethod = method.toUpperCase();
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(upperMethod) && csrfTokenMemory) {
    reqHeaders['X-CSRF-Token'] = csrfTokenMemory;
  }

  const response = await fetch(path, {
    method: upperMethod,
    credentials: 'include',
    headers: reqHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const err = data?.error || {};
    throw new ApiError(
      response.status,
      err.code || 'REQUEST_FAILED',
      err.message || `Request failed (${response.status})`,
      err.details || null
    );
  }

  return data;
}
