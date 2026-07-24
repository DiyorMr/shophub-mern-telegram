import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import connectDB from "./config/db.js";
import logger from "./middleware/loggerMiddleware.js";
import notFound from "./middleware/notFoundMiddleware.js";
import errorHandler from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";

import { createBot, launchBot, getBot } from "./bot/bot.js";

dotenv.config();

connectDB();

const app = express();

// Security middleware
app.use(helmet());

// Supports a comma-separated list of allowed origins in CLIENT_URL, e.g.
// "http://localhost:5173,https://your-app.netlify.app"
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later",
  },
});
app.use("/api", limiter);

// Body parser
app.use(express.json());

// Custom request logger
app.use(logger);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);

// Telegram bot setup (must happen before the webhook route is registered)
createBot();

// Telegram webhook endpoint (only meaningful in production; Telegraf's
// webhookCallback handles verifying the secret header itself)
const bot = getBot();
if (bot) {
  app.use(
    "/api/telegram/webhook",
    bot.webhookCallback("/api/telegram/webhook", {
      secretToken: process.env.WEBHOOK_SECRET || undefined,
    })
  );
}

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  await launchBot();
});
