import type { Metadata } from 'next';
import { Card, PageHeader } from '@/components/ui';
import { ImportRequestForm } from './request-form';

export const metadata: Metadata = {
  title: 'Custom import request',
  description:
    'Tell us what you want to import and our team will contact you about sourcing and freight.',
};

export default function ImportRequestPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        title="Request a custom import"
        description="Share the product and shipping details. Our team will contact you to discuss sourcing, freight and customs."
      />
      <Card>
        <ImportRequestForm />
      </Card>
    </div>
  );
}
