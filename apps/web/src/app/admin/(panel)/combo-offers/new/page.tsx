import Link from 'next/link';
import { NoAccess } from '@/components/admin/no-access';
import { ComboOfferForm } from '@/components/admin/combo-offer-form';
import { PageHeader } from '@/components/ui';
import { adminForPage } from '@/lib/admin-page';

export default async function NewComboOfferPage() {
  if (!(await adminForPage('combo_offers.manage'))) return <NoAccess />;
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/admin/combo-offers" className="underline">
          ← Combo offers
        </Link>
      </p>
      <PageHeader
        title="Create combo offer"
        description="Choose products and quantities, then set one offer image, description, properties, and price."
      />
      <div className="max-w-4xl">
        <ComboOfferForm />
      </div>
    </>
  );
}
