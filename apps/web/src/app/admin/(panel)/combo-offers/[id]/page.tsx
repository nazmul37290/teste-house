import Link from 'next/link';
import { NoAccess } from '@/components/admin/no-access';
import { ComboOfferForm } from '@/components/admin/combo-offer-form';
import { PageHeader } from '@/components/ui';
import { adminForPage } from '@/lib/admin-page';
import { apiServer } from '@/lib/api-server';
import type { ComboOfferAdmin } from '@/lib/admin-types';

export default async function EditComboOfferPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await adminForPage('combo_offers.manage'))) return <NoAccess />;
  const { id } = await params;
  const offer = await apiServer<ComboOfferAdmin>(`/admin/combo-offers/${id}`);
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/admin/combo-offers" className="underline">
          ← Combo offers
        </Link>
      </p>
      <PageHeader title={offer.title} description={`/offers/${offer.slug}`} />
      <div className="max-w-4xl">
        <ComboOfferForm offer={offer} />
      </div>
    </>
  );
}
