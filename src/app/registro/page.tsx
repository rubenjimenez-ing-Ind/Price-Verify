'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AutenticacionPriceVerify } from '@/components/AutenticacionPriceVerify';

export default function RegistroPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function registrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError('');
    setMensaje('');

    if (contrasena.length < 8 || contrasena.length > 128) {
      setError('La contraseña debe tener entre 8 y 128 caracteres.');
      return;
    }
    if (contrasena !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: contrasena }),
      });
      const resultado = (await respuesta.json()) as {
        accountCreated?: boolean;
        error?: string;
      };

      if (!respuesta.ok) {
        if (resultado.accountCreated) {
          setMensaje(
            resultado.error ??
              'La cuenta se creó, pero no se pudo iniciar sesión automáticamente. Ingresa con tus datos.',
          );
          return;
        }
        setError(resultado.error ?? 'No se pudo crear la cuenta. Inténtalo de nuevo.');
        return;
      }

      router.replace('/comprar');
      router.refresh();
      return;
    } catch {
      setError('No se pudo conectar. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AutenticacionPriceVerify>
      <section className="auth-card">
        <div className="auth-card__heading">
          <p className="auth-card__eyebrow">Empieza a comprar con confianza</p>
          <h1>Crear cuenta</h1>
          <p>Regístrate para consultar productos y verificar tus precios.</p>
        </div>

        {mensaje ? (
          <>
            <p className="auth-message auth-message--success" role="status">{mensaje}</p>
            <Link href="/login" className="auth-submit auth-register__login">
              Ir a iniciar sesión
            </Link>
          </>
        ) : (
          <form className="auth-form" onSubmit={registrar} noValidate>
            <div>
              <label htmlFor="registro-email" className="auth-label">
                Correo electrónico
              </label>
              <input
                id="registro-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                className="auth-input"
                placeholder="tu@correo.com"
                aria-describedby={error ? 'registro-error' : undefined}
              />
            </div>

            <div>
              <label htmlFor="registro-contrasena" className="auth-label">
                Contraseña
              </label>
              <input
                id="registro-contrasena"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={contrasena}
                onChange={(evento) => setContrasena(evento.target.value)}
                className="auth-input"
                placeholder="Entre 8 y 128 caracteres"
                aria-describedby={error ? 'registro-error' : undefined}
              />
            </div>

            <div>
              <label htmlFor="registro-confirmacion" className="auth-label">
                Confirmar contraseña
              </label>
              <input
                id="registro-confirmacion"
                name="confirmacion"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={confirmacion}
                onChange={(evento) => setConfirmacion(evento.target.value)}
                className="auth-input"
                placeholder="Repite tu contraseña"
                aria-describedby={error ? 'registro-error' : undefined}
              />
            </div>

            {error && (
              <p id="registro-error" className="auth-message auth-message--error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={enviando} className="auth-submit">
              {enviando ? 'Creando cuenta...' : 'Registrarse'}
            </button>
          </form>
        )}

        {!mensaje && (
          <Link href="/login" className="auth-back-link">
            <span aria-hidden="true">←</span> Ya tengo una cuenta
          </Link>
        )}
      </section>
    </AutenticacionPriceVerify>
  );
}
