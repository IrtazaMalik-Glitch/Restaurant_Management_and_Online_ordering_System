// scripts/start-mongodb.js
// Makes sure a MongoDB database is running on port 27017.
//
// - If MongoDB is already installed and running on your computer, we use it.
// - If not, we start a local MongoDB automatically (using the
//   "mongodb-memory-server" package, which downloads the real MongoDB program
//   the first time). The data is saved in the ".mongo-data" folder, so it is
//   NOT lost when you stop the project.
const net = require("net");
const fs = require("fs");
const path = require("path");
const { MongoMemoryServer } = require("mongodb-memory-server");

const PORT = 27017;
const DATA_FOLDER = path.join(__dirname, "..", ".mongo-data");

// Checks if something is already listening on the MongoDB port
const isPortInUse = (port) =>
  new Promise((resolve) => {
    const socket = net.connect(port, "127.0.0.1");
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });

const keepRunning = () => setInterval(() => {}, 1 << 30);

const start = async () => {
  if (await isPortInUse(PORT)) {
    console.log(`MongoDB is already running on port ${PORT} - using it.`);
    keepRunning();
    return;
  }

  fs.mkdirSync(DATA_FOLDER, { recursive: true });
  console.log("Starting local MongoDB (the first time this can take a minute to download)...");

  const mongod = await MongoMemoryServer.create({
    instance: {
      port: PORT,
      dbPath: DATA_FOLDER,
      storageEngine: "wiredTiger", // saves data to disk
    },
  });

  console.log(`Local MongoDB is running on mongodb://127.0.0.1:${PORT}`);
  console.log(`Data is saved in: ${DATA_FOLDER}`);

  // Shut MongoDB down cleanly when you press Ctrl+C (keeps the data)
  const stop = async () => {
    await mongod.stop({ doCleanup: false });
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);

  keepRunning();
};

start().catch((error) => {
  console.error("Could not start MongoDB:", error.message);
  process.exit(1);
});
