import { cookies } from 'next/headers';
import type { AxiosResponse } from 'axios';
import { api } from './api';
import type { FetchNotesParams, FetchNotesResponse } from './clientApi';
import type { Note } from '@/types/note';
import type { User } from '@/types/user';

interface CheckSessionResponse {
  success: boolean;
}

// Серверні компоненти не мають доступу до кук браузера автоматично,
// тому передаємо їх вручну в заголовку Cookie.
const getCookieHeader = async () => {
  const cookieStore = await cookies();
  return { Cookie: cookieStore.toString() };
};

export const fetchNotes = async ({
  page,
  perPage = 12,
  search,
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> => {
  const response = await api.get<FetchNotesResponse>('/notes', {
    params: {
      page,
      perPage,
      ...(search ? { search } : {}),
      ...(tag ? { tag } : {}),
    },
    headers: await getCookieHeader(),
  });
  return response.data;
};

export const fetchNoteById = async (id: Note['id']): Promise<Note> => {
  const response = await api.get<Note>(`/notes/${id}`, {
    headers: await getCookieHeader(),
  });
  return response.data;
};

export const getMe = async (): Promise<User> => {
  const response = await api.get<User>('/users/me', {
    headers: await getCookieHeader(),
  });
  return response.data;
};

// Повертаємо повну відповідь: у proxy потрібні заголовки set-cookie
// з оновленими токенами.
export const checkSession = async (): Promise<
  AxiosResponse<CheckSessionResponse>
> => {
  return api.get<CheckSessionResponse>('/auth/session', {
    headers: await getCookieHeader(),
  });
};
