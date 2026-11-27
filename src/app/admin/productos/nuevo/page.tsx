import Link from 'next/link';
import { FormularioProducto } from '@/components/admin/FormularioProducto';

export default function NuevoProductoPage() {
  return (
    <main className="admin-form-page mx-auto max-w-3xl space-y-5 px-4 py-8">
      <Link href="/admin" className="font-semibold text-pv-primary underline-offset-2 hover:underline">
        Volver al catálogo
      </Link>
      <div className="admin-form-page__intro">
        <p className="admin-page__eyebrow">Catálogo</p>
        <h1 className="mt-1 text-3xl font-bold">Nuevo producto</h1>
        <p className="admin-page__description">Completa los datos para incluir un producto en las búsquedas.</p>
      </div>
      <FormularioProducto />
    </main>
  );
}
