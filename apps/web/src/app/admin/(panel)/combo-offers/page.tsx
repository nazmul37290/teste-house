import Link from 'next/link';
import { NoAccess } from '@/components/admin/no-access';
import { buttonClass, PageHeader } from '@/components/ui';
import { can } from '@/lib/admin-nav';
import { adminForPage } from '@/lib/admin-page';
import { apiServer } from '@/lib/api-server';

type Row = {
  id: string;
  title: string;
  slug: string;
  offerPrice: string;
  regularPrice: string;
  isActive: boolean;
  items: { productName: string; variantName: string; quantity: number }[];
};

export default async function ComboOffersPage() {
  const admin = await adminForPage('combo_offers.manage');
  if (!admin || !can(admin, 'combo_offers.manage')) return <NoAccess />;
  const rows = await apiServer<Row[]>('/admin/combo-offers');
  return (
    <div className="space-y-6">
      <PageHeader
        title="Combo offers"
        description="Build one offer from multiple product variants, a single offer price, and combo properties."
        actions={
          <Link href="/admin/combo-offers/new" className={buttonClass()}>
            Create combo offer
          </Link>
        }
      />
      {rows.length ? (
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="p-3">Combo offer</th>
                <th className="p-3">Included</th>
                <th className="p-3">Price</th>
                <th className="p-3">Status</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="p-3 font-semibold">{row.title}</td>
                  <td className="p-3">
                    {row.items
                      .map((item) => `${item.productName} (${item.variantName}) × ${item.quantity}`)
                      .join(', ')}
                  </td>
                  <td className="p-3">
                    Tk {row.offerPrice}{' '}
                    <span className="text-ink-muted line-through">{row.regularPrice}</span>
                  </td>
                  <td className="p-3">{row.isActive ? 'Published' : 'Draft'}</td>
                  <td className="p-3">
                    <Link
                      className="font-semibold text-petrol underline"
                      href={`/admin/combo-offers/${row.id}`}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-card border border-dashed border-line p-8 text-center text-ink-muted">
          No combo offers yet. Create one to combine products under a single offer.
        </p>
      )}
    </div>
  );
}
