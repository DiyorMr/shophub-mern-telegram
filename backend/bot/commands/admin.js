import { adminPanelKeyboard, usersPaginationKeyboard } from "../keyboards/inlineKeyboards.js";
import User from "../../models/User.js";
import Product from "../../models/Product.js";
import Order from "../../models/Order.js";

export const adminCommand = async (ctx) => {
  await ctx.reply("🛠 Admin Panel", adminPanelKeyboard);
};

export const handleAdminBack = async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText("🛠 Admin Panel", adminPanelKeyboard);
};

export const handleAdminStats = async (ctx) => {
  await ctx.answerCbQuery();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [totalUsers, telegramUsers, totalProducts, totalOrders, todayUsers, todayOrders] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ telegramId: { $ne: null } }),
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startOfDay } }),
      Order.countDocuments({ createdAt: { $gte: startOfDay } }),
    ]);

  const text = [
    "📊 *Store Statistics*",
    `Total users: ${totalUsers}`,
    `Telegram users: ${telegramUsers}`,
    `Total products: ${totalProducts}`,
    `Total orders: ${totalOrders}`,
    `New users today: ${todayUsers}`,
    `Orders today: ${todayOrders}`,
  ].join("\n");

  await ctx.editMessageText(text, { parse_mode: "Markdown", ...usersPaginationKeyboard(1, 1) });
};

export const handleAdminProducts = async (ctx) => {
  await ctx.answerCbQuery();
  const products = await Product.find().sort({ createdAt: -1 }).limit(8);
  const lines = products.map((p) => `• ${p.name} — $${p.price} (stock: ${p.stock})`);
  await ctx.editMessageText(
    `📦 Recent products:\n\n${lines.join("\n") || "No products yet"}`,
    usersPaginationKeyboard(1, 1)
  );
};

export const handleAdminSettings = async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText(
    "⚙️ Settings\n\nBot username, admin list, and webhook URL are managed via environment variables (TELEGRAM_BOT_USERNAME, ADMIN_TELEGRAM_IDS, WEBHOOK_URL).",
    usersPaginationKeyboard(1, 1)
  );
};
