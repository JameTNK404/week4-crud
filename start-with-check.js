const { testAppwriteConnection } = require("./test-appwrite");
const { spawn } = require("child_process");
const path = require("path");

async function startApp() {
  console.log("🚀 Starting CRUD Application with Appwrite\n");

  // First test the connection
  const connectionOk = await testAppwriteConnection();

  if (!connectionOk) {
    console.log(
      "\n⚠️  Appwrite connection failed. Starting with in-memory storage...",
    );
    console.log(
      "📝 To use Appwrite database, please configure your .env file correctly.\n",
    );

    // Start with test server (in-memory storage)
    const testServer = spawn("node", ["test-server.js"], {
      stdio: "inherit",
      cwd: __dirname,
    });

    testServer.on("close", (code) => {
      console.log(`Test server exited with code ${code}`);
    });
  } else {
    console.log(
      "\n✅ Appwrite connection successful! Starting production server...\n",
    );

    // Start with production server (Appwrite)
    const prodServer = spawn("node", ["src/server.js"], {
      stdio: "inherit",
      cwd: __dirname,
    });

    prodServer.on("close", (code) => {
      console.log(`Production server exited with code ${code}`);
    });

    prodServer.on("error", (error) => {
      console.error("❌ Failed to start production server:", error.message);
      console.log("🔄 Falling back to test server with in-memory storage...");

      const testServer = spawn("node", ["test-server.js"], {
        stdio: "inherit",
        cwd: __dirname,
      });

      testServer.on("close", (code) => {
        console.log(`Test server exited with code ${code}`);
      });
    });
  }
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n\n👋 Shutting down gracefully...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n\n👋 Shutting down gracefully...");
  process.exit(0);
});

// Start the application
if (require.main === module) {
  startApp()
    .catch((error) => {
      console.error("❌ Failed to start application:", error.message);
      process.exit(1);
    });
}

module.exports = { startApp };
