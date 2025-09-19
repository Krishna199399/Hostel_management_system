const mongoose = require('mongoose');
require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');

// Create a singleton instance of MongoMemoryServer to persist between server restarts
// Use global variable to ensure it's accessible across modules
if (!global.__MONGOD__) {
  global.__MONGOD__ = null;
}

if (!global.__MONGO_URI__) {
  global.__MONGO_URI__ = null;
}

// Store mongoose connection to ensure we're using the same connection across all modules
if (!global.__MONGOOSE_CONN__) {
  global.__MONGOOSE_CONN__ = null;
}

const connectDB = async () => {
  try {
    // If we already have a connection, return it
    if (global.__MONGOOSE_CONN__ && mongoose.connection.readyState === 1) {
      console.log('Using existing mongoose connection');
      return global.__MONGOOSE_CONN__;
    }
    
    // Check if we should use a real MongoDB connection or in-memory server
    const useRealDB = process.env.USE_REAL_DB === 'true';
    
    let conn;
    if (useRealDB) {
      // Use the real MongoDB connection
      conn = await mongoose.connect(process.env.MONGO_URI);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    } else {
      console.log('Using in-memory MongoDB server for development');
      
      // Create the MongoMemoryServer instance if it doesn't exist
      if (!global.__MONGOD__) {
        global.__MONGOD__ = await MongoMemoryServer.create();
        global.__MONGO_URI__ = global.__MONGOD__.getUri();
      }
      
      conn = await mongoose.connect(global.__MONGO_URI__, {
        // These options help ensure the connection is properly maintained
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      console.log(`In-Memory MongoDB Connected: ${conn.connection.host}`);
    }
    
    // Store the connection globally
    global.__MONGOOSE_CONN__ = conn;
    
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// Function to close the connection and memory server if needed
const closeDatabase = async () => {
  try {
    await mongoose.connection.close();
    if (global.__MONGOD__) {
      await global.__MONGOD__.stop();
      global.__MONGOD__ = null;
      global.__MONGO_URI__ = null;
    }
    global.__MONGOOSE_CONN__ = null;
    console.log('Database connection closed');
  } catch (error) {
    console.error(`Error closing database connection: ${error.message}`);
  }
};

module.exports = { connectDB, closeDatabase };
