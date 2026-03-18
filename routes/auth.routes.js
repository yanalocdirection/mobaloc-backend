import express from "express";

const router = express.Router();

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
      },
    });
  }

  return res.status(401).json({
    success: false,
    message: "Identifiants invalides",
  });
});

export default router;