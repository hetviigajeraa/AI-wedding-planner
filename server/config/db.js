const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// State flags
let isMongoConnected = false;
let embeddedStore = null;

const DATA_FILE = path.join(__dirname, '../data/database.json');

// Helper to initialize local file storage
function getEmbeddedStore() {
  if (!embeddedStore) {
    const dataDir = path.join(__dirname, '../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (fs.existsSync(DATA_FILE)) {
      try {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        embeddedStore = JSON.parse(raw);
      } catch (e) {
        embeddedStore = {};
      }
    } else {
      embeddedStore = {};
      fs.writeFileSync(DATA_FILE, JSON.stringify(embeddedStore, null, 2));
    }
  }
  return embeddedStore;
}

function saveEmbeddedStore() {
  if (embeddedStore) {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(embeddedStore, null, 2));
    } catch (err) {
      console.error('Failed to save embedded store:', err);
    }
  }
}

// Resilient Mongoose-like Collection wrapper for embedded storage
class EmbeddedCollection {
  constructor(name) {
    this.name = name;
  }

  _getItems() {
    const store = getEmbeddedStore();
    if (!store[this.name]) {
      store[this.name] = [];
    }
    return store[this.name];
  }

  async find(filter = {}) {
    const items = this._getItems();
    return items.filter(item => {
      for (const key of Object.keys(filter)) {
        if (filter[key] !== undefined && item[key] !== filter[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(filter = {}) {
    const results = await this.find(filter);
    return results[0] || null;
  }

  async findById(id) {
    const items = this._getItems();
    return items.find(i => String(i._id) === String(id) || String(i.id) === String(id)) || null;
  }

  async create(data) {
    const items = this._getItems();
    const doc = {
      _id: data._id || 'emb_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9),
      ...data,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    items.push(doc);
    saveEmbeddedStore();
    return doc;
  }

  async insertMany(docs) {
    const created = [];
    for (const d of docs) {
      created.push(await this.create(d));
    }
    return created;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const items = this._getItems();
    const index = items.findIndex(i => String(i._id) === String(id) || String(i.id) === String(id));
    if (index === -1) return null;
    
    const current = items[index];
    const updated = {
      ...current,
      ...(update.$set ? update.$set : update),
      updatedAt: new Date().toISOString()
    };
    items[index] = updated;
    saveEmbeddedStore();
    return options.new === false ? current : updated;
  }

  async findOneAndUpdate(filter, update, options = {}) {
    const existing = await this.findOne(filter);
    if (!existing) {
      if (options.upsert) {
        return this.create({ ...filter, ...(update.$set ? update.$set : update) });
      }
      return null;
    }
    return this.findByIdAndUpdate(existing._id, update, options);
  }

  async findByIdAndDelete(id) {
    const store = getEmbeddedStore();
    const items = this._getItems();
    const index = items.findIndex(i => String(i._id) === String(id) || String(i.id) === String(id));
    if (index === -1) return null;
    const removed = items.splice(index, 1)[0];
    saveEmbeddedStore();
    return removed;
  }

  async deleteMany(filter = {}) {
    const store = getEmbeddedStore();
    if (Object.keys(filter).length === 0) {
      const count = (store[this.name] || []).length;
      store[this.name] = [];
      saveEmbeddedStore();
      return { deletedCount: count };
    }
    const before = (store[this.name] || []).length;
    store[this.name] = (store[this.name] || []).filter(item => {
      for (const key of Object.keys(filter)) {
        if (item[key] === filter[key]) return false;
      }
      return true;
    });
    saveEmbeddedStore();
    return { deletedCount: before - store[this.name].length };
  }

  async countDocuments(filter = {}) {
    const results = await this.find(filter);
    return results.length;
  }
}

// Connect Database
async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/heritage_harmony';

  try {
    console.log(`[DB] Attempting MongoDB connection to: ${mongoUri}...`);
    // Connect with a 2-second timeout to avoid stalling on startup if mongod is not running
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000,
    });
    isMongoConnected = true;
    console.log(`[DB] Connected successfully to MongoDB (${mongoUri})`);
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[DB] MongoDB is not running locally (${err.message}).`);
    console.log(`[DB] Activating resilient Embedded Database Engine for demo.`);
    getEmbeddedStore();
    console.log(`[DB] Embedded Data Engine ready at: ${DATA_FILE}`);
  }
}

function getDatabaseStatus() {
  return {
    mode: isMongoConnected ? 'MongoDB (Mongoose)' : 'Embedded JSON Database',
    connected: true,
    fileLocation: isMongoConnected ? null : DATA_FILE
  };
}

module.exports = {
  connectDB,
  isMongoConnected: () => isMongoConnected,
  EmbeddedCollection,
  getDatabaseStatus
};
