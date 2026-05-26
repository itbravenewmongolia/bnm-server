import mongoose from "mongoose";
import { config } from "./config";
import { app } from "./app";
import initialize from "./initialize";
import dotenv from "dotenv";
import cors from "cors"

dotenv.config();

app.use(cors({
  origin: [
    "https://bravenewmongolia.com",
    "https://www.bravenewmongolia.com",
    "https://admin.bravenewmongolia.com",
    "https://bravenewmongoliatours.com",
    "https://www.bravenewmongoliatours.com",
  ],
  credentials: true
}));

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("❌ Unhandled Rejection:", reason);
});

(async () => {
  mongoose.set("strictQuery", true);

  console.log("Attempting to connect to MongoDB...");
  try {
    if (!config.DB_URI) {
      throw new Error("MongoDB connection string (DB) is not defined in environment variables");
    }
    console.log(
      config.DB_URI.replace(/\/\/[^:]+:[^@]+@/, "//<credentials>@")
    );
    await mongoose.connect(config.DB_URI);
    console.log("Successfully connected to MongoDB!");
  } catch (error: any) {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }

  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error);
  });

  const port = config.PORT;

  const server = app.listen(port, async () => {
    console.log(`✅ Server is running on http://localhost:${port}`);
    await initialize();
  });

  process.on("SIGTERM", () => {
    console.log("🛑 SIGTERM signal received. Closing server...");
    server.close(() => {
      mongoose.connection
        .close()
        .then(() => {
          console.log("✅ MongoDB connection closed.");
          process.exit(0);
        })
        .catch((err) => {
          console.error("Error closing MongoDB connection:", err);
          process.exit(1);
        });
    });
  });
})();
