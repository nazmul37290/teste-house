'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError, type Status } from './api-types';
import { toast } from '@/components/toast';

function fieldLabel(path: string) {
  return path
    .replace(/\.(\d+)(?=\.|$)/g, (_, index: string) => ` ${Number(index) + 1}`)
    .split(/[._]/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join(' ');
}

function errorMessage(error: ApiError) {
  const details = (error.details ?? []).filter((detail) => detail.message);
  if (!details.length) return error.message;
  const summary = details
    .map((detail) => `${detail.path ? `${fieldLabel(detail.path)}: ` : ''}${detail.message}`)
    .join(' · ');
  return summary || error.message;
}

function markInvalidFields(paths: string[]) {
  if (typeof document === 'undefined') return;
  const fields = paths.flatMap((path) => {
    if (!path) return [];
    const escaped = CSS.escape(path);
    const field = document.querySelector<HTMLElement>(
      `[data-error-path="${escaped}"], [name="${escaped}"]`,
    );
    if (!field) return [];
    field.setAttribute('aria-invalid', 'true');
    return [field];
  });
  const first = fields[0];
  if (!first) return;
  first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  first.focus({ preventScroll: true });
}

/**
 * Runs one admin mutation: busy flag, success or error message, then refreshes the server-rendered
 * page so lists show the change. Returns the action's result, or undefined when it failed.
 */
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [error, setError] = useState<ApiError | null>(null);

  async function run<T>(action: () => Promise<T>, success?: string): Promise<T | undefined> {
    if (typeof document !== 'undefined') {
      const form = document.activeElement?.closest('form') ?? document;
      form
        .querySelectorAll('[aria-invalid="true"]')
        .forEach((field) => field.removeAttribute('aria-invalid'));
    }
    setBusy(true);
    setStatus(null);
    setError(null);
    try {
      const result = await action();
      if (success) toast(success, 'success');
      setStatus(null);
      router.refresh();
      return result;
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong');
      setError(apiErr);
      setStatus(null);
      markInvalidFields(
        (apiErr.details ?? []).flatMap((detail) => (detail.path ? [detail.path] : [])),
      );
      toast(errorMessage(apiErr), 'error');
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    status,
    error,
    run,
    setStatus,
    fieldError: (path: string) => error?.fieldError(path),
  };
}
