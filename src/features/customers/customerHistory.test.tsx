// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ManagerLayout } from '@/components/layout/ManagerLayout';
import { useManagerSession } from '@/features/auth/sessionStore';
import CustomersPage from './CustomersPage';
import ActivitiesPage from '@/features/activities/ActivitiesPage';
import { listHistoryKey, readListHistory } from '@/features/query-history/queryHistory';

const mode = vi.hoisted(() => ({ http: false }));
vi.mock('@/services/httpTransport', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/httpTransport')>()),
  get useHttp() {
    return mode.http;
  }
}));

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  mode.http = false;
});

function openDirectory(url = '/customers') {
  useManagerSession
    .getState()
    .signIn({ actorId: 'reviewer', displayName: 'Reviewer', permissions: [] });
  const client = new QueryClient();
  render(
    <MemoryRouter initialEntries={[url]}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route element={<ManagerLayout />}>
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/overview" element={<h1>Overview</h1>} />
          </Route>
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>
  );
}
const historyLink = () =>
  within(screen.getByRole('navigation', { name: 'Query history' })).getByRole('link', {
    name: 'Customers'
  });
const overview = () =>
  within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', {
    name: 'Overview'
  });

it.each([false, true])(
  'updates one link and restores filters and results (HTTP %s)',
  async (http) => {
    mode.http = http;
    if (http)
      vi.stubGlobal('fetch', async (path: string) => {
        const p = new URL(path, 'http://localhost').searchParams;
        const rows = [
          { displayName: 'Avery Stone', status: 'active', id: 'A' },
          { displayName: 'Morgan Reed', status: 'restricted', id: 'M' }
        ].filter(
          (r) =>
            r.displayName.includes(p.get('search') ?? '') &&
            (!p.has('status') || r.status === p.get('status'))
        );
        return Response.json({ data: rows, total: rows.length });
      });
    const user = userEvent.setup();
    openDirectory('/customers?irrelevant=ignore');
    const search = screen.getByRole('searchbox');
    await user.type(search, 'Avery Stone');
    await waitFor(() =>
      expect(historyLink().getAttribute('href')).toBe('/customers?search=Avery+Stone')
    );
    await user.clear(search);
    await user.type(search, 'Morgan Reed');
    await user.selectOptions(screen.getByLabelText('Status'), 'restricted');
    await waitFor(() =>
      expect(historyLink().getAttribute('href')).toBe(
        '/customers?search=Morgan+Reed&status=restricted'
      )
    );
    await user.click(overview());
    await user.click(historyLink());
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('Morgan Reed');
    expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('restricted');
    expect(await screen.findByRole('rowheader', { name: 'Morgan Reed' })).toBeTruthy();
    expect(screen.queryByRole('rowheader', { name: 'Avery Stone' })).toBeNull();
  }
);

it('restores HTTP conditions during loading and after failure', async () => {
  mode.http = true;
  let finish!: (response: Response) => void;
  vi.stubGlobal(
    'fetch',
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      })
  );
  const user = userEvent.setup();
  openDirectory('/customers?search=Morgan&status=restricted');
  await user.click(overview());
  await user.click(historyLink());
  expect(screen.getByText('Loading fictional customers…')).toBeTruthy();
  expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('Morgan');
  finish(Response.json({ code: 'VALIDATION_ERROR' }, { status: 400 }));
  expect(await screen.findByText('Customer list unavailable')).toBeTruthy();
  expect(historyLink().getAttribute('href')).toBe('/customers?search=Morgan&status=restricted');
  expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('restricted');
});

it('isolates stored links and ignores corrupt destinations', () => {
  const key = listHistoryKey('reviewer');
  sessionStorage.setItem(key, '/customers?page=2');
  expect(readListHistory(key)).toEqual({ '/customers': '/customers?page=2' });
  expect(readListHistory(listHistoryKey('operator'))).toEqual({});
  mode.http = true;
  expect(readListHistory(listHistoryKey('reviewer'))).toEqual({});
  mode.http = false;
  sessionStorage.setItem(key, 'https://example.invalid/customers');
  expect(readListHistory(key)).toEqual({});
  openDirectory();
  expect(historyLink().getAttribute('href')).toBe('/customers');
});
it.each([false, true])('restores the activity query and corrected page (HTTP %s)', async (http) => {
  mode.http = http;
  if (http)
    vi.stubGlobal('fetch', async (path: string) => {
      const params = new URL(path, 'http://localhost').searchParams;
      const matches = params.get('kind') === 'transfer' && params.get('status') === 'pending';
      const rows =
        matches && params.get('page') === '1'
          ? [
              {
                id: 'A-0002',
                customerId: 'C-0002',
                kind: 'transfer',
                status: 'pending',
                occurredAt: '2026-01-14'
              }
            ]
          : [];
      return Response.json({ data: rows, total: matches ? 1 : 0 });
    });
  openDirectory('/activities?kind=transfer&status=pending&sort=oldest&page=99&extra=skip');
  const user = userEvent.setup();
  const history = within(screen.getByRole('navigation', { name: 'Query history' }));
  const activity = history.getByRole('link', { name: 'Activity' });
  await waitFor(() =>
    expect(activity.getAttribute('href')).toBe(
      '/activities?kind=transfer&status=pending&sort=oldest'
    )
  );
  await user.click(overview());
  await user.click(activity);
  expect((screen.getByLabelText('Type') as HTMLSelectElement).value).toBe('transfer');
  expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('pending');
  expect((screen.getByLabelText('Sort') as HTMLSelectElement).value).toBe('oldest');
  expect(await screen.findByRole('rowheader', { name: 'A-0002' })).toBeTruthy();
});
