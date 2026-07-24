import { Markup } from "telegraf";

export const mainReplyKeyboard = Markup.keyboard([
  ["📦 Products", "👤 Profile"],
  ["❓ Help"],
]).resize();

export const adminReplyKeyboard = Markup.keyboard([
  ["📦 Products", "👤 Profile"],
  ["❓ Help", "🛠 Admin Panel"],
]).resize();
