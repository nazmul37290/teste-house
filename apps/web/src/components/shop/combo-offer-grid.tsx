import Link from 'next/link';
import { formatTaka } from '@/lib/money';
import type { ComboOffer } from '@/lib/storefront-types';
import { ShopImage } from './shop-image';

export function ComboOfferGrid({ offers }: { offers: ComboOffer[] }) {
  if (!offers.length)
    return (
      <p className="rounded-card border border-dashed border-line p-8 text-center text-ink-muted">
        No combo offers are available right now.
      </p>
    );
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
      {offers.map((offer) => (
        <li key={offer.id} className="overflow-hidden rounded-card border border-line bg-surface">
          <Link href={`/offers/${offer.slug}`} className="block">
            {offer.image ? (
              <ShopImage
                image={offer.image}
                sizes="(min-width: 1024px) 270px, 50vw"
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="aspect-square bg-neutral-100" />
            )}
            <div className="space-y-2 p-3 sm:p-4">
              <span className="inline-flex rounded-full bg-haldi/20 px-2 py-1 text-xs font-bold text-petrol">
                Combo offer
              </span>
              <h2 className="line-clamp-2 font-semibold text-ink">{offer.title}</h2>
              <p className="flex items-baseline gap-2">
                <strong className="text-lg text-petrol">Tk {formatTaka(offer.offerPrice)}</strong>
                <del className="text-sm text-ink-muted">Tk {formatTaka(offer.regularPrice)}</del>
              </p>
              <p className="text-xs text-ink-muted">{offer.items.length} products in this combo</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
