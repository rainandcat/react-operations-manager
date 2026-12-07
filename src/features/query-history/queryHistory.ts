import { createContext } from 'react';
import { useHttp } from '@/services/httpTransport';

export type ListPath = '/customers' | '/activities';
export const RecordListHistory = createContext<((path: ListPath, url: string) => void) | null>(
  null
);
export type ListHistory = Partial<Record<ListPath, string>>;

export function listHistoryKey(actorId: string) {
  return `operations-customer-history:${useHttp ? 'http' : 'mock'}:${actorId}`;
}

export function customerListUrl(
  search: string,
  status: string | undefined,
  sort: string,
  page: number
) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  if (sort === 'name_asc') params.set('sort', sort);
  if (page > 1) params.set('page', String(page));
  return params.size ? '/customers?' + params : '/customers';
}

export function activityListUrl(
  kind: string | undefined,
  status: string | undefined,
  sort: string,
  page: number
) {
  const params = new URLSearchParams();
  if (kind) params.set('kind', kind);
  if (status) params.set('status', status);
  if (sort === 'oldest') params.set('sort', sort);
  if (page > 1) params.set('page', String(page));
  return params.size ? '/activities?' + params : '/activities';
}

function validDestination(path: ListPath, url: unknown): url is string {
  if (typeof url !== 'string' || !(url === path || url.startsWith(path + '?'))) return false;
  const params = new URLSearchParams(url.slice(path.length));
  const status = params.get('status') ?? '';
  const sort = params.get('sort') ?? '';
  const number = Number(params.get('page'));
  const page = Number.isSafeInteger(number) ? number : 1;
  if (path === '/customers')
    return (
      url ===
      customerListUrl(
        params.get('search') ?? '',
        ['active', 'restricted', 'pending_review'].includes(status) ? status : undefined,
        sort,
        page
      )
    );
  const kind = params.get('kind') ?? '';
  return (
    url ===
    activityListUrl(
      ['credit', 'debit', 'transfer'].includes(kind) ? kind : undefined,
      ['pending', 'completed', 'declined'].includes(status) ? status : undefined,
      sort,
      page
    )
  );
}

export function readListHistory(key: string): ListHistory {
  try {
    const stored = sessionStorage.getItem(key);
    if (!stored) return {};
    // Earlier versions stored one customer URL in this account-scoped key.
    if (validDestination('/customers', stored)) return { '/customers': stored };
    const parsed: unknown = JSON.parse(stored);
    const history: ListHistory = {};
    if (parsed && typeof parsed === 'object') {
      for (const [path, url] of Object.entries(parsed)) {
        if ((path === '/customers' || path === '/activities') && validDestination(path, url))
          history[path] = url;
      }
    }
    return history;
  } catch {
    return {};
  }
}
