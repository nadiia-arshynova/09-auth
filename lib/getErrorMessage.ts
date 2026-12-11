import { isAxiosError } from 'axios';

interface ApiErrorBody {
  error?: string;
  response?: { message?: string; validation?: { body?: { message?: string } } };
}

// Роути app/api повертають { error, response }, де response — тіло помилки бекенда.
export const getErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError<ApiErrorBody>(err)) {
    const data = err.response?.data;
    return (
      data?.response?.validation?.body?.message ??
      data?.response?.message ??
      data?.error ??
      err.message ??
      fallback
    );
  }
  return fallback;
};
