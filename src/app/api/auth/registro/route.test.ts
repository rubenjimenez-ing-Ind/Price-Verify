import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

describe('POST /api/auth/registro', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://priceverify-test.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
    process.env.AUTH_SESSION_SECRET = 'test-secret-with-at-least-32-characters';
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

  it('crea la cuenta, inicia sesión y establece la cookie segura', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        Response.json({ id: 'usuario-de-prueba', email_confirmed_at: '2026-11-27T00:00:00Z' }),
      )
      .mockResolvedValueOnce(
        Response.json({
          user: { id: 'usuario-de-prueba' },
          access_token: 'token-de-prueba',
          expires_in: 3600,
        }),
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

    const llamadaInicio = fetchMock.mock.calls[1];
    expect(llamadaInicio).toBeDefined();
    if (!llamadaInicio) {
      throw new Error('Supabase Auth no inició la sesión.');
    }
    expect(String(llamadaInicio[0])).toBe(
      'https://priceverify-test.supabase.co/auth/v1/token?grant_type=password',
    );
    expect(JSON.parse(String(llamadaInicio[1]?.body))).toEqual({
      email: 'persona@correo.com',
      password: 'clave-segura-123',
    });

    expect(respuesta.status).toBe(201);
    expect(respuesta.headers.get('set-cookie')).toContain('HttpOnly');
    expect((await respuesta.json()).success).toBe(true);
  });

  it('informa si la cuenta se creó pero falló el inicio de sesión automático', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json({ id: 'usuario-de-prueba' }))
      .mockResolvedValueOnce(new Response('falló el inicio de sesión', { status: 503 }));

    const respuesta = await POST(
      crearSolicitud({ email: 'persona@correo.com', password: 'clave-segura-123' }),
    );

    expect(respuesta.status).toBe(502);
    expect(respuesta.headers.get('set-cookie')).toBeNull();
    const cuerpo = await respuesta.json();
    expect(cuerpo.accountCreated).toBe(true);
    expect(cuerpo.error).toContain('La cuenta se creó');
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
