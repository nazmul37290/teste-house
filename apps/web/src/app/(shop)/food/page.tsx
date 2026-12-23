import type { Metadata } from 'next';
import { ProductListing } from '@/components/shop/product-listing';
import { ComboOfferGrid } from '@/components/shop/combo-offer-grid';
import { getComboOffers, listProducts, type ListParams } from '@/lib/storefront';

export const metadata: Metadata = { title: 'Food' };
const labels: Record<string, string> = {
  bestsellers: 'Best selling',
  offers: 'Combo offers',
  discounts: 'Discounts',
  events: 'Event picks',
  fresh: 'Fresh',
  'country-variety': 'Country variety',
  'doctor-suggested': 'Doctor suggested',
  vitamins: 'Vitamins',
  healthy: 'Healthy',
  dry: 'Dry goods',
  grocery: 'Grocery',
  liquid: 'Liquid goods',
};

export default async function FoodPage({ searchParams }: { searchParams: Promise<ListParams> }) {
  const params = await searchParams;
  const collection = Array.isArray(params.collection) ? params.collection[0] : params.collection;
  if (collection === 'offers')
    return (
      <div className="space-y-5">
        <h1 className="font-display text-[28px] leading-tight text-petrol sm:text-[34px]">
          Combo offers
        </h1>
        <ComboOfferGrid offers={await getComboOffers()} />
      </div>
    );
  const data = (await listProducts(params))!;
  return (
    <div className="space-y-5">
      <h1 className="font-display text-[28px] leading-tight text-petrol sm:text-[34px]">
        {labels[collection ?? ''] ?? 'Food'}
      </h1>
      <ProductListing
        data={data}
        params={params}
        basePath="/food"
        emptyText="No products match these filters."
        listName={labels[collection ?? ''] ?? 'Food'}
      />
    </div>
  );
}
