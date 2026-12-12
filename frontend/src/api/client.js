const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      'Unable to reach CloudIssue. Check the backend connection and try again.',
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('The server returned an invalid response.', response.status);
  }

  if (!response.ok) {
    throw new ApiError(
      typeof payload?.error?.message === 'string'
        ? payload.error.message
        : 'The request could not be completed.',
      response.status,
    );
  }

  return payload;
}

function assertObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError(`The server returned invalid ${label} data.`);
  }
  return value;
}

export async function getHealth() {
  const payload = assertObject(await request('/health'), 'health');
  if (payload.status !== 'ok') {
    throw new ApiError('The backend health response was unexpected.');
  }
  return payload;
}

export async function getDashboardStats() {
  const payload = assertObject(await request('/dashboard/stats'), 'dashboard');
  return assertObject(payload.data, 'dashboard statistics');
}

export async function getIssues(params = {}) {
  const search = new URLSearchParams();
  const allowed = [
    'q',
    'category',
    'status',
    'priority',
    'sortBy',
    'order',
    'page',
    'limit',
  ];
  for (const key of allowed) {
    if (params[key] !== undefined && params[key] !== '') {
      search.set(key, String(params[key]));
    }
  }
  const suffix = search.size ? `?${search}` : '';
  const payload = assertObject(await request(`/issues${suffix}`), 'issue list');
  if (!Array.isArray(payload.data) || !payload.pagination) {
    throw new ApiError('The server returned an invalid issue list.');
  }
  return payload;
}

export async function getIssue(id) {
  const payload = assertObject(
    await request(`/issues/${encodeURIComponent(id)}`),
    'issue',
  );
  return assertObject(payload.data, 'issue');
}

export async function createIssue(issue) {
  const payload = assertObject(
    await request('/issues', {
      method: 'POST',
      body: JSON.stringify(issue),
    }),
    'issue',
  );
  return assertObject(payload.data, 'issue');
}

export async function updateIssue(id, issue) {
  const payload = assertObject(
    await request(`/issues/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(issue),
    }),
    'issue',
  );
  return assertObject(payload.data, 'issue');
}

export async function deleteIssue(id) {
  const payload = assertObject(
    await request(`/issues/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    'issue',
  );
  return assertObject(payload.data, 'issue');
}
