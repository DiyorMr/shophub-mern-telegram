import { Markup } from "telegraf";

export const productListKeyboard = (products) =>
  Markup.inlineKeyboard(
    products.map((p) => [
      Markup.button.callback(`${p.name} — $${p.price}`, `product_view_${p._id}`),
    ])
  );

export const productDetailKeyboard = (productId) =>
  Markup.inlineKeyboard([
    [Markup.button.callback("⬅️ Back to list", "product_list")],
    [Markup.button.callback("🗑 Delete (admin)", `product_delete_${productId}`)],
  ]);

export const adminPanelKeyboard = Markup.inlineKeyboard([
  [Markup.button.callback("📊 Statistics", "admin_stats")],
  [Markup.button.callback("👥 Users", "admin_users_1")],
  [Markup.button.callback("📦 Products", "admin_products")],
  [Markup.button.callback("➕ Add Product", "admin_add_product")],
  [Markup.button.callback("📢 Broadcast", "admin_broadcast")],
  [Markup.button.callback("⚙️ Settings", "admin_settings")],
]);

export const usersPaginationKeyboard = (page, totalPages) => {
  const row = [];
  if (page > 1) row.push(Markup.button.callback("⬅️ Prev", `admin_users_${page - 1}`));
  if (page < totalPages) row.push(Markup.button.callback("Next ➡️", `admin_users_${page + 1}`));
  return Markup.inlineKeyboard([row, [Markup.button.callback("⬅️ Back to panel", "admin_back")]]);
};

export const confirmCancelKeyboard = (confirmAction, cancelAction = "broadcast_cancel") =>
  Markup.inlineKeyboard([
    [Markup.button.callback("✅ Confirm", confirmAction)],
    [Markup.button.callback("❌ Cancel", cancelAction)],
  ]);
