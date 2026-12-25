'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import { toast } from '@/components/toast';
import { cartApi, cartErrorText, openCartDrawer } from '@/lib/cart-client';
import { cartLineItem, trackEcommerce } from '@/lib/analytics';

export function ComboOfferBuyBox({
  comboOfferId,
  maxQuantity = 50,
}: {
  comboOfferId: string;
  maxQuantity?: number;
}) {
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  async function add() {
    setBusy(true);
    try {
      const cart = await cartApi.addComboOffer(comboOfferId, quantity);
      const line = cart.items.find((item) => item.comboOfferId === comboOfferId);
      if (line) trackEcommerce('add_to_cart', { items: [cartLineItem(line, quantity)] });
      toast('Combo offer added to your cart.');
      openCartDrawer();
    } catch (error) {
      toast(cartErrorText(error), 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="sr-only" htmlFor="combo-quantity">
        Quantity
      </label>
      <input
        id="combo-quantity"
        type="number"
        min={1}
        max={maxQuantity}
        value={quantity}
        onChange={(event) =>
          setQuantity(Math.max(1, Math.min(maxQuantity, Number(event.target.value) || 1)))
        }
        className="h-11 w-20 rounded-control border border-line px-3"
      />
      <Button type="button" disabled={busy || maxQuantity < 1} onClick={() => void add()}>
        {maxQuantity < 1 ? 'Out of stock' : busy ? 'Adding…' : 'Add combo to cart'}
      </Button>
    </div>
  );
}
