export function obtenerTokenRecuperacionDesdeUrl(actualUrl: string): string | null {
  const url = new URL(actualUrl, 'http://localhost');

  const hashParams = new URLSearchParams(
    url.hash.startsWith('#') ? url.hash.slice(1) : url.hash,
  );
  const hashToken = hashParams.get('access_token') ?? hashParams.get('token');
  if (hashToken) {
    return hashToken;
  }

  const queryToken = url.searchParams.get('access_token') ?? url.searchParams.get('token');
  return queryToken ?? null;
}

export function obtenerDescripcionErrorRecuperacion(actualUrl: string): string | null {
  const url = new URL(actualUrl, 'http://localhost');
  const hashParams = new URLSearchParams(
    url.hash.startsWith('#') ? url.hash.slice(1) : url.hash,
  );

  return (
    hashParams.get('error_description') ??
    url.searchParams.get('error_description') ??
    hashParams.get('error') ??
    url.searchParams.get('error')
  );
}
