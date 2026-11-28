import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mysql from "mysql2/promise";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const gameSlugs = new Set([
    "roblox",
    "freefire",
    "mobile-legends",
    "bloodstrike",
    "magic-chess",
    "pubg-mobile",
    "fc-mobile",
    "efootball",
    "genshin-impact",
    "honor-of-kings",
    "call-of-duty",
    "brawl-stars"
]);
const allowedAmounts = new Set([10000, 20000, 50000, 100000]);
const allowedPayments = new Set(["QRIS", "GoPay"]);

function validateOrder(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Data pesanan tidak valid." };
    }

    const gameSlug = typeof body.gameSlug === "string" ? body.gameSlug : "";
    const playerId = typeof body.playerId === "string" ? body.playerId.trim() : "";
    if (body.serverId != null && typeof body.serverId !== "string") {
        return { error: "Server ID tidak valid." };
    }

    const serverId = typeof body.serverId === "string" ? body.serverId.trim() : "";
    const amount = body.amount;
    const payment = typeof body.payment === "string" ? body.payment : "";

    if (!gameSlugs.has(gameSlug)) {
        return { error: "Game tidak tersedia." };
    }
    if (!playerId || playerId.length > 60 || /[\u0000-\u001f\u007f]/.test(playerId)) {
        return { error: "User ID wajib diisi dengan format yang valid." };
    }
    if (serverId.length > 30 || /[\u0000-\u001f\u007f]/.test(serverId)) {
        return { error: "Server ID tidak valid." };
    }
    if (gameSlug === "mobile-legends" && !serverId) {
        return { error: "Server ID wajib diisi untuk Mobile Legends." };
    }
    if (!Number.isInteger(amount) || !allowedAmounts.has(amount)) {
        return { error: "Paket harga tidak tersedia." };
    }
    if (!allowedPayments.has(payment)) {
        return { error: "Metode pembayaran tidak tersedia." };
    }

    return {
        value: {
            gameSlug,
            playerId,
            serverId: serverId || null,
            amount,
            payment
        }
    };
}

export function createApp(pool, { frontendOrigins = [] } = {}) {
    const app = express();
    app.disable("x-powered-by");
    app.use(helmet({ contentSecurityPolicy: false }));

    if (frontendOrigins.length > 0) {
        app.use(cors({
            origin: frontendOrigins,
            methods: ["GET", "POST"],
            allowedHeaders: ["Content-Type"]
        }));
    }

    app.use(express.json({ limit: "10kb" }));

    const orderLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 10,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { error: "Terlalu banyak percobaan. Coba lagi beberapa saat." }
    });

    app.get("/api/health", async (_request, response) => {
        try {
            await pool.query("SELECT 1");
            response.json({ status: "ok", database: "connected" });
        } catch (error) {
            console.error("MySQL health check failed:", error);
            response.status(503).json({ error: "Database sedang tidak tersedia." });
        }
    });

    app.post("/api/orders", orderLimiter, async (request, response) => {
        const validation = validateOrder(request.body);
        if (validation.error) {
            response.status(400).json({ error: validation.error });
            return;
        }

        const { gameSlug, playerId, serverId, amount, payment } = validation.value;

        try {
            const [result] = await pool.execute(
                `INSERT INTO game_orders
                    (game_slug, player_id, server_id, amount, payment_method, status)
                 VALUES (?, ?, ?, ?, ?, 'PENDING')`,
                [gameSlug, playerId, serverId, amount, payment]
            );
            response.status(201).json({
                orderId: String(result.insertId),
                status: "PENDING"
            });
        } catch (error) {
            console.error("MySQL order insert failed:", error);
            response.status(500).json({ error: "Pesanan gagal disimpan. Coba lagi nanti." });
        }
    });

    app.get(["/", "/index.html", "/elements.html", "/style.css", "/script.js"], (request, response, next) => {
        const relativeFile = request.path === "/" ? "index.html" : request.path.slice(1);
        response.sendFile(path.join(projectRoot, relativeFile), error => {
            if (error) next(error);
        });
    });
    app.use("/assets", express.static(path.join(projectRoot, "assets")));

    app.use((request, response) => {
        if (request.path.startsWith("/api/")) {
            response.status(404).json({ error: "Endpoint tidak ditemukan." });
            return;
        }
        response.status(404).send("Halaman tidak ditemukan.");
    });

    app.use((error, _request, response, _next) => {
        if (error instanceof SyntaxError && "body" in error) {
            response.status(400).json({ error: "Format JSON tidak valid." });
            return;
        }
        console.error("Unhandled server error:", error);
        response.status(500).json({ error: "Terjadi kesalahan pada server." });
    });

    return app;
}

export function readDatabaseConfig() {
    const required = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_PASSWORD", "MYSQL_DATABASE"];
    const missing = required.filter(key => !process.env[key]);
    if (missing.length > 0) {
        throw new Error(`Konfigurasi MySQL belum lengkap: ${missing.join(", ")}`);
    }

    const port = Number(process.env.MYSQL_PORT || 3306);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("MYSQL_PORT harus berupa nomor port yang valid.");
    }

    return {
        host: process.env.MYSQL_HOST,
        port,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        ...(process.env.MYSQL_SSL === "true" && { ssl: { rejectUnauthorized: true } })
    };
}

async function startServer() {
    const port = Number(process.env.PORT || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("PORT harus berupa nomor port yang valid.");
    }

    const allowedOrigins = (process.env.FRONTEND_ORIGINS || "")
        .split(",")
        .map(origin => origin.trim())
        .filter(Boolean);
    const pool = mysql.createPool(readDatabaseConfig());

    try {
        await pool.query("SELECT 1");
    } catch (error) {
        await pool.end();
        throw new Error(`Tidak dapat terhubung ke MySQL: ${error.message}`, { cause: error });
    }

    const server = createApp(pool, { frontendOrigins: allowedOrigins })
        .listen(port, "0.0.0.0", () => {
            console.log(`FLEXgames berjalan di port ${port}.`);
        });

    const shutdown = () => {
        server.close(() => {
            pool.end().catch(error => console.error("Gagal menutup koneksi MySQL:", error));
        });
    };
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    startServer().catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
