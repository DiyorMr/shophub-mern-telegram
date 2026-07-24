import User from "../../models/User.js";

const info = async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = await User.findOne({ telegramId });

  const lines = [
    "👤 Your Telegram profile",
    `Telegram ID: ${telegramId}`,
    `Username: @${ctx.from.username || "—"}`,
    `Name: ${ctx.from.first_name || ""} ${ctx.from.last_name || ""}`.trim(),
  ];

  if (user) {
    lines.push("", "🔗 Linked account:");
    lines.push(`Name: ${user.name}`);
    lines.push(`Email: ${user.email.includes("@no-email.local") ? "— (not linked to web account)" : user.email}`);
    lines.push(`Role: ${user.role}`);
    lines.push(`Status: ${user.isActive ? "Active" : "Blocked"}`);
  }

  await ctx.reply(lines.join("\n"));
};

export default info;
