import User from "../../models/User.js";
import { mainReplyKeyboard, adminReplyKeyboard } from "../keyboards/replyKeyboards.js";
import { notifyAdmins } from "../../services/telegramService.js";

const start = async (ctx) => {
  const telegramId = String(ctx.from.id);
  const username = ctx.from.username || ctx.from.first_name || "there";

  let user = await User.findOne({ telegramId });
  let isNew = false;

  if (!user) {
    // Not linked to a web account yet — create a lightweight Telegram-only
    // user record so bot features (profile, stats) still work.
    user = await User.create({
      name: `${ctx.from.first_name || ""} ${ctx.from.last_name || ""}`.trim() || username,
      email: `telegram_${telegramId}@no-email.local`,
      password: Math.random().toString(36).slice(2) + Date.now(), // unusable placeholder, never logged in via web with this
      telegramId,
    });
    isNew = true;
  }

  const keyboard = user.role === "admin" ? adminReplyKeyboard : mainReplyKeyboard;

  await ctx.reply(
    `👋 Welcome to ShopHub, ${username}!\n\nUse the menu below to browse products, check your profile, or get help.`,
    keyboard
  );

  if (isNew) {
    await notifyAdmins(
      `🆕 New Telegram user registered\nName: ${user.name}\nTelegram ID: ${telegramId}`
    );
  }
};

export default start;
