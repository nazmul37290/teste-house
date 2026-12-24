import type { Metadata } from 'next';
import { ComboOfferGrid } from '@/components/shop/combo-offer-grid';
import { getComboOffers } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Combo offers' };
export default async function OffersPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-[30px] text-petrol sm:text-[36px]">Combo offers</h1>
      <p className="max-w-2xl text-ink-muted">
        Multiple products together at one special offer price.
      </p>
      <ComboOfferGrid offers={await getComboOffers()} />
    </div>
  );
}
