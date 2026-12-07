import { useHttp } from '@/services/httpTransport';
import { useManagerSession } from '@/features/auth/sessionStore';
import { restoreSession } from '@/features/auth/httpSession';
import { initializeLocale } from '@/i18n';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from '@/app/App';
import { ReviewApiProvider } from '@/features/reviews/ReviewApiProvider';
import '@/styles/global.css';
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000
    }
  }
});
async function start() {
  await initializeLocale();
  if (useHttp) {
    const session = await restoreSession().catch(() => null);
    if (session) useManagerSession.getState().signIn(session);
    else useManagerSession.getState().signOut();
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ReviewApiProvider>
          <App />
        </ReviewApiProvider>
      </QueryClientProvider>
    </StrictMode>
  );
}
void start().catch(() => {
  const root = document.getElementById('root')!;
  root.textContent = 'Could not load the language. ';
  const button = document.createElement('button');
  button.textContent = 'Try again';
  button.onclick = () => window.location.reload();
  root.append(button);
});
