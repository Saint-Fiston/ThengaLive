import pool from "./config/db.js";
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT;

const startServer = async () => {
  try {
    const client = await pool.connect();
    console.log("Database connected successfully");
    client.release();

    app.listen(PORT, () => {
      console.log(`Server running on port:${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed", error.message);
    process.exit(1);
  }
};

startServer();
