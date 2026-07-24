import User from "../models/User.js";
import { sendTelegramMessage } from "./telegramService.js";

// Sends a message to every user who has linked a Telegram account and is
// active. Returns a summary of successes/failures. Includes a small delay
// between sends to stay well under Telegram's ~30 msg/sec rate limit.
export const broadcastToAllUsers = async (message) => {
  const users = await User.find({
    telegramId: { $ne: null },
    isActive: true,
  }).select("telegramId");

  let sent = 0;
  let failed = 0;

  for (const user of users) {
    try {
      await sendTelegramMessage(user.telegramId, message);
      sent += 1;
    } catch (error) {
      failed += 1;
    }
    // Basic rate-limit protection: ~20 messages/sec max
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  return { total: users.length, sent, failed };
};
