import { IMPORT_REQUEST_STATUSES } from '@shop/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { NoAccess } from '@/components/admin/no-access';
import { Button, Card, Input, PageHeader, Select } from '@/components/ui';
import { adminForPage } from '@/lib/admin-page';
import { apiServerList } from '@/lib/api-server';
import type { ImportRequestAdminItem } from '@/lib/admin-types';
import { ImportRequestCard } from './request-card';

export const metadata: Metadata = { title: 'Import requests' };

type Search = { status?: string; q?: string; page?: string };

export default async function ImportRequestsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  if (!(await adminForPage('import_requests.manage'))) return <NoAccess />;
  const sp = await searchParams;
  const current = Math.max(1, Number(sp.page) || 1);
  const status =
    sp.status === 'ALL'
      ? 'ALL'
      : IMPORT_REQUEST_STATUSES.find((option) => option === sp.status) ?? 'PENDING';
  const q = (sp.q ?? '').trim();
  const { items, meta } = await apiServerList<ImportRequestAdminItem>(
    `/admin/import-requests?${new URLSearchParams({
      page: String(current),
      pageSize: '20',
      status,
      ...(q ? { q } : {}),
    })}`,
  );
  const pageLink = (page: number) =>
    `/admin/import-requests?${new URLSearchParams({
      page: String(page),
      status,
      ...(q ? { q } : {}),
    })}`;

  return (
    <>
      <PageHeader
        title="Custom import requests"
        description="Review customer sourcing requests, contact details and freight preferences."
      />
      <Card>
        <form action="/admin/import-requests" className="mb-5 flex flex-wrap gap-2">
          <Select name="status" defaultValue={status} aria-label="Status" className="max-w-[14rem]">
            {IMPORT_REQUEST_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item.toLowerCase().replaceAll('_', ' ')}
              </option>
            ))}
            <option value="ALL">all statuses</option>
          </Select>
          <Input
            name="q"
            defaultValue={q}
            placeholder="Name, phone, product or city"
            aria-label="Search requests"
            className="max-w-sm"
          />
          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
        {items.length ? (
          <ul className="space-y-4">
            {items.map((request) => (
              <ImportRequestCard key={request.id} request={request} />
            ))}
          </ul>
        ) : (
          <p className="py-8 text-center text-sm text-neutral-500">No import requests found.</p>
        )}
        <div className="mt-5 flex items-center justify-between text-sm">
          {current > 1 ? (
            <Link href={pageLink(current - 1)} className="underline">
              ← Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="text-neutral-500">{meta.total} requests</span>
          {meta.page * meta.pageSize < meta.total ? (
            <Link href={pageLink(current + 1)} className="underline">
              Older →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </Card>
    </>
  );
}
