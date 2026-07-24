// Lazily-bound Telegraf bot instance. bot.js sets this via setBotInstance()
// so that other parts of the app (controllers) can send messages without
// creating circular imports.
let botInstance = null;

export const setBotInstance = (bot) => {
  botInstance = bot;
};

export const getBotInstance = () => botInstance;

// Send a message to a single Telegram chat/user. Fails silently (logs only)
// so that bot outages never break the core web API.
export const sendTelegramMessage = async (chatId, text, extra = {}) => {
  if (!botInstance) return;
  try {
    await botInstance.telegram.sendMessage(chatId, text, extra);
  } catch (error) {
    console.error(`Telegram sendMessage failed for ${chatId}: ${error.message}`);
  }
};

// Notify every configured admin (via ADMIN_TELEGRAM_IDS env, comma separated,
// merged with any admin users who have linked their telegramId).
export const notifyAdmins = async (text) => {
  const envAdminIds = (process.env.ADMIN_TELEGRAM_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const User = (await import("../models/User.js")).default;
  const adminUsers = await User.find({ role: "admin", telegramId: { $ne: null } });
  const dbAdminIds = adminUsers.map((u) => u.telegramId);

  const allIds = [...new Set([...envAdminIds, ...dbAdminIds])];

  await Promise.all(allIds.map((id) => sendTelegramMessage(id, text)));
};
