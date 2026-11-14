import { describe, expect, it } from 'vitest';
import { obtenerDescripcionErrorRecuperacion, obtenerTokenRecuperacionDesdeUrl } from './reset-password';

describe('reset-password helpers', () => {
  it('extrae el token desde el fragmento de Supabase', () => {
    expect(
      obtenerTokenRecuperacionDesdeUrl(
        'https://example.com/restablecer-contrasena#access_token=abc123&type=recovery',
      ),
    ).toBe('abc123');
  });

  it('extrae el token desde la query string para enlaces alternativos', () => {
    expect(
      obtenerTokenRecuperacionDesdeUrl(
        'https://example.com/restablecer-contrasena?token=xyz987&status=success',
      ),
    ).toBe('xyz987');
  });

  it('detecta descripcion de error en hash o query', () => {
    expect(
      obtenerDescripcionErrorRecuperacion(
        'https://example.com/restablecer-contrasena#error_description=invalid+token',
      ),
    ).toBe('invalid token');

    expect(
      obtenerDescripcionErrorRecuperacion(
        'https://example.com/restablecer-contrasena?error_description=expired',
      ),
    ).toBe('expired');
  });
});
