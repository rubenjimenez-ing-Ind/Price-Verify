import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

describe('POST /api/auth/registro', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://priceverify-test.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
    process.env.APP_URL = 'https://priceverify.example';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  function crearSolicitud(body: unknown) {
    return new NextRequest('http://localhost/api/auth/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  it('rechaza datos inválidos antes de llamar a Supabase', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    const respuesta = await POST(
      crearSolicitud({ email: 'correo-invalido', password: 'corta' }),
    );

    expect(respuesta.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('crea la cuenta confirmada con email normalizado usando la clave administrativa', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        Response.json({ id: 'usuario-de-prueba', email_confirmed_at: '2026-11-27T00:00:00Z' }),
      );

    const respuesta = await POST(
      crearSolicitud({ email: '  Persona@Correo.com ', password: 'clave-segura-123' }),
    );
    const llamada = fetchMock.mock.calls[0];

    expect(respuesta.status).toBe(201);
    expect(llamada).toBeDefined();
    if (!llamada) {
      throw new Error('Supabase Auth no fue llamado.');
    }

    const [url, opciones] = llamada;
    expect(String(url)).toBe('https://priceverify-test.supabase.co/auth/v1/admin/users');
    expect(opciones?.headers).toMatchObject({
      apikey: 'test-service-role-key',
      Authorization: 'Bearer test-service-role-key',
    });
    expect(JSON.parse(String(opciones?.body))).toEqual({
      email: 'persona@correo.com',
      password: 'clave-segura-123',
      email_confirm: true,
    });
    expect((await respuesta.json()).message).toContain('creada y confirmada');
  });

  it('propaga el límite de registros sin exponer la respuesta de Supabase', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('detalle interno', {
        status: 429,
        headers: { 'Retry-After': '60' },
      }),
    );

    const respuesta = await POST(
      crearSolicitud({ email: 'persona@correo.com', password: 'clave-segura-123' }),
    );

    expect(respuesta.status).toBe(429);
    expect(respuesta.headers.get('Retry-After')).toBe('60');
    expect((await respuesta.json()).error).not.toContain('detalle interno');
  });
});
