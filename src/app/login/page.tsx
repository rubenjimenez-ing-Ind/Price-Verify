'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AutenticacionPriceVerify } from '@/components/AutenticacionPriceVerify';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) {
      window.location.replace(`/restablecer-contrasena${window.location.hash}`);
      return;
    }

    if (new URLSearchParams(window.location.search).get('contrasenaRestablecida') === '1') {
      setMensaje('Tu contraseña se restableció. Ya puedes iniciar sesión.');
    } else if (new URLSearchParams(window.location.search).get('registro') === 'confirmado') {
      setMensaje('Tu correo fue confirmado. Ya puedes iniciar sesión.');
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    const hasPassword = password.trim().length > 0;

    setEmailError(isValidEmail ? '' : 'Ingresa un correo electrónico válido.');
    setPasswordError(hasPassword ? '' : 'La contraseña no puede estar vacía.');

    if (!isValidEmail || !hasPassword) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      const result = (await response.json()) as { error?: string; isAdmin?: boolean };

      if (!response.ok) {
        setPasswordError(result.error ?? 'Correo o contraseña incorrectos');
        setIsSubmitting(false);
        return;
      }

      router.push(result.isAdmin ? '/admin' : '/comprar');
      router.refresh();
      return;
    } catch {
      setPasswordError('No se pudo conectar. Inténtalo de nuevo.');
      setIsSubmitting(false);
    }
  }

  return (
    <AutenticacionPriceVerify>
      <section className="auth-card">
        <div className="auth-card__heading">
          <p className="auth-card__eyebrow">Qué bueno tenerte de vuelta</p>
          <h1>Inicia sesión</h1>
          <p>
            Accede para consultar y verificar tus precios.
          </p>
          {mensaje && <p className="auth-message auth-message--success" role="status">{mensaje}</p>}
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="email" className="auth-label">
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError('');
                setPasswordError('');
              }}
              aria-invalid={emailError ? 'true' : 'false'}
              aria-describedby={emailError ? 'email-error' : undefined}
              className="auth-input"
              placeholder="tu@correo.com"
            />
            {emailError && <p id="email-error" className="auth-message auth-message--error">{emailError}</p>}
          </div>

          <div>
            <div className="auth-label-row">
              <label htmlFor="password" className="auth-label">
                Contraseña
              </label>
              <a
                href="/recuperar-contrasena"
                className="auth-link"
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setPasswordError('');
              }}
              aria-invalid={passwordError ? 'true' : 'false'}
              aria-describedby={passwordError ? 'password-error' : undefined}
              className="auth-input"
              placeholder="Ingresa tu contraseña"
            />
            {passwordError && <p id="password-error" className="auth-message auth-message--error">{passwordError}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="auth-submit"
          >
            {isSubmitting ? 'Entrando...' : 'Iniciar sesión'}
          </button>
        </form>
        <div className="auth-register">
          <p>¿Aún no tienes cuenta?</p>
          <Link href="/registro" className="auth-register__button">
            Registrarse
          </Link>
        </div>
      </section>
    </AutenticacionPriceVerify>
  );
}
