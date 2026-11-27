import { TablaProductos } from '@/components/admin/TablaProductos';
import { MarcaPriceVerify } from '@/components/MarcaPriceVerify';
import { listarProductosAdmin } from '@/lib/dataService';

interface AdminPageProps {
  searchParams?: {
    busqueda?: string;
    incluirInactivos?: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const busqueda = searchParams?.busqueda ?? '';
  const incluirInactivos = searchParams?.incluirInactivos === 'true';
  const productos = await listarProductosAdmin({ busqueda, incluirInactivos });

  return (
    <main className="admin-page mx-auto max-w-7xl space-y-5 px-4 py-8">
      <div className="admin-page__intro">
        <div>
          <p className="admin-page__eyebrow">Panel de control</p>
          <h1 className="mt-1 text-3xl font-bold">Catálogo de productos</h1>
          <p className="admin-page__description">
            Administra nombres, imágenes y precios para mantener la información de compra al día.
          </p>
        </div>
        <span className="admin-page__stamp">
          <MarcaPriceVerify tamano={64} alt="" />
        </span>
      </div>
      <TablaProductos
        productos={productos}
        busqueda={busqueda}
        incluirInactivos={incluirInactivos}
      />
    </main>
  );
}
