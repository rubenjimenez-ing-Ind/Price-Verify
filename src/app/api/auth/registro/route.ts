import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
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
  if (!supabase?.serviceRoleKey) {
    console.error('Supabase Admin registration is not configured.');
    return NextResponse.json(
      { error: 'No se pudo crear la cuenta. Inténtalo más tarde.' },
      { status: 500 },
    );
  }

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

    return NextResponse.json(
      { message: 'Tu cuenta fue creada y confirmada. Ya puedes iniciar sesión.' },
      { status: 201 },
    );
  } catch (error) {
    const isNetworkError =
      error instanceof TypeError ||
      (error instanceof Error && 'cause' in error && error.cause instanceof Error);

    console.error('Unable to register with Supabase Auth.', error);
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
