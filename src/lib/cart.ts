export type CartItem = {
  productId: number;
  quantity: number;
};

const KEY = "dra-vera-cart";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          Number.isInteger(item.productId) &&
          item.productId > 0 &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0 &&
          item.quantity <= 50,
      )
      .map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
      }));
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function addToCart(productId: number, quantity: number): void {
  const items = readCart();
  const existing = items.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity = Math.min(50, existing.quantity + quantity);
  } else {
    items.push({ productId, quantity: Math.min(50, quantity) });
  }
  writeCart(items);
}

export function updateCartItem(productId: number, quantity: number): void {
  const items = readCart();
  if (quantity <= 0) {
    writeCart(items.filter((item) => item.productId !== productId));
    return;
  }
  const existing = items.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity = Math.min(50, quantity);
  } else {
    items.push({ productId, quantity: Math.min(50, quantity) });
  }
  writeCart(items);
}

export function clearCart(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}
