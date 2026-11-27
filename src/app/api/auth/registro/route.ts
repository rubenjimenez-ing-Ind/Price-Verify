import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { establecerCookieSesion } from '@/lib/auth-session-cookie';
import { obtenerConfiguracionSupabase } from '@/lib/supabase-config';

export const runtime = 'nodejs';

const esquemaSolicitud = z.object({
  email: z.string().trim().email('Ingresa un correo electrónico válido.').transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .max(128, 'La contraseña no puede superar 128 caracteres.'),
});

export async function POST(request: NextRequest) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ error: 'La solicitud no contiene JSON válido.' }, { status: 400 });
  }

  const validacion = esquemaSolicitud.safeParse(cuerpo);
  if (!validacion.success) {
    return NextResponse.json(
      { error: validacion.error.issues[0]?.message ?? 'Revisa los datos ingresados.' },
      { status: 400 },
    );
  }

  const supabase = obtenerConfiguracionSupabase();
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!supabase?.serviceRoleKey || !secret || secret.length < 32) {
    console.error('Supabase Admin registration or session is not configured.');
    return NextResponse.json(
      { error: 'No se pudo crear la cuenta. Inténtalo más tarde.' },
      { status: 500 },
    );
  }

  let cuentaCreada = false;
  try {
    const respuesta = await fetch(`${supabase.url}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        apikey: supabase.serviceRoleKey,
        Authorization: `Bearer ${supabase.serviceRoleKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...validacion.data,
        email_confirm: true,
      }),
      cache: 'no-store',
    });

    if (respuesta.status === 429) {
      const retryAfter = respuesta.headers.get('Retry-After');
      return NextResponse.json(
        { error: 'Se alcanzó el límite temporal de registros. Espera antes de volver a intentarlo.' },
        { status: 429, headers: retryAfter ? { 'Retry-After': retryAfter } : undefined },
      );
    }

    if (respuesta.status === 409 || respuesta.status === 422) {
      return NextResponse.json(
        { error: 'No se pudo crear la cuenta. Revisa si el correo ya está registrado.' },
        { status: 409 },
      );
    }

    if (respuesta.status === 400) {
      return NextResponse.json(
        { error: 'No se pudo crear la cuenta. Verifica el correo y los requisitos de la contraseña.' },
        { status: 400 },
      );
    }

    if (!respuesta.ok) {
      console.error(`Supabase Auth registration returned HTTP ${respuesta.status}.`);
      return NextResponse.json(
        { error: 'No se pudo crear la cuenta. Inténtalo más tarde.' },
        { status: 502 },
      );
    }

    const resultado: unknown = await respuesta.json();
    if (
      typeof resultado !== 'object' ||
      resultado === null ||
      !('id' in resultado) ||
      typeof resultado.id !== 'string'
    ) {
      console.error('Supabase Admin returned an invalid created user.');
      return NextResponse.json(
        { error: 'No se pudo crear la cuenta. Inténtalo más tarde.' },
        { status: 502 },
      );
    }

    cuentaCreada = true;
    const respuestaSesion = await fetch(
      `${supabase.url}/auth/v1/token?grant_type=password`,
      {
        method: 'POST',
        headers: {
          apikey: supabase.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validacion.data),
        cache: 'no-store',
      },
    );

    if (!respuestaSesion.ok) {
      console.error(`Supabase Auth auto-login returned HTTP ${respuestaSesion.status}.`);
      return NextResponse.json(
        {
          error: 'La cuenta se creó, pero no se pudo iniciar sesión automáticamente. Ingresa con tus datos.',
          accountCreated: true,
        },
        { status: 502 },
      );
    }

    const resultadoSesion: unknown = await respuestaSesion.json();
    if (
      typeof resultadoSesion !== 'object' ||
      resultadoSesion === null ||
      !('user' in resultadoSesion) ||
      typeof resultadoSesion.user !== 'object' ||
      resultadoSesion.user === null ||
      !('id' in resultadoSesion.user) ||
      resultadoSesion.user.id !== resultado.id ||
      !('access_token' in resultadoSesion) ||
      typeof resultadoSesion.access_token !== 'string' ||
      !('expires_in' in resultadoSesion) ||
      typeof resultadoSesion.expires_in !== 'number' ||
      !Number.isFinite(resultadoSesion.expires_in) ||
      resultadoSesion.expires_in <= 0
    ) {
      console.error('Supabase Auth returned an invalid auto-login response.');
      return NextResponse.json(
        {
          error: 'La cuenta se creó, pero no se pudo iniciar sesión automáticamente. Ingresa con tus datos.',
          accountCreated: true,
        },
        { status: 502 },
      );
    }

    const respuestaFinal = NextResponse.json({ success: true }, { status: 201 });
    await establecerCookieSesion(
      respuestaFinal,
      resultadoSesion.user.id,
      resultadoSesion.access_token,
      resultadoSesion.expires_in,
      secret,
    );
    return respuestaFinal;
  } catch (error) {
    const isNetworkError =
      error instanceof TypeError ||
      (error instanceof Error && 'cause' in error && error.cause instanceof Error);

    console.error('Unable to register with Supabase Auth.', error);
    if (cuentaCreada) {
      return NextResponse.json(
        {
          error: 'La cuenta se creó, pero no se pudo iniciar sesión automáticamente. Ingresa con tus datos.',
          accountCreated: true,
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        error: isNetworkError
          ? 'No se pudo conectar con el servicio de autenticación. Inténtalo de nuevo más tarde.'
          : 'No se pudo crear la cuenta. Inténtalo más tarde.',
      },
      { status: isNetworkError ? 503 : 502 },
    );
  }
}
