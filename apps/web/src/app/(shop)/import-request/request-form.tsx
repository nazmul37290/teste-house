'use client';

import { useAction } from '@/lib/use-action';
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui';
import { apiUpload } from '@/lib/api-client';
import type { FormEvent } from 'react';

const profiles = [
  ['ECOMMERCE_MERCHANT', 'E-commerce or online merchant'],
  ['WHOLESALER_DISTRIBUTOR', 'Wholesaler or distributor'],
  ['MEDICAL_CLINIC', 'Medical clinic or diagnostic center'],
  ['RETAIL_SHOP', 'Retail outlet or shop owner'],
  ['INDIVIDUAL_IMPORTER', 'Individual importer for personal use'],
  ['CORPORATE_ENTERPRISE', 'Corporate or industrial enterprise'],
];
const categories = [
  ['CONSUMER_ELECTRONICS', 'Consumer electronics and gadgets'],
  ['HEALTH_SUPPLEMENTS', 'Health supplementaries'],
  ['MEDICAL_DEVICES', 'Medical devices or equipment'],
  ['GARMENT', 'Garment'],
  ['FOOD_SPICES', 'Food and spices'],
  ['BEAUTY_COSMETICS', 'Beauty cosmetics and skincare'],
  ['MACHINERY_TOOLS', 'Machinery and industrial tools'],
  ['APPAREL_TEXTILES', 'Apparel or fashion textiles'],
  ['GENERAL_COMMERCIAL', 'General commercial goods'],
];
const origins = [
  ['CHINA', 'China'],
  ['UNITED_STATES', 'United States'],
  ['JAPAN', 'Japan'],
  ['UAE', 'UAE'],
  ['GERMANY_EUROPE', 'Germany and Europe'],
  ['SOUTH_KOREA', 'South Korea'],
  ['THAILAND', 'Thailand'],
  ['UNITED_KINGDOM', 'United Kingdom'],
  ['INDIA', 'India'],
  ['OTHER', 'Other global destinations'],
];
const units = [
  ['PIECES', 'Pieces'],
  ['CARTONS', 'Cartons or boxes'],
  ['KILOGRAMS', 'Kilograms'],
  ['CUBIC_METERS', 'Cubic meters'],
  ['CONTAINER_20FT', '20 feet container'],
  ['CONTAINER_40FT', '40 feet container'],
  ['BOTTLES_PACKS', 'Bottles or packs'],
];
const freightModes = [
  ['AIR_CARGO_EXPRESS', 'Air cargo express'],
  ['REGULAR_AIR_CARGO', 'Regular air cargo'],
  ['SEA_FREIGHT_LCL', 'Sea freight LCL'],
  ['SEA_FREIGHT_PARTIAL_CONTAINER', 'Sea freight part container'],
  ['SEA_FREIGHT_FCL', 'Sea freight FCL full container'],
  ['INDIA_LAND_TRANSIT', 'Land border transit for India'],
];
const customsOptions = [
  ['DOORSTEP_CLEARANCE', 'Full doorstep and customs clearance'],
  ['PORT_CLEARANCE_ONLY', 'Airport or port clearance only'],
  ['FREIGHT_FORWARDING_ONLY', 'Freight forwarding only'],
];

function Options({ items }: { items: string[][] }) {
  return (
    <>
      <option value="">Choose an option</option>
      {items.map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </>
  );
}

export function ImportRequestForm() {
  const { busy, status, run } = useAction();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    const photo = form.elements.namedItem('photo');
    if (photo instanceof HTMLInputElement && !photo.files?.length) body.delete('photo');
    const saved = await run(
      () => apiUpload<{ id: string }>('/import-requests', body),
      'Your import request has been submitted. Our team will contact you.',
    );
    if (saved) form.reset();
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      {status ? <Alert tone={status.tone}>{status.text}</Alert> : null}

      <fieldset className="space-y-4">
        <legend className="mb-4 font-display text-xl text-petrol">
          1. Customer and contact details
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="import-full-name">
            <Input
              id="import-full-name"
              name="fullName"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
            />
          </Field>
          <Field
            label="Phone or WhatsApp number"
            htmlFor="import-phone"
            hint="Use a Bangladesh mobile number."
          >
            <Input id="import-phone" name="phone" type="tel" autoComplete="tel" required />
          </Field>
          <Field label="Email (optional)" htmlFor="import-email">
            <Input
              id="import-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
            />
          </Field>
          <Field label="Business or client profile" htmlFor="import-profile">
            <Select id="import-profile" name="profile" required defaultValue="">
              <Options items={profiles} />
            </Select>
          </Field>
          <Field label="Delivery city" htmlFor="import-city">
            <Input
              id="import-city"
              name="deliveryCity"
              autoComplete="address-level2"
              required
              minLength={2}
              maxLength={100}
            />
          </Field>
          <Field label="Delivery address" htmlFor="import-address">
            <Textarea
              id="import-address"
              name="deliveryAddress"
              autoComplete="street-address"
              required
              minLength={5}
              maxLength={500}
              rows={3}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-6">
        <legend className="mb-4 font-display text-xl text-petrol">
          2. Product information and source
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" htmlFor="import-product-name">
            <Input
              id="import-product-name"
              name="productName"
              required
              minLength={2}
              maxLength={200}
            />
          </Field>
          <Field label="Product category" htmlFor="import-category">
            <Select id="import-category" name="category" required defaultValue="">
              <Options items={categories} />
            </Select>
          </Field>
          <Field label="Target origin country" htmlFor="import-origin">
            <Select id="import-origin" name="origin" required defaultValue="">
              <Options items={origins} />
            </Select>
          </Field>
          <Field
            label="Product link (optional)"
            htmlFor="import-url"
            hint="Paste the supplier or product page link."
          >
            <Input
              id="import-url"
              name="productUrl"
              type="url"
              maxLength={1000}
              placeholder="https://"
            />
          </Field>
          <Field label="Order quantity" htmlFor="import-quantity">
            <Input
              id="import-quantity"
              name="orderQuantity"
              type="number"
              min="0.001"
              step="0.001"
              required
            />
          </Field>
          <Field label="Quantity unit" htmlFor="import-unit">
            <Select id="import-unit" name="quantityUnit" required defaultValue="">
              <Options items={units} />
            </Select>
          </Field>
          <Field label="Estimated weight in kilograms (optional)" htmlFor="import-weight">
            <Input
              id="import-weight"
              name="estimatedWeightKg"
              type="number"
              min="0.001"
              step="0.001"
            />
          </Field>
          <Field label="Preferred freight mode" htmlFor="import-freight">
            <Select id="import-freight" name="freightMode" required defaultValue="">
              <Options items={freightModes} />
            </Select>
          </Field>
          <Field label="Customs duty handling" htmlFor="import-customs">
            <Select id="import-customs" name="customsHandling" required defaultValue="">
              <Options items={customsOptions} />
            </Select>
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-6">
        <legend className="mb-4 font-display text-xl text-petrol">
          3. Product photo or reference
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Product photo or reference image (optional)"
            htmlFor="import-photo"
            hint="JPEG, PNG or WebP; maximum 5 MB."
          >
            <Input
              id="import-photo"
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
            />
          </Field>
          <Field label="Additional notes (optional)" htmlFor="import-notes">
            <Textarea id="import-notes" name="notes" rows={4} maxLength={3000} />
          </Field>
        </div>
      </fieldset>

      <Button type="submit" size="lg" disabled={busy}>
        {busy ? 'Submitting…' : 'Submit import request'}
      </Button>
    </form>
  );
}
