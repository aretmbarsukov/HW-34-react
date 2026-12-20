const REQUEST_TIMEOUT_MS = 10000;
const MAX_GET_RETRIES = 2;
const RETRY_BASE_DELAY_MS = 500;

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Read at call time so tests can change the value between cases.
const getBaseUrl = () => {
  const baseUrl = process.env.REACT_APP_API_URL?.trim();
  if (!baseUrl) {
    throw new ApiError('Не налаштовано адресу бекенду (REACT_APP_API_URL).');
  }
  return baseUrl.replace(/\/+$/, '');
};

const fetchWithTimeout = async (url, options) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError('Сервер не відповідає. Спробуйте пізніше.');
    }
    throw new ApiError("Немає з'єднання з сервером.");
  } finally {
    clearTimeout(timeoutId);
  }
};

const httpErrorMessage = status => {
  if (status === 404) return 'Контакт не знайдено.';
  if (status === 429) return 'Забагато запитів. Спробуйте трохи пізніше.';
  if (status >= 500) return 'Помилка сервера. Спробуйте пізніше.';
  return `Запит не вдався (код ${status}).`;
};

const isRetriable = error => error.status === null || error.status >= 500;

/**
 * Only GET requests are retried: repeating a POST could create duplicates.
 */
const request = async (path, { method = 'GET', body } = {}) => {
  const url = `${getBaseUrl()}${path}`;
  const retries = method === 'GET' ? MAX_GET_RETRIES : 0;
  const options = {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  };

  for (let attempt = 0; ; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url, options);
      if (!response.ok) {
        throw new ApiError(httpErrorMessage(response.status), response.status);
      }
      return response.status === 204 ? null : await response.json();
    } catch (error) {
      const apiError =
        error instanceof ApiError
          ? error
          : new ApiError('Сервер повернув некоректну відповідь.');
      if (attempt >= retries || !isRetriable(apiError)) throw apiError;
      await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
    }
  }
};

const isNonEmptyString = value => typeof value === 'string' && value.trim();

// Backend data is external input: keep only well-formed contacts.
export const normalizeContact = raw => {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id === undefined || raw.id === null ? '' : String(raw.id);
  if (!id || !isNonEmptyString(raw.name) || !isNonEmptyString(raw.phone)) {
    return null;
  }
  return { id, name: raw.name.trim(), phone: raw.phone.trim() };
};

export const getContacts = async () => {
  const data = await request('/contacts');
  if (!Array.isArray(data)) {
    throw new ApiError('Сервер повернув некоректний список контактів.');
  }
  return data.map(normalizeContact).filter(Boolean);
};

export const createContact = async ({ name, phone }) => {
  const contact = normalizeContact(
    await request('/contacts', { method: 'POST', body: { name, phone } })
  );
  if (!contact) throw new ApiError('Сервер повернув некоректний контакт.');
  return contact;
};

export const removeContact = async id => {
  await request(`/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return id;
};
