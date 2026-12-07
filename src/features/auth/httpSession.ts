import type { ApiResponse } from '@/services/apiTypes';
import { httpRead, httpWrite } from '@/services/httpTransport';
import type { MockManagerSession } from './types';

export async function login(login: string, password: string) {
  return (await httpWrite<ApiResponse<MockManagerSession>>('/session', 'POST', { login, password }))
    .data;
}

export async function restoreSession() {
  return (await httpRead<ApiResponse<MockManagerSession>>('/session')).data;
}

export function logout() {
  return httpWrite<void>('/session', 'DELETE');
}
