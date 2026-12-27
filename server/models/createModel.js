const mongoose = require('mongoose');
const { isMongoConnected, EmbeddedCollection } = require('../config/db');

/**
 * Creates a dual-mode model.
 * If MongoDB is connected at runtime, it delegates to Mongoose.
 * Otherwise, it transparently delegates to the EmbeddedCollection.
 */
function createModel(modelName, schemaDefinition) {
  let mongooseModel;
  try {
    mongooseModel = mongoose.model(modelName);
  } catch (e) {
    const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
    mongooseModel = mongoose.model(modelName, schema);
  }

  const embedded = new EmbeddedCollection(modelName.toLowerCase() + 's');

  const proxy = new Proxy(mongooseModel, {
    get(target, prop) {
      if (isMongoConnected()) {
        return target[prop];
      }
      if (typeof embedded[prop] === 'function') {
        return embedded[prop].bind(embedded);
      }
      return target[prop];
    }
  });

  return proxy;
}

module.exports = createModel;
