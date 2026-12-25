import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShopImage } from '@/components/shop/shop-image';
import { ComboOfferBuyBox } from '@/components/shop/combo-offer-buy-box';
import { formatTaka } from '@/lib/money';
import { getComboOffers } from '@/lib/storefront';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const offer = (await getComboOffers()).find((item) => item.slug === slug);
  return { title: offer?.title ?? 'Combo offer', description: offer?.description ?? undefined };
}
export default async function ComboOfferPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const offer = (await getComboOffers()).find((item) => item.slug === slug);
  if (!offer) notFound();
  return (
    <article className="mx-auto max-w-5xl space-y-8">
      <Link href="/offers" className="text-sm font-semibold text-petrol underline">
        ← All combo offers
      </Link>
      <div className="grid gap-8 md:grid-cols-2">
        {offer.image ? (
          <ShopImage
            image={offer.image}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="aspect-square w-full rounded-card object-cover"
          />
        ) : (
          <div className="aspect-square rounded-card bg-neutral-100" />
        )}
        <div className="space-y-5">
          <p className="text-sm font-bold uppercase tracking-wide text-petrol">Combo offer</p>
          <h1 className="font-display text-3xl text-petrol">{offer.title}</h1>
          <p className="flex items-baseline gap-3">
            <strong className="text-2xl text-petrol">Tk {formatTaka(offer.offerPrice)}</strong>
            <del className="text-ink-muted">Tk {formatTaka(offer.regularPrice)}</del>
          </p>
          {offer.description ? (
            <p className="whitespace-pre-line text-ink-muted">{offer.description}</p>
          ) : null}
          <ComboOfferBuyBox comboOfferId={offer.id} />
          <h2 className="font-display text-xl text-petrol">Products included</h2>
          <ul className="space-y-2">
            {offer.items.map((item) => (
              <li key={item.variantId} className="rounded-control border border-line px-3 py-2">
                <Link
                  className="font-semibold text-petrol hover:underline"
                  href={`/product/${item.productSlug}`}
                >
                  {item.productName}
                </Link>
                <span className="text-ink-muted">
                  {' '}
                  · {item.variantName} × {item.quantity}
                </span>
              </li>
            ))}
          </ul>
          {offer.properties.length ? (
            <dl className="grid grid-cols-2 gap-2">
              {offer.properties.map((p, i) => (
                <div key={`${p.name}-${i}`} className="rounded-control bg-neutral-50 p-3">
                  <dt className="text-xs text-ink-muted">{p.name}</dt>
                  <dd className="font-semibold">{p.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </article>
  );
}
