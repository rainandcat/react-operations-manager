import { useHttp } from '@/services/httpTransport';
import { create, type StateCreator } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { MockManagerSession } from './types';

interface ManagerSessionState {
  session: MockManagerSession | null;
  signIn: (session: MockManagerSession) => void;
  signOut: () => void;
}

const sessionState: StateCreator<ManagerSessionState> = (set) => ({
  session: null,
  signIn: (session) => set({ session }),
  signOut: () => set({ session: null })
});

export const useManagerSession = useHttp
  ? create(sessionState)
  : create<ManagerSessionState>()(
      persist(sessionState, {
        name: 'operations-manager-demo-session',
        storage: createJSONStorage(() => sessionStorage),
        partialize: (state) => ({ session: state.session })
      })
    );
