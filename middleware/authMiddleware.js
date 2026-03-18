// middleware/authMiddleware.js
import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Accès refusé." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "DEV_SECRET");
    req.user = decoded;
    next();
  } catch (err) {
    console.error("Erreur vérification token:", err.message);
    return res.status(401).json({ message: "Token invalide." });
  }
};
