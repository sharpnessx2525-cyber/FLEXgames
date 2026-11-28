import express from "express";
import mysql from "mysql2/promise";
import { createApp, readDatabaseConfig } from "./server.js";

let pool;

function getPool() {
    if (!pool) {
        pool = mysql.createPool(readDatabaseConfig());
    }
    return pool;
}

const lazyPool = {
    query: (...args) => getPool().query(...args),
    execute: (...args) => getPool().execute(...args)
};

const allowedOrigins = (process.env.FRONTEND_ORIGINS || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

const app = express();
app.use(createApp(lazyPool, { frontendOrigins: allowedOrigins }));

export default app;
