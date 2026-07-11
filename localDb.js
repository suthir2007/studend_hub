const fs = require('fs');
const path = require('path');

const dbFilePath = path.join(__dirname, '../data/local_db.json');

// Ensure data folder exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database file if it does not exist
if (!fs.existsSync(dbFilePath)) {
  fs.writeFileSync(dbFilePath, JSON.stringify({
    users: [],
    courses: [],
    scholarships: [],
    jobs: [],
    internships: [],
    events: [],
    announcements: [],
    bookmarks: [],
    applications: []
  }, null, 2));
}

function readData() {
  try {
    const data = fs.readFileSync(dbFilePath, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading local JSON db:', e);
    return {};
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error writing to local JSON db:', e);
  }
}

class LocalModel {
  constructor(collectionName) {
    // Map model names to lowercase plural collections
    this.collectionName = collectionName.toLowerCase() + 's';
  }

  async find(query = {}) {
    const data = readData();
    const items = data[this.collectionName] || [];
    return items.filter(item => this._matches(item, query));
  }

  async findOne(query = {}) {
    const data = readData();
    const items = data[this.collectionName] || [];
    return items.find(item => this._matches(item, query)) || null;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(doc) {
    const data = readData();
    if (!data[this.collectionName]) {
      data[this.collectionName] = [];
    }
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    data[this.collectionName].push(newDoc);
    writeData(data);
    return newDoc;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    return this.findOneAndUpdate({ _id: id }, update, options);
  }

  async findOneAndUpdate(query, update, options = {}) {
    const data = readData();
    const items = data[this.collectionName] || [];
    const index = items.findIndex(item => this._matches(item, query));
    
    if (index === -1) {
      if (options.upsert) {
        const setPart = update.$set || {};
        const otherPart = {};
        for (const k in update) {
          if (!k.startsWith('$')) otherPart[k] = update[k];
        }
        return await this.create({ ...query, ...setPart, ...otherPart });
      }
      return null;
    }
    
    let updatedItem = { ...items[index] };
    
    // Support basic update operators: $set, $push, $pull
    if (update.$set) {
      updatedItem = { ...updatedItem, ...update.$set };
    }
    if (update.$push) {
      for (const key in update.$push) {
        if (!Array.isArray(updatedItem[key])) updatedItem[key] = [];
        updatedItem[key].push(update.$push[key]);
      }
    }
    if (update.$pull) {
      for (const key in update.$pull) {
        if (Array.isArray(updatedItem[key])) {
          const pullVal = update.$pull[key];
          if (pullVal && typeof pullVal === 'object' && pullVal._id) {
            updatedItem[key] = updatedItem[key].filter(i => i._id !== pullVal._id && i !== pullVal._id);
          } else {
            updatedItem[key] = updatedItem[key].filter(i => i !== pullVal);
          }
        }
      }
    }
    
    // Treat as direct replacement if no MongoDB command operators are present
    if (!update.$set && !update.$push && !update.$pull) {
      updatedItem = { ...updatedItem, ...update };
    }

    updatedItem.updatedAt = new Date().toISOString();
    items[index] = updatedItem;
    data[this.collectionName] = items;
    writeData(data);
    return updatedItem;
  }

  async findByIdAndDelete(id) {
    return this.deleteOne({ _id: id });
  }

  async deleteOne(query) {
    const data = readData();
    const items = data[this.collectionName] || [];
    const index = items.findIndex(item => this._matches(item, query));
    if (index === -1) return { deletedCount: 0 };
    
    const deleted = items.splice(index, 1);
    data[this.collectionName] = items;
    writeData(data);
    return { deletedCount: 1, deletedItem: deleted[0] };
  }

  async countDocuments(query = {}) {
    const items = await this.find(query);
    return items.length;
  }

  _matches(item, query) {
    const escapeRegExp = (str) => {
      return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    for (const key in query) {
      const queryVal = query[key];
      const itemVal = item[key];

      if (queryVal && typeof queryVal === 'object' && !Array.isArray(queryVal)) {
        if ('$ne' in queryVal) {
          if (itemVal === queryVal.$ne) return false;
        }
        if ('$in' in queryVal) {
          if (!Array.isArray(queryVal.$in) || !queryVal.$in.includes(itemVal)) return false;
        }
        if ('$regex' in queryVal) {
          const flags = queryVal.$options || '';
          const safeRegex = typeof queryVal.$regex === 'string' ? escapeRegExp(queryVal.$regex) : queryVal.$regex;
          const re = new RegExp(safeRegex, flags);
          if (!re.test(itemVal)) return false;
        }
      } else {
        if (itemVal !== queryVal) return false;
      }
    }
    return true;
  }
}

module.exports = {
  model: (name) => new LocalModel(name),
  readData,
  writeData
};
