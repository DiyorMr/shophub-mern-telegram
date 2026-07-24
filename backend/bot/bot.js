import { Telegraf, Scenes, session } from "telegraf";

import start from "./commands/start.js";
import help from "./commands/help.js";
import info from "./commands/info.js";
import { productsCommand, handleProductView, handleProductListBack } from "./commands/products.js";
import { adminCommand, handleAdminBack, handleAdminStats, handleAdminProducts, handleAdminSettings } from "./commands/admin.js";
import statsCommand from "./commands/stats.js";
import { usersCommand, handleUsersPage } from "./commands/users.js";
import { requireTelegramAdmin } from "./handlers/adminGuard.js";
import broadcastScene from "./scenes/broadcastScene.js";
import productScene from "./scenes/productScene.js";
import { setBotInstance } from "../services/telegramService.js";

let bot = null;

export const createBot = () => {
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.warn("TELEGRAM_BOT_TOKEN not set — Telegram bot disabled.");
    return null;
  }

  bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

  const stage = new Scenes.Stage([broadcastScene, productScene]);
  bot.use(session());
  bot.use(stage.middleware());

  // Public commands
  bot.start(start);
  bot.help(help);
  bot.command("info", info);
  bot.command("products", productsCommand);
  bot.command("items", productsCommand);

  // Reply-keyboard text shortcuts
  bot.hears("📦 Products", productsCommand);
  bot.hears("❓ Help", help);
  bot.hears("👤 Profile", info);
  bot.hears("🛠 Admin Panel", (ctx) => requireTelegramAdmin(ctx, () => adminCommand(ctx)));

  // Admin-only commands
  bot.command("admin", (ctx) => requireTelegramAdmin(ctx, () => adminCommand(ctx)));
  bot.command("stats", (ctx) => requireTelegramAdmin(ctx, () => statsCommand(ctx)));
  bot.command("users", (ctx) => requireTelegramAdmin(ctx, () => usersCommand(ctx)));
  bot.command("broadcast", (ctx) => requireTelegramAdmin(ctx, () => ctx.scene.enter("broadcast-wizard")));
  bot.command("newproduct", (ctx) => requireTelegramAdmin(ctx, () => ctx.scene.enter("product-wizard")));

  // Inline keyboard callback actions
  bot.action(/product_view_(.+)/, handleProductView);
  bot.action("product_list", handleProductListBack);
  bot.action("admin_back", (ctx) => requireTelegramAdmin(ctx, () => handleAdminBack(ctx)));
  bot.action("admin_stats", (ctx) => requireTelegramAdmin(ctx, () => handleAdminStats(ctx)));
  bot.action("admin_products", (ctx) => requireTelegramAdmin(ctx, () => handleAdminProducts(ctx)));
  bot.action("admin_settings", (ctx) => requireTelegramAdmin(ctx, () => handleAdminSettings(ctx)));
  bot.action(/admin_users_(\d+)/, (ctx) => requireTelegramAdmin(ctx, () => handleUsersPage(ctx)));
  bot.action("admin_broadcast", (ctx) => requireTelegramAdmin(ctx, () => ctx.scene.enter("broadcast-wizard")));
  bot.action("admin_add_product", (ctx) => requireTelegramAdmin(ctx, async () => {
    await ctx.answerCbQuery();
    return ctx.scene.enter("product-wizard");
  }));

  bot.catch((err, ctx) => {
    console.error(`Telegram bot error for ${ctx.updateType}:`, err.message);
  });

  setBotInstance(bot);

  return bot;
};

export const launchBot = async () => {
  if (!bot) return;

  try {
    if (process.env.NODE_ENV === "production" && process.env.WEBHOOK_URL) {
      const path = `/api/telegram/webhook`;
      await bot.telegram.setWebhook(`${process.env.WEBHOOK_URL}${path}`, {
        secret_token: process.env.WEBHOOK_SECRET || undefined,
      });
      console.log(`Telegram bot webhook set: ${process.env.WEBHOOK_URL}${path}`);
    } else {
      // bot.launch() resolves once polling stops; don't await it here or it
      // would block the rest of server startup for the process lifetime.
      bot.launch().catch((err) => {
        console.error(`Telegram bot failed to launch: ${err.message}`);
      });
      console.log("Telegram bot launching with long polling (development mode)");
    }

    process.once("SIGINT", () => bot.stop("SIGINT"));
    process.once("SIGTERM", () => bot.stop("SIGTERM"));
  } catch (error) {
    // A bad token, network issue, or webhook failure must never take down
    // the core web API — log and continue serving HTTP requests.
    console.error(`Telegram bot failed to start: ${error.message}`);
  }
};

export const getBot = () => bot;
