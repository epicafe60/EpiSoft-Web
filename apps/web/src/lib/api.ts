import { CSRF_HEADER, type Problem } from '@episoft/shared';

/** A failed API call, carrying the problem+json body (spec §8.1). */
/** The form was saved without any change: nothing is sent, and it is not an error to show in red. */
export class NothingToSave extends Error {
  constructor() {
    super('Aucune modification à enregistrer : la fiche est déjà à jour.');
  }
}

export class ApiError extends Error {
  constructor(readonly problem: Problem) {
    super(problem.detail ?? problem.title);
  }
  get status() {
    return this.problem.status;
  }
  /** Field errors by path, for forms. */
  fieldErrors(): Record<string, string> {
    return Object.fromEntries((this.problem.errors ?? []).map((e) => [e.path, e.message]));
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (method !== 'GET') headers[CSRF_HEADER] = '1';
  if (body !== undefined) headers['content-type'] = 'application/json';
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // R-OFF-08: back-office functions need the network; say so clearly.
    throw new ApiError({
      type: 'about:blank',
      title: 'Hors ligne',
      status: 0,
      detail: 'Le serveur est injoignable. Vérifiez la connexion réseau.',
    });
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      data && typeof data === 'object' && 'status' in data
        ? (data as Problem)
        : { type: 'about:blank', title: 'Erreur', status: res.status, detail: res.statusText },
    );
  }
  return data as T;
}

async function upload<T>(path: string, file: Blob): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    method: 'PUT',
    headers: { [CSRF_HEADER]: '1', 'content-type': file.type },
    credentials: 'same-origin',
    body: file,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(
      (data as Problem) ?? { type: 'about:blank', title: 'Erreur', status: res.status },
    );
  return data as T;
}

/** An image sent as it is (POST), its type announced as such and its name in a header. */
async function postImage<T>(path: string, file: File): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method: 'POST',
      headers: {
        [CSRF_HEADER]: '1',
        'content-type': file.type,
        'x-file-name': encodeURIComponent(file.name),
      },
      credentials: 'same-origin',
      body: file,
    });
  } catch {
    throw new ApiError({
      type: 'about:blank',
      title: 'Hors ligne',
      status: 0,
      detail: 'Le serveur est injoignable. Vérifiez la connexion réseau.',
    });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(
      data && typeof data === 'object' && 'status' in data
        ? (data as Problem)
        : { type: 'about:blank', title: 'Erreur', status: res.status, detail: res.statusText },
    );
  return data as T;
}

/** A file made by the server from a JSON body (the Excel export of a list), with its name. */
async function postForFile(path: string, body: unknown): Promise<{ blob: Blob; filename: string }> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method: 'POST',
      headers: { [CSRF_HEADER]: '1', 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError({
      type: 'about:blank',
      title: 'Hors ligne',
      status: 0,
      detail: 'Le serveur est injoignable. Vérifiez la connexion réseau.',
    });
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(
      data && typeof data === 'object' && 'status' in data
        ? (data as Problem)
        : { type: 'about:blank', title: 'Erreur', status: res.status, detail: res.statusText },
    );
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get('content-disposition') ?? '')?.[1];
  return { blob: await res.blob(), filename: name ?? 'export.xlsx' };
}

/** Raw file sent with POST (bank statements), the name travels in a header. */
async function postFile<T>(path: string, file: File): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    method: 'POST',
    headers: {
      [CSRF_HEADER]: '1',
      'content-type': 'application/octet-stream',
      'x-file-name': encodeURIComponent(file.name),
    },
    credentials: 'same-origin',
    body: file,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(
      (data as Problem) ?? { type: 'about:blank', title: 'Erreur', status: res.status },
    );
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T = void>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T = void>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T = void>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T = void>(path: string) => request<T>('DELETE', path),
  /** Raw body upload (images). */
  upload: <T = void>(path: string, file: Blob) => upload<T>(path, file),
  postFile: <T = void>(path: string, file: File) => postFile<T>(path, file),
  postForFile: (path: string, body: unknown) => postForFile(path, body),
  postImage: <T = void>(path: string, file: File) => postImage<T>(path, file),
};
