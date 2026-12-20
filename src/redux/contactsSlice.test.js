import { createAppStore } from './store';
import { changeFilter } from './filterSlice';
import { addContact, deleteContact, fetchContacts } from './operations';
import {
  selectError,
  selectIsLoading,
  selectVisibleContacts,
} from './selectors';

const API_URL = 'https://test.mockapi.io/api/v1';

const first = { id: '1', name: 'Олена Коваль', phone: '+380 11 111 11 11' };
const second = { id: '2', name: 'Іван Петренко', phone: '+380 22 222 22 22' };

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: () => Promise.resolve(body),
});

beforeEach(() => {
  process.env.REACT_APP_API_URL = API_URL;
  global.fetch = jest.fn();
});

afterEach(() => {
  delete global.fetch;
});

describe('contacts state', () => {
  it('has the required initial shape', () => {
    expect(createAppStore().getState()).toEqual({
      contacts: { items: [], isLoading: false, error: null },
      filter: '',
    });
  });

  it('fetches contacts and drops malformed items from the backend', async () => {
    fetch.mockResolvedValueOnce(
      jsonResponse([first, { id: '3', name: '' }, null, second])
    );
    const store = createAppStore();

    const promise = store.dispatch(fetchContacts());
    expect(selectIsLoading(store.getState())).toBe(true);
    await promise;

    expect(fetch).toHaveBeenCalledWith(
      `${API_URL}/contacts`,
      expect.objectContaining({ method: 'GET' })
    );
    expect(store.getState().contacts).toEqual({
      items: [first, second],
      isLoading: false,
      error: null,
    });
  });

  it('adds a contact with POST', async () => {
    fetch.mockResolvedValueOnce(jsonResponse(second, 201));
    const store = createAppStore({
      contacts: { items: [first], isLoading: false, error: null },
    });

    await store.dispatch(addContact({ name: second.name, phone: second.phone }));

    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe(`${API_URL}/contacts`);
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({
      name: second.name,
      phone: second.phone,
    });
    expect(store.getState().contacts.items).toEqual([first, second]);
  });

  it('deletes a contact with DELETE', async () => {
    fetch.mockResolvedValueOnce(jsonResponse(first));
    const store = createAppStore({
      contacts: { items: [first, second], isLoading: false, error: null },
    });

    await store.dispatch(deleteContact(first.id));

    expect(fetch).toHaveBeenCalledWith(
      `${API_URL}/contacts/1`,
      expect.objectContaining({ method: 'DELETE' })
    );
    expect(store.getState().contacts.items).toEqual([second]);
  });

  it('stores a readable error and keeps items when a request fails', async () => {
    fetch.mockResolvedValueOnce(jsonResponse({}, 404));
    const store = createAppStore({
      contacts: { items: [first], isLoading: false, error: null },
    });

    await store.dispatch(deleteContact('missing'));

    expect(selectError(store.getState())).toBe('Контакт не знайдено.');
    expect(selectIsLoading(store.getState())).toBe(false);
    expect(store.getState().contacts.items).toEqual([first]);
  });

  it('does not retry POST, so a contact is never created twice', async () => {
    fetch.mockResolvedValue(jsonResponse({}, 500));
    const store = createAppStore();

    await store.dispatch(addContact({ name: 'A', phone: '123456' }));

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(selectError(store.getState())).toBe(
      'Помилка сервера. Спробуйте пізніше.'
    );
  });

  it('retries GET after a network error and then succeeds', async () => {
    fetch
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse([first]));
    const store = createAppStore();

    await store.dispatch(fetchContacts());

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(store.getState().contacts.items).toEqual([first]);
    expect(selectError(store.getState())).toBeNull();
  });

  it('ignores a second request while one is in progress', async () => {
    fetch.mockResolvedValue(jsonResponse([first]));
    const store = createAppStore();

    await Promise.all([
      store.dispatch(fetchContacts()),
      store.dispatch(fetchContacts()),
    ]);

    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('reports a missing API URL instead of calling fetch', async () => {
    delete process.env.REACT_APP_API_URL;
    const store = createAppStore();

    await store.dispatch(fetchContacts());

    expect(fetch).not.toHaveBeenCalled();
    expect(selectError(store.getState())).toMatch(/REACT_APP_API_URL/);
  });

  it('filters visible contacts by name', () => {
    const store = createAppStore({
      contacts: { items: [first, second], isLoading: false, error: null },
    });

    store.dispatch(changeFilter('  коваль '));

    expect(store.getState().filter).toBe('  коваль ');
    expect(selectVisibleContacts(store.getState())).toEqual([first]);
  });
});
