import type { Item } from "@/features/items/types/item";

export type ShopItem = {
  id: string;
  campaign_id: string;
  shop_id: string;
  item_id: string;
  price: string | null;
  quantity: number | null;
  is_available: boolean;
  private_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ShopItemWithItem = ShopItem & {
  item: Item;
};
