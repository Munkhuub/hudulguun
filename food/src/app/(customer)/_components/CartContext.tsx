"use client";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { toast } from "sonner";
import { api } from "@/axios";
import { getPrice } from "@/lib/price";
import { stockLeft } from "@/lib/stock";
import { FoodsType } from "./Foods";

export interface CartItem {
  /** Unique line key: product id + variant. */
  key: string;
  /** Product id. */
  id: string;
  variant: string;
  foodName: string;
  price: number;
  quantity: number;
  image: string;
  ingredients: string;
  /** Pieces left when last checked, shared by all lines of the product; null = no limit. */
  stock: number | null;
  preOrder: boolean;
}

interface CartContextType {
  cartItems: CartItem[];
  hydrated: boolean;
  addToCart: (food: FoodsType, quantity: number, variant?: string) => void;
  removeItem: (key: string) => void;
  removeProducts: (productIds: string[]) => void;
  updateQuantity: (key: string, newQuantity: number) => void;
  /** How many more of this product can be added to the cart. */
  roomFor: (product: FoodsType) => number;
  /** The same for a line that is in the cart already. */
  roomForLine: (item: CartItem) => number;
  calculateTotal: () => string;
  clearCart: () => void;
  /** Re-reads prices and stock, drops what can't be bought any more. Resolves to true if anything changed. */
  syncCart: () => Promise<boolean>;
}

// Must match MAX_QTY_PER_ITEM in food-api createOrderController.
export const MAX_QTY = 99;
const STORAGE_KEY = "foodCart";

const lineKey = (id: string, variant: string) => (variant ? `${id}::${variant}` : id);

// Accepts current and older stored shapes; drops anything malformed.
const sanitize = (raw: unknown): CartItem[] => {
  if (!Array.isArray(raw)) return [];
  const out: CartItem[] = [];
  for (const i of raw) {
    if (!i || typeof i !== "object") continue;
    const id = String((i as CartItem).id ?? "");
    const variant = String((i as CartItem).variant ?? "");
    const quantity = Number((i as CartItem).quantity);
    const price = Number((i as CartItem).price);
    if (!/^[a-f0-9]{24}$/i.test(id) || !Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(price)) continue;
    out.push({
      key: lineKey(id, variant),
      id,
      variant,
      quantity: Math.min(quantity, MAX_QTY),
      price,
      foodName: String((i as CartItem).foodName ?? ""),
      image: String((i as CartItem).image ?? ""),
      ingredients: String((i as CartItem).ingredients ?? ""),
      stock: typeof (i as CartItem).stock === "number" ? (i as CartItem).stock : null,
      preOrder: (i as CartItem).preOrder === true,
    });
  }
  return out;
};

/** Cart with today's prices and stock: deleted and sold-out products go, quantities shrink to what is left. */
const refresh = (items: CartItem[], products: Map<string, FoodsType>): CartItem[] => {
  const used = new Map<string, number>();
  return items.flatMap((i) => {
    const product = products.get(i.id);
    if (!product) return [];
    const stock = stockLeft(product);
    const before = used.get(i.id) ?? 0;
    const quantity = stock === null ? i.quantity : Math.min(i.quantity, stock - before);
    if (quantity < 1) return [];
    used.set(i.id, before + quantity);
    return [{ ...i, quantity, stock, price: getPrice(product).current, preOrder: product.isPreOrder === true }];
  });
};

const inCart = (items: CartItem[], id: string) => items.reduce((n, i) => (i.id === id ? n + i.quantity : n), 0);

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  // Don't write to storage until we've read it, or the empty initial state wipes the cart.
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      setCartItems(sanitize(saved ? JSON.parse(saved) : []));
    } catch {
      // Corrupted or blocked storage: start with an empty cart.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Storage full or blocked (private mode): cart still works for this visit.
    }
  }, [cartItems, hydrated]);

  const cartRef = useRef(cartItems);
  cartRef.current = cartItems;

  const syncCart = useCallback(async () => {
    if (cartRef.current.length === 0) return false;
    const { data } = await api.get("/food");
    if (!Array.isArray(data?.food)) return false;
    const products = new Map((data.food as FoodsType[]).map((f) => [f._id, f]));
    const current = cartRef.current;
    const next = refresh(current, products);
    setCartItems((prev) => refresh(prev, products));
    return (
      next.length !== current.length ||
      next.some((n, k) => n.price !== current[k].price || n.quantity !== current[k].quantity || n.preOrder !== current[k].preOrder)
    );
  }, []);

  // A saved cart can be days old: refresh its prices once after loading it.
  useEffect(() => {
    if (!hydrated) return;
    syncCart()
      .then((changed) => {
        if (changed) toast("Үнэ эсвэл үлдэгдэл өөрчлөгдсөн тул таны сагс шинэчлэгдлээ");
      })
      .catch(() => {
        // Offline: keep the saved prices. The API re-checks the total when ordering.
      });
  }, [hydrated, syncCart]);

  const addToCart = (food: FoodsType, quantity: number, variant = "") => {
    const key = lineKey(food._id, variant);
    const fresh = { price: getPrice(food).current, stock: stockLeft(food), preOrder: food.isPreOrder === true };
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, ...fresh, quantity: Math.min(i.quantity + quantity, MAX_QTY) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          id: food._id,
          variant,
          foodName: food.foodName,
          ...fresh,
          quantity: Math.min(quantity, MAX_QTY),
          image: food.image,
          ingredients: food.ingredients,
        },
      ];
    });
    toast.success(`${food.foodName}${variant ? ` · ${variant}` : ""} (${quantity} ш) сагсанд нэмэгдлээ`);
  };

  const room = (id: string, stock: number | null) =>
    Math.max(0, Math.min(MAX_QTY, stock ?? MAX_QTY) - inCart(cartItems, id));
  const roomFor = (product: FoodsType) => room(product._id, stockLeft(product));
  const roomForLine = (item: CartItem) => room(item.id, item.stock);

  const removeItem = (key: string) => {
    const removed = cartItems.find((i) => i.key === key);
    setCartItems((prev) => prev.filter((i) => i.key !== key));
    if (removed) toast(`${removed.foodName} сагснаас хасагдлаа`);
  };

  const removeProducts = useCallback((productIds: string[]) => {
    const ids = new Set(productIds);
    setCartItems((prev) => prev.filter((i) => !ids.has(i.id)));
  }, []);

  const updateQuantity = (key: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(key);
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(newQuantity, MAX_QTY) } : i))
    );
  };

  const calculateTotal = () =>
    String(cartItems.reduce((total, i) => total + i.price * i.quantity, 0));

  const clearCart = useCallback(() => setCartItems([]), []);

  return (
    <CartContext.Provider
      value={{ cartItems, hydrated, addToCart, removeItem, removeProducts, updateQuantity, roomFor, roomForLine, calculateTotal, clearCart, syncCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
