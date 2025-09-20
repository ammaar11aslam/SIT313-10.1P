// backend/server.mjs
import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/newsletter", async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: "Email is required" });

    
    const transport = nodemailer.createTransport({
      host: "sandbox.smtp.mailtrap.io",
      port: 2525,
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASS,
      },
    });

    
    await transport.verify();

    const info = await transport.sendMail({
      from: '"Dev@Deakin Newsletter" <test@inbox.mailtrap.io>',
      to: email,
      subject: "Newsletter Subscription",
      text: "Thanks for subscribing!",
    });

    res.json({ message: "Email sent", id: info?.messageId || null });
  } catch (err) {
    console.error("EMAIL ERROR:", err);
    
    res.status(500).json({
      message: "Email failed",
      error: err?.response || err?.message || String(err),
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
