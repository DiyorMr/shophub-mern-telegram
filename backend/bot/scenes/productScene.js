import { Scenes, Markup } from "telegraf";
import Product from "../../models/Product.js";
import Category from "../../models/Category.js";
import User from "../../models/User.js";
import { confirmCancelKeyboard } from "../keyboards/inlineKeyboards.js";

// Admin-only wizard: Name -> Description -> Price -> Stock -> Category -> Confirm -> Save
// State is kept in ctx.wizard.state.draft as it's built up across steps.
const productScene = new Scenes.WizardScene(
  "product-wizard",

  // Step 1: ask for name
  async (ctx) => {
    ctx.wizard.state.draft = {};

    // If this Telegram admin has a linked web account, attribute the
    // product to them; env-only admins (ADMIN_TELEGRAM_IDS) simply leave
    // createdBy null since Product.createdBy is optional.
    const linkedUser = await User.findOne({ telegramId: String(ctx.from.id) });
    ctx.wizard.state.createdByUserId = linkedUser?._id || null;

    await ctx.reply("➕ Let's add a new product.\n\nWhat's the product name? (or /cancel to abort)");
    return ctx.wizard.next();
  },

  // Step 2: capture name, ask for description
  async (ctx) => {
    if (ctx.message?.text === "/cancel") {
      await ctx.reply("Product creation cancelled.");
      return ctx.scene.leave();
    }
    if (!ctx.message?.text) {
      await ctx.reply("Please send the product name as text.");
      return;
    }
    ctx.wizard.state.draft.name = ctx.message.text.trim();
    await ctx.reply("Great. Now send a short description.");
    return ctx.wizard.next();
  },

  // Step 3: capture description, ask for price
  async (ctx) => {
    if (ctx.message?.text === "/cancel") {
      await ctx.reply("Product creation cancelled.");
      return ctx.scene.leave();
    }
    if (!ctx.message?.text) {
      await ctx.reply("Please send the description as text.");
      return;
    }
    ctx.wizard.state.draft.description = ctx.message.text.trim();
    await ctx.reply("What's the price? (numbers only, e.g. 19.99)");
    return ctx.wizard.next();
  },

  // Step 4: capture price, ask for stock
  async (ctx) => {
    if (ctx.message?.text === "/cancel") {
      await ctx.reply("Product creation cancelled.");
      return ctx.scene.leave();
    }
    const price = Number(ctx.message?.text);
    if (Number.isNaN(price) || price < 0) {
      await ctx.reply("That doesn't look like a valid price. Please send a number, e.g. 19.99");
      return;
    }
    ctx.wizard.state.draft.price = price;
    await ctx.reply("How many units in stock?");
    return ctx.wizard.next();
  },

  // Step 5: capture stock, show category picker
  async (ctx) => {
    if (ctx.message?.text === "/cancel") {
      await ctx.reply("Product creation cancelled.");
      return ctx.scene.leave();
    }
    const stock = Number(ctx.message?.text);
    if (Number.isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
      await ctx.reply("That doesn't look like a valid stock count. Please send a whole number, e.g. 25");
      return;
    }
    ctx.wizard.state.draft.stock = stock;

    const categories = await Category.find().sort({ name: 1 }).limit(10);
    if (categories.length === 0) {
      await ctx.reply(
        "No categories exist yet — create one on the web dashboard first, then run /newproduct again."
      );
      return ctx.scene.leave();
    }

    const keyboard = Markup.inlineKeyboard(
      categories.map((c) => [Markup.button.callback(c.name, `pw_cat_${c._id}`)])
    );
    await ctx.reply("Choose a category:", keyboard);
    return ctx.wizard.next();
  },

  // Step 6: waits for category callback (handled below), then shows confirmation
  async (ctx) => {
    return; // handled by the scene-level action() handlers below
  }
);

productScene.action(/pw_cat_(.+)/, async (ctx) => {
  const categoryId = ctx.match[1];
  const category = await Category.findById(categoryId);

  if (!category) {
    await ctx.answerCbQuery("Category not found");
    return;
  }

  ctx.wizard.state.draft.category = categoryId;
  await ctx.answerCbQuery();

  const { name, description, price, stock } = ctx.wizard.state.draft;
  await ctx.editMessageText(
    [
      "📦 Please confirm the new product:",
      "",
      `Name: ${name}`,
      `Description: ${description}`,
      `Price: $${price.toFixed(2)}`,
      `Stock: ${stock}`,
      `Category: ${category.name}`,
    ].join("\n"),
    confirmCancelKeyboard("pw_confirm", "pw_cancel")
  );

  return ctx.wizard.next();
});

productScene.action("pw_confirm", async (ctx) => {
  await ctx.answerCbQuery();

  const { name, description, price, stock, category } = ctx.wizard.state.draft;

  const product = await Product.create({
    name,
    description,
    price,
    stock,
    category,
    createdBy: ctx.wizard.state.createdByUserId || undefined,
  });

  await ctx.editMessageText(`✅ Product "${product.name}" created successfully.`);
  return ctx.scene.leave();
});

productScene.action("pw_cancel", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText("Product creation cancelled.");
  return ctx.scene.leave();
});

export default productScene;
