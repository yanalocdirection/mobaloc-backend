// routes/auth.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();

// stockage en mémoire (simple pour démarrer)
const users = []; // { id, email, passwordHash, role }

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

/**
 * POST /api/register
 * body: { email, password, role? }
 */
router.post("/register", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email et mot de passe obligatoires" });
    }

    const existing = users.find((u) => u.email === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: "Cet email est déjà utilisé" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = {
      id: Date.now().toString(),
      email: email.toLowerCase(),
      passwordHash,
      role: role || "prospect", // prospect par défaut
    };

    users.push(user);

    const token = createToken(user);

    return res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error("Erreur /register :", err);
    return res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * POST /api/login
 * body: { email, password }
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email et mot de passe obligatoires" });
    }

    const user = users.find((u) => u.email === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    const token = createToken(user);

    return res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error("Erreur /login :", err);
    return res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;