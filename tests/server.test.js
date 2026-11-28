import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import vercelApp from "../app.js";
import { createApp } from "../server.js";

async function withServer(app, run) {
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();

    try {
        await run("http://127.0.0.1:" + address.port);
    } finally {
        server.closeAllConnections();
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    }
}

async function withTestServer(pool, run) {
    return withServer(createApp(pool), run);
}

test("Vercel app entry serves the home page", async () => {
    await withServer(vercelApp, async baseUrl => {
        const response = await fetch(baseUrl);
        assert.equal(response.status, 200);
        assert.match(await response.text(), /FLEXgames - Top Up Game/);
    });
});

test("stores a valid GoPay order as pending", async () => {
    let insert;
    const pool = {
        execute: async (sql, values) => {
            insert = { sql, values };
            return [{ insertId: 42 }];
        }
    };

    await withTestServer(pool, async baseUrl => {
        const response = await fetch(baseUrl + "/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                gameSlug: "roblox",
                playerId: "player-123",
                serverId: null,
                amount: 20000,
                payment: "GoPay"
            })
        });

        assert.equal(response.status, 201);
        assert.deepEqual(await response.json(), { orderId: "42", status: "PENDING" });
    });

    assert.match(insert.sql, /INSERT INTO game_orders/);
    assert.deepEqual(insert.values, ["roblox", "player-123", null, 20000, "GoPay"]);
});

test("rejects unsupported payment methods without writing to MySQL", async () => {
    let executed = false;
    const pool = {
        execute: async () => {
            executed = true;
            return [{ insertId: 1 }];
        }
    };

    await withTestServer(pool, async baseUrl => {
        const response = await fetch(baseUrl + "/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                gameSlug: "roblox",
                playerId: "player-123",
                amount: 10000,
                payment: "Transfer Bank"
            })
        });

        assert.equal(response.status, 400);
        assert.match((await response.json()).error, /Metode pembayaran/);
    });

    assert.equal(executed, false);
});

test("requires a server ID for Mobile Legends", async () => {
    const pool = {
        execute: async () => {
            throw new Error("The database should not be called for invalid input.");
        }
    };

    await withTestServer(pool, async baseUrl => {
        const response = await fetch(baseUrl + "/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                gameSlug: "mobile-legends",
                playerId: "player-123",
                amount: 10000,
                payment: "QRIS"
            })
        });

        assert.equal(response.status, 400);
        assert.match((await response.json()).error, /Server ID wajib/);
    });
});
