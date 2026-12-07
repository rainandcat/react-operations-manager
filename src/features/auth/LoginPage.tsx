import { useHttp } from '@/services/httpTransport';
import { login } from './httpSession';
import { LanguageSelector } from '@/i18n/LanguageSelector';
import { translate, localize, useLocale } from '@/i18n';
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authenticateDemoManager } from './demoAuth';
import { useManagerSession } from './sessionStore';
interface LoginLocationState {
  from?: string;
}
export function LoginPage() {
  useLocale();
  const [account, setAccount] = useState(useHttp ? 'reviewer1' : 'reviewer@demo.invalid');
  const [passcode, setPasscode] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const session = useManagerSession((state) => state.session);
  const signIn = useManagerSession((state) => state.signIn);
  const location = useLocation();
  const from = (location.state as LoginLocationState | null)?.from;
  const destination =
    from?.startsWith('/') && !from.startsWith('//') && from.split(/[?#]/)[0] !== '/login'
      ? from
      : '/overview';
  if (session) return <Navigate to={destination} replace />;
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (useHttp) {
      setPending(true);
      setError('');
      try {
        signIn(await login(account, passcode));
      } catch {
        setError('Unable to sign in. Check your account and passcode.');
      } finally {
        setPending(false);
      }
      return;
    }
    if (!account.trim() || !passcode.trim()) {
      setError('Enter a demo account and passcode.');
      return;
    }
    const nextSession = authenticateDemoManager(account, passcode);
    if (!nextSession) {
      setError('Those demo details do not match. Try an account shown below.');
      return;
    }
    signIn(nextSession);
  }
  return (
    <main className="login-shell">
      <section className="login-intro" aria-labelledby="login-title">
        <span className="eyebrow">{translate('Operations Suite / Manager')}</span>
        <h1 id="login-title">{translate('Work with clarity.')}</h1>
        <p>
          {translate(
            'Explore a focused operations workspace built with React. Every account and workflow here is a demo.'
          )}
        </p>
        <div className="login-note">
          <strong>{translate('Two demo roles')}</strong>
          <span>{translate('Operator can browse. Reviewer can also open the review queue.')}</span>
        </div>
      </section>

      <section className="login-panel" aria-label={translate('Demo sign in')}>
        <LanguageSelector />
        <p className="eyebrow">{translate('Demo access')}</p>
        <h2>{translate('Sign in')}</h2>
        <p className="muted">
          {useHttp ? translate('Demo access') : translate('No real account or backend is used.')}
        </p>
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="account">{translate('Demo account')}</label>
          <input
            id="account"
            name="account"
            type={useHttp ? 'text' : 'email'}
            autoComplete="username"
            value={account}
            onChange={(event) => {
              setAccount(event.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
          />
          <label htmlFor="passcode">{translate('Demo passcode')}</label>
          <input
            id="passcode"
            name="passcode"
            type="password"
            autoComplete="current-password"
            value={passcode}
            onChange={(event) => {
              setPasscode(event.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
          />
          {error && (
            <p className="form-error" role="alert">
              {localize(error)}
            </p>
          )}
          <button className="button button-primary" type="submit" disabled={pending}>
            {translate('Open workspace')}
          </button>
        </form>
        {useHttp ? (
          <p className="demo-hint">reviewer1, reviewer2, operator</p>
        ) : (
          <div className="demo-hint">
            <p>
              <strong>{translate('Reviewer:')}</strong> reviewer@demo.invalid
            </p>
            <p>
              <strong>{translate('Operator:')}</strong> operator@demo.invalid
            </p>
            <p>
              <strong>{translate('Passcode:')}</strong>
              {translate('demo123')}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
