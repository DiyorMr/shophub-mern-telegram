import User from "../../models/User.js";

// Checks if the Telegram user is an admin: either their linked User doc has
// role "admin", or their Telegram ID is present in ADMIN_TELEGRAM_IDS.
export const isTelegramAdmin = async (ctx) => {
  const telegramId = String(ctx.from.id);

  const envAdminIds = (process.env.ADMIN_TELEGRAM_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (envAdminIds.includes(telegramId)) return true;

  const user = await User.findOne({ telegramId });
  return !!(user && user.role === "admin");
};

// Middleware-style guard for use inside command handlers / action handlers.
export const requireTelegramAdmin = async (ctx, next) => {
  const allowed = await isTelegramAdmin(ctx);
  if (!allowed) {
    if (ctx.callbackQuery) {
      await ctx.answerCbQuery("Access denied");
    } else {
      await ctx.reply("⛔ Access denied. This command is for admins only.");
    }
    return;
  }
  return next();
};
