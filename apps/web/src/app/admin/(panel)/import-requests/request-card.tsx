'use client';

import { IMPORT_REQUEST_STATUSES, type ImportRequestStatus } from '@shop/shared';
import { useState } from 'react';
import { Alert, Badge, Select } from '@/components/ui';
import { api } from '@/lib/api-client';
import type { ImportRequestAdminItem } from '@/lib/admin-types';
import { formatDhaka } from '@/lib/format';
import { useAction } from '@/lib/use-action';

const tone = {
  PENDING: 'amber',
  CONTACTED: 'brand',
  CONNECTED: 'brand',
  QUOTED: 'brand',
  IN_PROGRESS: 'amber',
  COMPLETED: 'green',
  DECLINED: 'red',
} as const;
const label = (value: string) => value.toLowerCase().replaceAll('_', ' ');

export function ImportRequestCard({ request }: { request: ImportRequestAdminItem }) {
  const { busy, status, run } = useAction();
  const [selectedStatus, setSelectedStatus] = useState<ImportRequestStatus>(request.status);
  const phoneDigits = request.phone.startsWith('0')
    ? `880${request.phone.slice(1)}`
    : request.phone;

  async function changeStatus(next: ImportRequestStatus) {
    setSelectedStatus(next);
    const updated = await run(
      () =>
        api<{ status: ImportRequestStatus }>(`/admin/import-requests/${request.id}`, {
          method: 'PATCH',
          body: { status: next },
        }),
      'Request status updated.',
    );
    if (!updated) setSelectedStatus(request.status);
  }

  return (
    <li className="space-y-4 rounded-card border border-line p-4 text-sm">
      {status ? <Alert tone={status.tone}>{status.text}</Alert> : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-ink">{request.productName}</h2>
          <Badge tone={tone[request.status]}>{label(request.status)}</Badge>
          <span className="text-xs text-neutral-500">{formatDhaka(request.createdAt)}</span>
        </div>
        <Select
          aria-label={`Status for ${request.productName}`}
          value={selectedStatus}
          disabled={busy}
          onChange={(event) => void changeStatus(event.target.value as ImportRequestStatus)}
          className="max-w-[13rem]"
        >
          {IMPORT_REQUEST_STATUSES.map((option) => (
            <option key={option} value={option}>
              {label(option)}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-1">
          <h3 className="font-semibold">Customer</h3>
          <p>
            {request.fullName} · {label(request.profile)}
          </p>
          <p>
            <a className="underline" href={`tel:${request.phone}`}>
              {request.phone}
            </a>
            {' · '}
            <a
              className="underline"
              href={`https://wa.me/${phoneDigits}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </p>
          {request.email ? (
            <a className="underline" href={`mailto:${request.email}`}>
              {request.email}
            </a>
          ) : null}
          <p>
            {request.deliveryCity}: {request.deliveryAddress}
          </p>
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold">Product and shipping</h3>
          <p>
            {label(request.category)} · Origin: {label(request.origin)}
          </p>
          <p>
            Quantity: {request.orderQuantity} {label(request.quantityUnit)}
          </p>
          <p>
            Estimated weight:{' '}
            {request.estimatedWeightKg ? `${request.estimatedWeightKg} kg` : 'Not provided'}
          </p>
          <p>Freight: {label(request.freightMode)}</p>
          <p>Customs: {label(request.customsHandling)}</p>
          {request.productUrl ? (
            <a
              className="break-all underline"
              href={request.productUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Product reference link
            </a>
          ) : null}
        </div>
      </div>
      {request.photo ? (
        <a
          href={request.photo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block"
        >
          <img
            src={request.photo.url}
            alt={request.photo.altText}
            className="max-h-56 max-w-full rounded-control border border-line object-contain"
          />
        </a>
      ) : null}
      {request.notes ? (
        <p className="whitespace-pre-line border-t border-line pt-3">
          <strong>Additional notes:</strong> {request.notes}
        </p>
      ) : null}
    </li>
  );
}
