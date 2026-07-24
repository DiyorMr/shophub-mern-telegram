import User from "../../models/User.js";
import { usersPaginationKeyboard } from "../keyboards/inlineKeyboards.js";

const PAGE_SIZE = 5;

const buildUsersPage = async (page) => {
  const total = await User.countDocuments();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const users = await User.find()
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  const lines = users.map(
    (u, i) =>
      `${(page - 1) * PAGE_SIZE + i + 1}. ${u.name} (${u.email})\n   role: ${u.role} | status: ${
        u.isActive ? "active" : "blocked"
      }`
  );

  const text = `👥 Users (page ${page}/${totalPages}, total ${total})\n\n${lines.join("\n\n") || "No users found"}`;

  return { text, totalPages };
};

export const usersCommand = async (ctx) => {
  const { text, totalPages } = await buildUsersPage(1);
  await ctx.reply(text, usersPaginationKeyboard(1, totalPages));
};

export const handleUsersPage = async (ctx) => {
  const page = parseInt(ctx.match[1], 10) || 1;
  const { text, totalPages } = await buildUsersPage(page);
  await ctx.answerCbQuery();
  await ctx.editMessageText(text, usersPaginationKeyboard(page, totalPages));
};
