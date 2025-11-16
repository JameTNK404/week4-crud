const express = require("express");
const cors = require("cors");
require("dotenv").config();

const itemRoutes = require("./routes/item.route");
const { errorHandler } = require("./middlewares/error.handler");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // serve frontend (index.html, app.js) from /public

// API routes
app.use("/api/items", itemRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    database: "Appwrite",
    timestamp: new Date().toISOString(),
  });
});

// Error handler (after routes)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3001;

// Check if required environment variables are set
if (
  !process.env.APPWRITE_ENDPOINT ||
  !process.env.APPWRITE_PROJECT_ID ||
  !process.env.APPWRITE_API_KEY ||
  !process.env.APPWRITE_DATABASE_ID
) {
  console.error("Missing required environment variables:");
  console.error("- APPWRITE_ENDPOINT");
  console.error("- APPWRITE_PROJECT_ID");
  console.error("- APPWRITE_API_KEY");
  console.error("- APPWRITE_DATABASE_ID");
  console.error(
    "\nPlease copy .env.example to .env and fill in your Appwrite credentials",
  );
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend available at: http://localhost:${PORT}`);
  console.log(`API endpoints available at: http://localhost:${PORT}/api/items`);
  console.log("Database: Appwrite");
  console.log(`Appwrite Endpoint: ${process.env.APPWRITE_ENDPOINT}`);
  console.log(`Project ID: ${process.env.APPWRITE_PROJECT_ID}`);
});
