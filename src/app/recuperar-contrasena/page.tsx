'use client';

import { useState, type FormEvent } from 'react';
import { AutenticacionPriceVerify } from '@/components/AutenticacionPriceVerify';

export default function RecuperarContrasenaPage() {
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [esError, setEsError] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function solicitarEnlace(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensaje('');
    setEsError(false);
    setEnviando(true);

    try {
      const respuesta = await fetch('/api/auth/recuperar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const resultado = (await respuesta.json()) as { message?: string; error?: string };

      if (!respuesta.ok) {
        setEsError(true);
        setMensaje(resultado.error ?? 'No se pudo solicitar el restablecimiento.');
        return;
      }

      setMensaje(resultado.message ?? 'Revisa tu correo electrónico.');
    } catch {
      setEsError(true);
      setMensaje('No se pudo conectar. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AutenticacionPriceVerify>
      <section className="auth-card">
        <div className="auth-card__heading">
          <p className="auth-card__eyebrow">Recupera el acceso</p>
          <h1>Recuperar contraseña</h1>
          <p>Te enviaremos un enlace para crear una contraseña nueva.</p>
        </div>

        <form className="auth-form" onSubmit={solicitarEnlace}>
          <div>
            <label htmlFor="email-recuperacion" className="auth-label">
              Correo electrónico
            </label>
            <input
              id="email-recuperacion"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              required
              className="auth-input"
              placeholder="tu@correo.com"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="auth-submit"
          >
            {enviando ? 'Enviando...' : 'Enviar enlace'}
          </button>
        </form>

        {mensaje && (
          <p className={`auth-message ${esError ? 'auth-message--error' : 'auth-message--success'}`} role={esError ? 'alert' : 'status'}>
            {mensaje}
          </p>
        )}

        <a href="/login" className="auth-back-link">
          <span aria-hidden="true">←</span> Volver al inicio de sesión
        </a>
      </section>
    </AutenticacionPriceVerify>
  );
}
