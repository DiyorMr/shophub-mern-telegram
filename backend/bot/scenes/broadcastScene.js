import { Scenes } from "telegraf";
import { confirmCancelKeyboard } from "../keyboards/inlineKeyboards.js";
import { broadcastToAllUsers } from "../../services/broadcastService.js";

// Simple 2-step wizard:
// Step 1: admin sends the message they want to broadcast
// Step 2: admin confirms or cancels; on confirm, message is sent to all users
const broadcastScene = new Scenes.WizardScene(
  "broadcast-wizard",
  async (ctx) => {
    await ctx.reply("📢 Send the message you'd like to broadcast to all users (or /cancel to abort).");
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.message || !ctx.message.text) {
      await ctx.reply("Please send a text message.");
      return; // stay on this step
    }
    if (ctx.message.text === "/cancel") {
      await ctx.reply("Broadcast cancelled.");
      return ctx.scene.leave();
    }

    ctx.wizard.state.broadcastMessage = ctx.message.text;

    await ctx.reply(
      `Preview:\n\n"${ctx.message.text}"\n\nSend this to all users?`,
      confirmCancelKeyboard("broadcast_confirm")
    );
    return ctx.wizard.next();
  },
  async (ctx) => {
    // Waits for the confirm/cancel action registered in bot.js;
    // this step is left as-is because actions are handled globally.
    return;
  }
);

broadcastScene.action("broadcast_confirm", async (ctx) => {
  await ctx.answerCbQuery();
  const message = ctx.wizard.state.broadcastMessage;
  await ctx.editMessageText("⏳ Sending broadcast...");

  const result = await broadcastToAllUsers(message);

  await ctx.reply(
    `✅ Broadcast complete.\nSent: ${result.sent}/${result.total}\nFailed: ${result.failed}`
  );
  return ctx.scene.leave();
});

broadcastScene.action("broadcast_cancel", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText("Broadcast cancelled.");
  return ctx.scene.leave();
});

export default broadcastScene;
