const help = async (ctx) => {
  await ctx.reply(
    [
      "Available commands:",
      "/start — Register / show main menu",
      "/help — Show this help message",
      "/info — Show your Telegram & account info",
      "/products — Browse products",
      "",
      "Admin only:",
      "/admin — Open admin panel",
      "/stats — Store statistics",
      "/users — List users",
      "/newproduct — Add a new product (guided)",
      "/broadcast — Send a message to all users",
    ].join("\n")
  );
};

export default help;
