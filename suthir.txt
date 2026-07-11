const mongoose = require('mongoose');
const { dbConfig } = require('../config/db');
const localDb = require('../config/localDb');

function createModel(modelName, schemaDefinition) {
  let mongooseModel;
  
  // Create mongoose schema
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  
  // Get reference to local fallback model
  const fallbackModel = localDb.model(modelName);

  return {
    async find(query) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.find(query);
      }
      return fallbackModel.find(query);
    },
    
    async findOne(query) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.findOne(query);
      }
      return fallbackModel.findOne(query);
    },
    
    async findById(id) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.findById(id);
      }
      return fallbackModel.findById(id);
    },
    
    async create(doc) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.create(doc);
      }
      return fallbackModel.create(doc);
    },
    
    async findByIdAndUpdate(id, update, options = { new: true }) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.findByIdAndUpdate(id, update, options);
      }
      return fallbackModel.findByIdAndUpdate(id, update, options);
    },
    
    async findOneAndUpdate(query, update, options = { new: true }) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.findOneAndUpdate(query, update, options);
      }
      return fallbackModel.findOneAndUpdate(query, update, options);
    },
    
    async findByIdAndDelete(id) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.findByIdAndDelete(id);
      }
      return fallbackModel.findByIdAndDelete(id);
    },
    
    async deleteOne(query) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.deleteOne(query);
      }
      return fallbackModel.deleteOne(query);
    },
    
    async countDocuments(query) {
      if (dbConfig.isConnected) {
        if (!mongooseModel) mongooseModel = mongoose.model(modelName, schema);
        return mongooseModel.countDocuments(query);
      }
      return fallbackModel.countDocuments(query);
    }
  };
}

module.exports = createModel;
