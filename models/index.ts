'use strict';
import fs from 'fs';
import path from 'path';
import { Dialect } from 'sequelize';
import { Sequelize as SequelizeTS } from 'sequelize-typescript';

const basename = path.basename(__filename);
const db: { [key: string]: any } = {}; // Define a more specific type for db

// Initialize Sequelize
const sequelize = new SequelizeTS({
  database: process.env.DATABASE as string,
  username: process.env.DBUSERNAME as string,
  password: process.env.PASSWORD as string,
  host: process.env.DBHOST as string,
  dialect: process.env.DIALECT as string as Dialect,
  logging: false,
  models: [], // Empty at first, will populate dynamically
});

// Test the connection only outside test environment
if (process.env.NODE_ENV !== 'test') {
  sequelize
    .authenticate()
    .then(() => {
      console.log('Connection has been established successfully.');
    })
    .catch((err: unknown) => {
      console.log('Unable to connect to the database:', err);
    });
}

// Dynamically load models
const modelFiles = fs
  .readdirSync(__dirname)
  .filter(file =>
    file.indexOf('.') !== 0 &&
    file !== basename &&
    (file.slice(-3) === '.ts' || file.slice(-3) === '.js')
  );

const models = modelFiles.map(file => {
  const model = require(path.join(__dirname, file)).default || require(path.join(__dirname, file));
  return model;
});

// Add models to Sequelize
sequelize.addModels(models);
Object.keys(sequelize.models).forEach((modelName) => {
  db[modelName] = sequelize.models[modelName];
});

db.sequelize = sequelize;
db.Sequelize = SequelizeTS;

export default db;
