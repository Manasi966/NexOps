process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_not_for_production';
process.env.JWT_EXPIRES_IN = '1h';
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../app');
const User = require('../models/user');

let mongod;
const connect = async () => {
  mongod = await MongoMemoryServer.create({ binary: { arch: 'x64' } });
  await mongoose.connect(mongod.getUri());
};
const disconnect = async () => { await mongoose.disconnect(); await mongod.stop(); };
const clear = async () => { for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({}); };

/** Creates a user directly in the DB (so admins can exist) and logs in to get a token. */
const makeUser = async (role, email = `${role}@test.com`) => {
  await User.create({ name: `Test ${role}`, email, password: 'Password123', role });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'Password123' });
  return { token: res.body.data.token, user: res.body.data.user };
};
const authed = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, request, connect, disconnect, clear, makeUser, authed };
