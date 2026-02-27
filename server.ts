import express from "express";
import { createServer as createViteServer } from "vite";
import db from "./src/db.ts";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // --- API Routes ---

  // Admin: Login
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    const admin = db.prepare("SELECT * FROM admins WHERE username = ? AND password = ?").get(username, password);
    if (admin) {
      res.json({ success: true, token: "mock-admin-token" }); // Simple token for demo
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Public: Get Latest Newsletters
  app.get("/api/newsletters/latest", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM newsletters ORDER BY created_at DESC LIMIT 3").all();
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch newsletters" });
    }
  });

  // Public: Get All Newsletters (Archive)
  app.get("/api/newsletters", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM newsletters ORDER BY created_at DESC").all();
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch newsletters" });
    }
  });

  // Public: Get Single Newsletter
  app.get("/api/newsletters/:id", (req, res) => {
    try {
      const row = db.prepare("SELECT * FROM newsletters WHERE id = ?").get(req.params.id);
      if (row) res.json(row);
      else res.status(404).json({ error: "Newsletter not found" });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch newsletter" });
    }
  });

  // Public: Subscribe
  app.post("/api/subscribe", (req, res) => {
    const { email, categories } = req.body;

    if (!email || !categories || !Array.isArray(categories)) {
      return res.status(400).json({ error: "Email and categories are required" });
    }

    try {
      const insertUser = db.prepare("INSERT OR IGNORE INTO users (email) VALUES (?)");
      insertUser.run(email);

      const user = db.prepare("SELECT id FROM users WHERE email = ?").get(email) as { id: number };
      
      const insertSub = db.prepare("INSERT OR IGNORE INTO subscriptions (user_id, category) VALUES (?, ?)");
      const transaction = db.transaction((userId, cats) => {
        for (const cat of cats) {
          insertSub.run(userId, cat);
        }
      });
      transaction(user.id, categories);

      // Zapier Webhook Integration
      const ZAPIER_WEBHOOK_URL = process.env.ZAPIER_WEBHOOK_URL;
      if (ZAPIER_WEBHOOK_URL) {
        fetch(ZAPIER_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, categories, signup_date: new Date().toISOString() })
        }).catch(err => console.error("Zapier webhook failed:", err));
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin: Get Subscribers
  app.get("/api/admin/subscribers", (req, res) => {
    const { category } = req.query;
    let query = `
      SELECT u.email, u.signup_date, GROUP_CONCAT(s.category) as categories
      FROM users u
      JOIN subscriptions s ON u.id = s.user_id
    `;
    const params: any[] = [];

    if (category) {
      query += ` WHERE u.id IN (SELECT user_id FROM subscriptions WHERE category = ?)`;
      params.push(category);
    }

    query += ` GROUP BY u.id ORDER BY u.signup_date DESC`;

    try {
      const rows = db.prepare(query).all(...params);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subscribers" });
    }
  });

  // Admin: Get Newsletters
  app.get("/api/admin/newsletters", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM newsletters ORDER BY created_at DESC").all();
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch newsletters" });
    }
  });

  // Admin: Create Newsletter
  app.post("/api/admin/newsletters", (req, res) => {
    const { title, content, category, scheduleDate } = req.body;
    try {
      const stmt = db.prepare("INSERT INTO newsletters (title, content, category, sent_date) VALUES (?, ?, ?, ?)");
      stmt.run(title, content, category, scheduleDate || null);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to create newsletter" });
    }
  });

  // Admin: Analytics
  app.get("/api/admin/analytics", (req, res) => {
    try {
      const totalSubscribers = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
      const categoryStats = db.prepare(`
        SELECT category, COUNT(*) as count 
        FROM subscriptions 
        GROUP BY category
      `).all();
      const recentSignups = db.prepare("SELECT COUNT(*) as count FROM users WHERE signup_date > date('now', '-7 days')").get() as { count: number };

      res.json({
        totalSubscribers: totalSubscribers.count,
        categoryStats,
        recentSignups: recentSignups.count
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
