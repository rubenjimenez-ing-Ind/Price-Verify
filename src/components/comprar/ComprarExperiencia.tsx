'use client';

import { useState } from 'react';
import { useEffect } from 'react';
import Link from 'next/link';
import type { ResultadoCarrito } from '@/lib/dataService';
import { useDeviceId } from '@/lib/hooks/useDeviceId';
import { solicitarApi } from '@/lib/apiClient';
import { BuscadorProducto } from '@/components/comprar/BuscadorProducto';
import { Carrito } from '@/components/comprar/Carrito';
import { FichaProducto } from '@/components/comprar/FichaProducto';

export function ComprarExperiencia() {
  const deviceId = useDeviceId();
  const [codigoSeleccionado, setCodigoSeleccionado] = useState<string | null>(null);
  const [codigoInicial, setCodigoInicial] = useState<string | undefined>();
  const [versionCarrito, setVersionCarrito] = useState(0);

  useEffect(() => {
    const codigo = new URLSearchParams(window.location.search).get('codigo');
    if (!codigo) return;
    setCodigoInicial(codigo);
    setCodigoSeleccionado(codigo);
    window.history.replaceState(null, '', '/comprar');
  }, []);

  async function agregar(codigo: string, cantidad: number): Promise<ResultadoCarrito> {
    if (!deviceId) throw new Error('No se pudo identificar este dispositivo.');
    const resultado = await solicitarApi<ResultadoCarrito>('/api/publico/carrito', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId, codigo, cantidad }),
    });
    setVersionCarrito((actual) => actual + 1);
    return resultado;
  }

  return (
    <main className="buy-page mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="buy-hero mb-6">
        <div className="buy-hero__content">
          <p className="buy-hero__eyebrow">Compra con confianza</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-5xl">
            Tu compra, clara y sin sorpresas.
          </h1>
          <p className="buy-hero__description">
            Encuentra tus productos favoritos, verifica cada precio y lleva el control de tu compra
            en un solo lugar.
          </p>
          <Link href="/comprar/escanear" className="buy-hero__action">
            Escanear un producto <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="buy-hero__art" aria-hidden="true">
          <div className="buy-hero__bag">
            <span className="buy-hero__fruit buy-hero__fruit--orange" />
            <span className="buy-hero__fruit buy-hero__fruit--apple" />
            <span className="buy-hero__leaf" />
          </div>
          <div className="buy-hero__note">
            <span className="buy-hero__check">✓</span>
            <span>
              <strong>Precio verificado</strong>
              <small>Compra con tranquilidad</small>
            </span>
          </div>
        </div>
      </div>

      <div className="buy-workspace grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
        <section className="buy-products-column space-y-5">
          <div className="buy-search-panel rounded-2xl border border-pv-border bg-white p-4 shadow-sm sm:p-5">
            <BuscadorProducto
              codigoInicial={codigoInicial}
              alSeleccionar={setCodigoSeleccionado}
            />
          </div>
          <FichaProducto codigo={codigoSeleccionado} alAgregar={agregar} />
        </section>
        <Carrito deviceId={deviceId} version={versionCarrito} />
      </div>
    </main>
  );
}
