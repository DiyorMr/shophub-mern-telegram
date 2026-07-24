import { create } from "zustand";

// Cart is intentionally kept in-memory only (not persisted) — it's a
// session-scoped shopping cart, not saved account state.
const useCartStore = create((set, get) => ({
  items: [], // [{ productId, name, price, stock, quantity }]

  addItem: (product) => {
    const existing = get().items.find((i) => i.productId === product._id);
    if (existing) {
      set({
        items: get().items.map((i) =>
          i.productId === product._id
            ? { ...i, quantity: Math.min(i.quantity + 1, product.stock) }
            : i
        ),
      });
    } else {
      set({
        items: [
          ...get().items,
          {
            productId: product._id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            quantity: 1,
          },
        ],
      });
    }
  },

  updateQuantity: (productId, quantity) => {
    set({
      items: get()
        .items.map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) }
            : i
        ),
    });
  },

  removeItem: (productId) => {
    set({ items: get().items.filter((i) => i.productId !== productId) });
  },

  clearCart: () => set({ items: [] }),

  getTotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  getCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));

export default useCartStore;
