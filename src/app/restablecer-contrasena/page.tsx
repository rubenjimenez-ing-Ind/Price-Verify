'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AutenticacionPriceVerify } from '@/components/AutenticacionPriceVerify';
import {
  obtenerDescripcionErrorRecuperacion,
  obtenerTokenRecuperacionDesdeUrl,
} from '@/lib/auth/reset-password';

export default function RestablecerContrasenaPage() {
  const router = useRouter();
  const [accessToken, setAccessToken] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');
  const [enlaceListo, setEnlaceListo] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const urlActual = window.location.href;
    const token = obtenerTokenRecuperacionDesdeUrl(urlActual);
    const tipoDeHash = new URLSearchParams(
      window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash,
    ).get('type');

    if (token && (tipoDeHash === 'recovery' || !tipoDeHash)) {
      setAccessToken(token);
      setEnlaceListo(true);
      const cleanUrl = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', cleanUrl);
      return;
    }

    const descripcion = obtenerDescripcionErrorRecuperacion(urlActual);
    setError(
      descripcion
        ? 'El enlace no es válido o ya venció. Solicita otro.'
        : 'Abre esta página desde el enlace de recuperación que recibiste por correo.',
    );
    setEnlaceListo(true);
  }, []);

  async function guardarContrasena(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError('');

    if (contrasena !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setGuardando(true);
    try {
      const respuesta = await fetch('/api/auth/restablecer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, contrasena, confirmacion }),
      });
      const resultado = (await respuesta.json()) as { error?: string };

      if (!respuesta.ok) {
        setError(resultado.error ?? 'No se pudo restablecer la contraseña.');
        return;
      }

      router.replace('/login?contrasenaRestablecida=1');
    } catch {
      setError('No se pudo conectar. Inténtalo de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <AutenticacionPriceVerify>
      <section className="auth-card">
        <div className="auth-card__heading">
          <p className="auth-card__eyebrow">Un último paso</p>
          <h1>Crear contraseña nueva</h1>
          <p>Elige una contraseña segura para proteger tu cuenta.</p>
        </div>

        {!enlaceListo ? (
          <p className="auth-message" role="status">Validando el enlace...</p>
        ) : accessToken ? (
          <form className="auth-form" onSubmit={guardarContrasena}>
            <div>
              <label htmlFor="nueva-contrasena" className="auth-label">
                Nueva contraseña
              </label>
              <input
                id="nueva-contrasena"
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={contrasena}
                onChange={(evento) => setContrasena(evento.target.value)}
                required
                className="auth-input"
              />
            </div>

            <div>
              <label htmlFor="confirmar-contrasena" className="auth-label">
                Confirmar contraseña
              </label>
              <input
                id="confirmar-contrasena"
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={confirmacion}
                onChange={(evento) => setConfirmacion(evento.target.value)}
                required
                className="auth-input"
              />
            </div>

            {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}

            <button
              type="submit"
              disabled={guardando}
              className="auth-submit"
            >
              {guardando ? 'Guardando...' : 'Restablecer contraseña'}
            </button>
          </form>
        ) : (
          <div className="auth-form auth-form--message">
            <p className="auth-message auth-message--error" role="alert">{error}</p>
            <a href="/recuperar-contrasena" className="auth-back-link">
              Solicitar otro enlace <span aria-hidden="true">→</span>
            </a>
          </div>
        )}
      </section>
    </AutenticacionPriceVerify>
  );
}
