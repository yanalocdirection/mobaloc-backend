// controllers/auth.controller.js
import fs from "fs";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

// Reconstruction __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const usersFile = path.join(__dirname, "../data/users.json");

const readUsers = () => {
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, "[]");
  }
  const data = fs.readFileSync(usersFile, "utf-8");
  return JSON.parse(data);
};

const saveUsers = (users) => {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
};

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || "DEV_SECRET";
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    secret,
    { expiresIn: "7d" }
  );
};

// POST /api/register
export const register = (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email et mot de passe obligatoires." });
    }

    const users = readUsers();
    const exists = users.find((u) => u.email === email);
    if (exists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const hashed = bcrypt.hashSync(password, 10);

    const newUser = {
      id: Date.now(),
      name: name || "",
      email,
      password: hashed,
      role: role || "client",
    };

    users.push(newUser);
    saveUsers(users);

    const token = generateToken(newUser);

    return res.status(201).json({
      message: "Inscription réussie.",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (err) {
    console.error("Erreur register :", err);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// POST /api/login
export const login = (req, res) => {
  try {
    const { email, password } = req.body;

    const users = readUsers();
    const user = users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides." });
    }

    const match = bcrypt.compareSync(password, user.password);
    if (!match) {
      return res.status(401).json({ message: "Identifiants invalides." });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Connexion réussie.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Erreur login :", err);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// GET /api/me
export const me = (req, res) => {
  return res.json({ user: req.user });
};

