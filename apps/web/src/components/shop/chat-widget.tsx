'use client';

import { useState } from 'react';
import { ChatIcon, CloseIcon, WhatsAppIcon, FacebookIcon } from './icons';

/** Fixed storefront chat launcher. Destinations are configured in Admin → Settings. */
export function ChatWidget({
  whatsappUrl,
  messengerUrl,
}: {
  whatsappUrl?: string;
  messengerUrl?: string;
}) {
  const [open, setOpen] = useState(false);
  if (!whatsappUrl && !messengerUrl) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open ? (
        <div
          id="shop-chat-options"
          className="w-60 rounded-2xl border border-line bg-white p-3 shadow-xl"
          aria-label="Choose a chat app"
        >
          <p className="px-2 pb-2 text-sm font-semibold text-ink">Chat with us</p>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-neutral-100"
            >
              <WhatsAppIcon className="size-5 text-emerald-600" /> Chat on WhatsApp
            </a>
          ) : null}
          {messengerUrl ? (
            <a
              href={messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-neutral-100"
            >
              <FacebookIcon className="size-5 text-blue-600" /> Chat on Messenger
            </a>
          ) : null}
        </div>
      ) : null}
      <button
        type="button"
        aria-label={open ? 'Close chat options' : 'Open chat options'}
        aria-expanded={open}
        aria-controls="shop-chat-options"
        onClick={() => setOpen((value) => !value)}
        className="grid size-14 place-items-center rounded-full bg-petrol text-white shadow-lg transition hover:scale-105 hover:bg-petrol/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-petrol"
      >
        {open ? <CloseIcon className="size-6" /> : <ChatIcon className="size-6" />}
      </button>
    </div>
  );
}
