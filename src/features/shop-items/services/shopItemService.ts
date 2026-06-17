import { supabase } from "@/lib/supabase";
import type { CreateShopItemFormData } from "@/features/shop-items/schemas/shopItemSchemas";
import type {
  ShopItem,
  ShopItemWithItem,
} from "@/features/shop-items/types/shopItem";

type CreateShopItemInput = CreateShopItemFormData & {
  campaignId: string;
  shopId: string;
};

type UpdateShopItemInput = CreateShopItemFormData & {
  shopItemId: string;
};

function normalizeQuantity(quantity: CreateShopItemFormData["quantity"]) {
  if (quantity === "" || quantity === null || quantity === undefined) {
    return null;
  }

  return quantity;
}

export async function getShopItems(shopId: string) {
  const { data, error } = await supabase
    .from("shop_items")
    .select(
      `
      *,
      item:items (*)
    `,
    )
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as ShopItemWithItem[];
}

export async function createShopItem({
  campaignId,
  shopId,
  item_id,
  price,
  quantity,
  is_available,
  private_notes,
}: CreateShopItemInput) {
  const { data, error } = await supabase
    .from("shop_items")
    .insert({
      campaign_id: campaignId,
      shop_id: shopId,
      item_id,
      price: price || null,
      quantity: normalizeQuantity(quantity),
      is_available,
      private_notes: private_notes || null,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as ShopItem;
}

export async function updateShopItem({
  shopItemId,
  item_id,
  price,
  quantity,
  is_available,
  private_notes,
}: UpdateShopItemInput) {
  const { data, error } = await supabase
    .from("shop_items")
    .update({
      item_id,
      price: price || null,
      quantity: normalizeQuantity(quantity),
      is_available,
      private_notes: private_notes || null,
    })
    .eq("id", shopItemId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as ShopItem;
}

export async function deleteShopItem(shopItemId: string) {
  const { error } = await supabase
    .from("shop_items")
    .delete()
    .eq("id", shopItemId);

  if (error) {
    throw new Error(error.message);
  }
}
