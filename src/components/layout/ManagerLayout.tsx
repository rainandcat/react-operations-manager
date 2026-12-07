import {
  type ListPath,
  type ListHistory,
  listHistoryKey,
  readListHistory,
  RecordListHistory
} from '@/features/query-history/queryHistory';
import { useCallback, useContext, useRef, useState } from 'react';
import { QueryClientContext } from '@tanstack/react-query';
import { useHttp } from '@/services/httpTransport';
import { logout } from '@/features/auth/httpSession';
import { LanguageSelector } from '@/i18n/LanguageSelector';
import { translate, localize, useLocale } from '@/i18n';
import { Suspense } from 'react';
import { Link, NavLink, Outlet, useLocation, matchPath, useNavigate } from 'react-router-dom';
import { useManagerSession } from '@/features/auth/sessionStore';
const links = [
  { to: '/overview', label: 'Overview', shortLabel: '01' },
  { to: '/customers', label: 'Customers', shortLabel: '02' },
  { to: '/activities', label: 'Activity', shortLabel: '03' },
  { to: '/reviews', label: 'Review queue', shortLabel: '04' }
] as const;
export function ManagerLayout() {
  const session = useManagerSession((state) => state.session);
  return (
    session && (
      <SessionLayout
        key={session.actorId}
        actorId={session.actorId}
        displayName={session.displayName}
      />
    )
  );
}
function SessionLayout({ actorId, displayName }: { actorId: string; displayName: string }) {
  useLocale();
  const storageKey = listHistoryKey(actorId);
  const [history, setHistory] = useState(() => readListHistory(storageKey));
  const currentHistory = useRef(history);
  const { pathname } = useLocation();
  const updateHistory = useCallback(
    (next: ListHistory) => {
      currentHistory.current = next;
      setHistory(next);
      try {
        if (Object.keys(next).length) sessionStorage.setItem(storageKey, JSON.stringify(next));
        else sessionStorage.removeItem(storageKey);
      } catch {
        /* Navigation still works in memory. */
      }
    },
    [storageKey]
  );
  const recordHistory = useCallback(
    (path: ListPath, url: string) => {
      if (currentHistory.current[path] !== url)
        updateHistory({ ...currentHistory.current, [path]: url });
    },
    [updateHistory]
  );
  function closeHistory(path: ListPath) {
    const next = { ...currentHistory.current };
    delete next[path];
    updateHistory(next);
  }
  const signOut = useManagerSession((state) => state.signOut);
  const navigate = useNavigate();
  const queryClient = useContext(QueryClientContext);
  const [logoutError, setLogoutError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  async function handleSignOut() {
    if (loggingOut) return;
    if (useHttp) {
      setLoggingOut(true);
      setLogoutError(false);
      try {
        await logout();
      } catch (error) {
        if (!(
          error &&
          typeof error === 'object' &&
          'code' in error &&
          error.code === 'UNAUTHORIZED'
        )) {
          setLogoutError(true);
          return;
        }
      } finally {
        setLoggingOut(false);
      }
      await queryClient?.cancelQueries();
      queryClient?.clear();
    }
    updateHistory({});
    signOut();
    navigate('/login', { replace: true });
  }
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {translate('Skip to content')}
      </a>
      <aside className="sidebar" aria-label={translate('Workspace navigation')}>
        <div className="brand">
          <span className="brand-mark">O</span>
          <span>
            Operations
            <br />
            Manager
          </span>
        </div>
        <p className="sidebar-caption">{translate('Workspace')}</p>
        <nav className="primary-nav" aria-label={translate('Primary')}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            >
              <span className="nav-index" aria-hidden="true">
                {localize(link.shortLabel)}
              </span>
              {localize(link.label)}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          {translate('Built for focused decisions')}
          <br />
          <span>{translate('Demo environment')}</span>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">{translate('Operations workspace')}</span>
            <strong>{translate('Manager console')}</strong>
          </div>
          <div className="topbar-actions">
            <LanguageSelector />
            <span className="identity">{localize(displayName)}</span>
            <button
              className="button button-secondary"
              type="button"
              onClick={handleSignOut}
              disabled={loggingOut}
            >
              {translate('Sign out')}
            </button>
          </div>
        </header>
        {Object.keys(history).length > 0 && (
          <nav className="customer-history" aria-label={translate('Query history')}>
            {(Object.keys(history) as ListPath[]).map((path) => (
              <span className="history-entry" key={path}>
                <Link
                  to={history[path]!}
                  aria-current={matchPath(path, pathname) ? 'page' : undefined}
                >
                  {translate(path === '/activities' ? 'Activity' : 'Customers')}
                </Link>
                <button
                  type="button"
                  aria-label={translate(
                    path === '/activities' ? 'Close Activity' : 'Close Customers'
                  )}
                  onClick={() => closeHistory(path)}
                >
                  &times;
                </button>
              </span>
            ))}
            <button type="button" onClick={() => updateHistory({})}>
              {translate('Clear history')}
            </button>
          </nav>
        )}
        <main id="main-content" className="workspace-content">
          <Suspense
            fallback={
              <div className="page-loading" role="status">
                {translate('Loading page\u2026')}
              </div>
            }
          >
            <>
              {logoutError && <p role="alert">Unable to sign out. Try again.</p>}
              <RecordListHistory.Provider value={recordHistory}>
                <Outlet />
              </RecordListHistory.Provider>
            </>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
