import express from "express";

const router = express.Router();

router.get("/login-test", (req, res) => {
  res.json({
    success: true,
    message: "Route login OK",
  });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  console.log("LOGIN BACKEND:", email, password);

  if (email === "admin@mobaloc.com" && password === "1234") {
    return res.json({
      success: true,
      message: "Connexion réussie",
      user: {
        name: "Admin Mobaloc",
        email,
        role: "client",
      },
    });
  }

  return res.status(401).json({
    success: false,
    message: "Identifiants invalides",
  });
});

export default router;