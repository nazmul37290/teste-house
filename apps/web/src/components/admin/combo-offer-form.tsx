'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { MediaPicker, type PickedImage } from '@/components/admin/media-picker';
import { Alert, Button, Card, Field, Input, Select, Textarea } from '@/components/ui';
import { api } from '@/lib/api-client';
import { useAction } from '@/lib/use-action';

type Offer = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  regularPrice: string;
  offerPrice: string;
  isActive: boolean;
  imageId: string | null;
  image: { url: string; altText: string } | null;
  items: { variantId: string; quantity: number }[];
  properties: { name: string; value: string }[];
};
type Option = { id: string; name: string; sku: string; product: { name: string; slug: string } };
type Property = { name: string; value: string };

export function ComboOfferForm({ offer }: { offer?: Offer }) {
  const router = useRouter();
  const { busy, status, run, fieldError } = useAction();
  const [options, setOptions] = useState<Option[]>([]);
  const [image, setImage] = useState<PickedImage>(
    offer?.image
      ? { id: offer.imageId ?? '', url: offer.image.url, altText: offer.image.altText }
      : null,
  );
  const [imageId, setImageId] = useState<string | null>(offer?.imageId ?? null);
  const [items, setItems] = useState(offer?.items ?? []);
  const [properties, setProperties] = useState<Property[]>(offer?.properties ?? []);
  const [loadError, setLoadError] = useState<string | null>(null);
  useEffect(() => {
    api<Option[]>('/admin/combo-offers/options')
      .then(setOptions)
      .catch((e: unknown) =>
        setLoadError(e instanceof Error ? e.message : 'Could not load product variants'),
      );
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      title: String(form.get('title') ?? '').trim(),
      slug: String(form.get('slug') ?? '').trim() || undefined,
      description: String(form.get('description') ?? '').trim() || null,
      imageId,
      regularPrice: String(form.get('regularPrice') ?? '').trim(),
      offerPrice: String(form.get('offerPrice') ?? '').trim(),
      isActive: form.get('isActive') === 'on',
      // The edit endpoint includes display metadata on each item. The write
      // schema intentionally accepts only the variant id and quantity.
      items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
      properties: properties.filter((p) => p.name.trim() && p.value.trim()),
    };
    const saved = await run(
      () =>
        api<Offer>(offer ? `/admin/combo-offers/${offer.id}` : '/admin/combo-offers', {
          method: offer ? 'PUT' : 'POST',
          body,
        }),
      offer ? 'Combo offer saved.' : 'Combo offer created.',
    );
    if (saved && !offer) router.push('/admin/combo-offers');
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {status ? <Alert tone={status.tone}>{status.text}</Alert> : null}
      {loadError ? <Alert>{loadError}</Alert> : null}
      <Card title="Offer details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Combo offer name" htmlFor="combo-title" error={fieldError('title')}>
            <Input
              id="combo-title"
              name="title"
              required
              maxLength={150}
              defaultValue={offer?.title}
            />
          </Field>
          <Field
            label="URL slug"
            htmlFor="combo-slug"
            hint="Leave blank to generate from the name."
            error={fieldError('slug')}
          >
            <Input id="combo-slug" name="slug" defaultValue={offer?.slug} />
          </Field>
          <Field
            label="Regular price (Tk)"
            htmlFor="combo-regular"
            error={fieldError('regularPrice')}
          >
            <Input
              id="combo-regular"
              name="regularPrice"
              inputMode="decimal"
              required
              defaultValue={offer?.regularPrice}
            />
          </Field>
          <Field label="Offer price (Tk)" htmlFor="combo-price" error={fieldError('offerPrice')}>
            <Input
              id="combo-price"
              name="offerPrice"
              inputMode="decimal"
              required
              defaultValue={offer?.offerPrice}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="Description"
              htmlFor="combo-description"
              error={fieldError('description')}
            >
              <Textarea
                id="combo-description"
                name="description"
                rows={5}
                defaultValue={offer?.description ?? ''}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <MediaPicker
              label="Combo image"
              value={image}
              onChange={(value) => {
                setImage(value);
                setImageId(value?.id ?? null);
              }}
              previewClassName="h-28 w-36 object-cover"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked={offer?.isActive} /> Publish on
            the Offer page
          </label>
        </div>
      </Card>
      <Card
        title="Products in this combo"
        description="Choose exact variants and quantities. They will be shown together as one combo offer."
      >
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={`${item.variantId}-${index}`} className="flex flex-wrap gap-2">
              <Select
                aria-label="Product variant"
                data-error-path={`items.${index}.variantId`}
                name={`items.${index}.variantId`}
                value={item.variantId}
                onChange={(e) =>
                  setItems((all) =>
                    all.map((x, i) => (i === index ? { ...x, variantId: e.target.value } : x)),
                  )
                }
              >
                <option value="">Choose product variant</option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.product.name} — {o.name} ({o.sku})
                  </option>
                ))}
              </Select>
              <Input
                aria-label="Quantity"
                data-error-path={`items.${index}.quantity`}
                name={`items.${index}.quantity`}
                type="number"
                min={1}
                max={100}
                value={item.quantity}
                className="w-24"
                onChange={(e) =>
                  setItems((all) =>
                    all.map((x, i) =>
                      i === index ? { ...x, quantity: Number(e.target.value) } : x,
                    ),
                  )
                }
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => setItems((all) => all.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            disabled={items.length >= 20}
            onClick={() => setItems((all) => [...all, { variantId: '', quantity: 1 }])}
          >
            Add product
          </Button>
        </div>
      </Card>
      <Card
        title="Combo properties"
        description="Add properties shoppers should know, such as total pieces, combined size, or a bundle note."
      >
        <div className="space-y-3">
          {properties.map((p, index) => (
            <div className="flex gap-2" key={index}>
              <Input
                aria-label="Property name"
                placeholder="Property"
                value={p.name}
                onChange={(e) =>
                  setProperties((all) =>
                    all.map((x, i) => (i === index ? { ...x, name: e.target.value } : x)),
                  )
                }
              />
              <Input
                aria-label="Property value"
                placeholder="Value"
                value={p.value}
                onChange={(e) =>
                  setProperties((all) =>
                    all.map((x, i) => (i === index ? { ...x, value: e.target.value } : x)),
                  )
                }
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => setProperties((all) => all.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            disabled={properties.length >= 30}
            onClick={() => setProperties((all) => [...all, { name: '', value: '' }])}
          >
            Add property
          </Button>
        </div>
      </Card>
      <Button type="submit" disabled={busy || items.length < 2 || items.some((x) => !x.variantId)}>
        Save combo offer
      </Button>
    </form>
  );
}
