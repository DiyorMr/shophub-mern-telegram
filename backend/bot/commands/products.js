import Product from "../../models/Product.js";
import { productListKeyboard, productDetailKeyboard } from "../keyboards/inlineKeyboards.js";

export const productsCommand = async (ctx) => {
  const products = await Product.find().sort({ createdAt: -1 }).limit(8);

  if (products.length === 0) {
    return ctx.reply("No products available right now.");
  }

  await ctx.reply("📦 Available products:", productListKeyboard(products));
};

export const handleProductView = async (ctx) => {
  const productId = ctx.match[1];
  const product = await Product.findById(productId).populate("category", "name");

  if (!product) {
    await ctx.answerCbQuery("Product not found");
    return;
  }

  await ctx.answerCbQuery();
  await ctx.editMessageText(
    [
      `📦 *${product.name}*`,
      product.description,
      `Price: $${product.price.toFixed(2)}`,
      `Stock: ${product.stock}`,
      `Category: ${product.category?.name || "—"}`,
    ].join("\n"),
    { parse_mode: "Markdown", ...productDetailKeyboard(product._id) }
  );
};

export const handleProductListBack = async (ctx) => {
  const products = await Product.find().sort({ createdAt: -1 }).limit(8);
  await ctx.answerCbQuery();
  await ctx.editMessageText("📦 Available products:", productListKeyboard(products));
};
