import type { ReactNode } from 'react';
import { MarcaPriceVerify } from '@/components/MarcaPriceVerify';

export function AutenticacionPriceVerify({ children }: { children: ReactNode }) {
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="auth-story" aria-label="Beneficios de PriceVerify">
          <div className="auth-story__brand">
            <MarcaPriceVerify tamano={48} alt="" />
            <span>PriceVerify</span>
          </div>

          <div className="auth-story__copy">
            <p className="auth-story__eyebrow">Compra con confianza</p>
            <h2>
              Cada precio,
              <br />
              en su lugar.
            </h2>
            <p className="auth-story__description">
              Verifica el precio de cada producto y controla tu compra desde un solo lugar.
            </p>
          </div>

          <div className="auth-art" aria-hidden="true">
            <div className="auth-art__halo" />
            <div className="auth-art__bag">
              <span className="auth-art__handle" />
              <span className="auth-art__fruit auth-art__fruit--orange" />
              <span className="auth-art__fruit auth-art__fruit--apple" />
              <span className="auth-art__leaf" />
              <span className="auth-art__bag-stripe" />
            </div>
            <div className="auth-art__price">
              <span className="auth-art__check">✓</span>
              <span>
                <strong>Precio verificado</strong>
                <small>Compra sin sorpresas</small>
              </span>
            </div>
            <div className="auth-art__sparkle auth-art__sparkle--one">✳</div>
            <div className="auth-art__sparkle auth-art__sparkle--two">✦</div>
          </div>

          <div className="auth-story__footer">
            <span aria-hidden="true">✦</span>
            Claridad para elegir mejor
          </div>
        </aside>

        <div className="auth-panel">
          <div className="auth-panel__topline">
            <span>Tu espacio PriceVerify</span>
            <span className="auth-panel__secure">
              <span aria-hidden="true" />
              Conexión segura
            </span>
          </div>
          {children}
          <p className="auth-panel__footnote">
            Precios claros. Decisiones inteligentes.
          </p>
        </div>
      </div>
    </main>
  );
}
