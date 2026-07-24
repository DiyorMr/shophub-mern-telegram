import User from "../../models/User.js";
import Product from "../../models/Product.js";
import Order from "../../models/Order.js";

const statsCommand = async (ctx) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [totalUsers, telegramUsers, totalProducts, totalOrders, todayUsers, todayOrders] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ telegramId: { $ne: null } }),
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startOfDay } }),
      Order.countDocuments({ createdAt: { $gte: startOfDay } }),
    ]);

  await ctx.reply(
    [
      "📊 Store Statistics",
      `Total users: ${totalUsers}`,
      `Telegram users: ${telegramUsers}`,
      `Total products: ${totalProducts}`,
      `Total orders: ${totalOrders}`,
      `New users today: ${todayUsers}`,
      `Orders today: ${todayOrders}`,
    ].join("\n")
  );
};

export default statsCommand;
