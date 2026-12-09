import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse incoming JSON bodies
  app.use(express.json());

  // RSS XML and JSON Feed Endpoints for automated syndication (Buffer, Publer, IFTTT, Zapier, LinkedIn)
  const getRssFeed = (req: express.Request) => {
    const protocol = req.headers["x-forwarded-proto"] || req.protocol || "https";
    const host = req.headers["x-forwarded-host"] || req.get("host") || "pharmasignal.com";
    const baseUrl = `${protocol}://${host}`;
    
    // Read static public/rss.xml or generate on the fly
    const staticRssPath = path.join(process.cwd(), "public", "rss.xml");
    if (fs.existsSync(staticRssPath)) {
      return fs.readFileSync(staticRssPath, "utf8").replace(/https:\/\/pharmasignal\.com/g, baseUrl);
    }
    return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>PharmaSignal</title><link>${baseUrl}</link></channel></rss>`;
  };

  app.get(["/rss.xml", "/feed.xml", "/feed", "/api/rss.xml"], (req, res) => {
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300"); // 5 minute cache
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "*");
    res.send(getRssFeed(req));
  });

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Proxy route for Hostinger Reach submission & subscriber persistence
  app.post("/api/subscribe", async (req, res) => {
    try {
      const rawEmail = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
      const rawDisplayName = typeof req.body?.displayName === "string" ? req.body.displayName.trim().slice(0, 120) : "";
      const authProvider = req.body?.authProvider === "google" ? "google" : "individual";

      if (!rawEmail || !rawEmail.includes("@") || rawEmail.length > 254) {
        return res.status(400).json({ error: "Valid email is required." });
      }

      const email = rawEmail.slice(0, 254);
      const displayName = rawDisplayName || email.split("@")[0] || "Subscriber";
      console.log(`Forwarding email subscription (${authProvider}): ${email}`);

      // 1. Core Server-side Persistence: Save to subscribers.json as a robust backup
      const backupPath = path.join(process.cwd(), "subscribers.json");
      let list: Array<{ email: string; displayName?: string; authProvider?: string; timestamp: string }> = [];
      try {
        if (fs.existsSync(backupPath)) {
          list = JSON.parse(fs.readFileSync(backupPath, "utf8"));
        }
      } catch (err) {
        console.error("Error reading subscribers.json backup file:", err);
      }

      const existingIdx = list.findIndex((item) => item.email?.toLowerCase() === email);
      const timestamp = new Date().toISOString();
      if (existingIdx === -1) {
        list.push({ email, displayName, authProvider, timestamp });
      } else {
        list[existingIdx] = {
          ...list[existingIdx],
          displayName: rawDisplayName || list[existingIdx].displayName || displayName,
          authProvider,
        };
      }

      try {
        fs.writeFileSync(backupPath, JSON.stringify(list, null, 2));
        console.log(`Successfully saved subscriber to local server-side backup: ${email}`);
      } catch (err) {
        console.error("Error writing to subscribers.json backup file:", err);
      }

      const subscriberPayload = {
        email,
        displayName,
        authProvider,
        subscribedAt: existingIdx === -1 ? timestamp : list[existingIdx].timestamp,
      };

      // 2. Integration: Forward subscription to Hostinger Reach
      try {
        const response = await fetch("https://reach.hostinger.com/api/v1/forms/9e6723a1-8c92-43c1-8369-5501a6d91ba1/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Hostinger Reach API returned an error status:", response.status, errorText);
          return res.json({ success: true, saved_locally: true, subscriber: subscriberPayload, note: "Forward failure" });
        }

        const data = await response.json().catch(() => ({}));
        return res.json({ success: true, data, subscriber: subscriberPayload });
      } catch (fetchErr) {
        console.error("Hostinger Reach network fetch error:", fetchErr);
        return res.json({ success: true, saved_locally: true, subscriber: subscriberPayload, note: "Network fallback" });
      }
    } catch (error: unknown) {
      console.error("Backend proxy error when processing subscription:", error);
      return res.status(500).json({ error: "Failed to process subscription." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
