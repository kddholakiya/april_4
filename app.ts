"use strict";

import bodyParser from "body-parser";
import cors from 'cors';
import express from "express";
import fs from "fs";
import i18n from "i18n";
import {join, resolve } from "path";
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const app = express();


app.use(express.static("public"));
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(helmet());


const limiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 100,
  message: "Too many requests, please try again later."
});

app.use(limiter);

// View engine setup
app.set("views", join(__dirname, "views"));
app.set("view engine", "ejs");

// Load envs from .env file
if (fs.existsSync("./.env")) {
  require("dotenv").config();
}

// Localization setup
i18n.configure({
  locales: ["en"],
  directory: resolve(__dirname, "./locales"),
  defaultLocale: "en",
  queryParameter: "lang",
  objectNotation: true
});
app.use(i18n.init);
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(bodyParser.json({ limit: '50mb' }))

// parse application/json
app.use(bodyParser.json())


app.get('/', function (req, res) {
  res.send("Welcome to Application.....");
});



var AllRouter = require('./routes/v1');
app.use('/api/v1', AllRouter);

if (process.env.NODE_ENV !== 'test') {
  require('./helpers/cron');
}

export default app;
