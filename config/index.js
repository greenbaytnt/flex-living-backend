require('dotenv').config();

module.exports = {
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  hostaway: {
    clientId: process.env.HOSTAWAY_CLIENT_ID,
    clientSecret: process.env.HOSTAWAY_CLIENT_SECRET,
    baseUrl: process.env.HOSTAWAY_API_BASE_URL || 'https://api.hostaway.com/v1'
  },
  
  google: {
    apiKey: process.env.GOOGLE_PLACES_API_KEY,
    // Map property names to Google Place IDs
    // To find Place IDs: https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder
    placeIds: {
      // Example: "Property Name": "ChIJdd4hrwug2EcRmSrV3Vo6llI"
      // Add your property Place ID mappings here
    }
  },
  
  database: {
    // MongoDB Atlas connection string (required for production)
    mongoUri: process.env.MONGODB_URI || '',
    // SQLite path (legacy, not used with MongoDB Atlas)
    // path: process.env.DB_PATH || './database/reviews.db'
  }
};

