import express from "express";

const router = express.Router();

/*
TEST ROUTE
*/
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Route booqable OK",
  });
});

/*
PRODUCT GROUPS (CATALOGUE)
*/
router.get("/products", async (req, res) => {
  try {
    const company = process.env.BOOQABLE_COMPANY_SLUG;
    const apiKey = process.env.BOOQABLE_API_KEY;

    if (!company || !apiKey) {
      return res.json({
        success: false,
        message: "Variables .env manquantes",
        company,
        apiKey,
      });
    }

    const url = `https://${company}.booqable.com/api/1/product_groups?api_key=${apiKey}`;

    console.log("BOOQABLE URL:", url);

    const response = await fetch(url);
    const text = await response.text();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: "Erreur API Booqable",
        raw: text,
      });
    }

    const data = JSON.parse(text);

    res.json({
      success: true,
      total: data.product_groups?.length || 0,
      products: data.product_groups || [],
    });
  } catch (error) {
    console.log("BOOQABLE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Erreur serveur",
      error: error.message,
    });
  }
});

/*
CHECK AVAILABILITY
Body attendu :
{
  "product_id": "uuid-ou-id-produit",
  "date_start": "2026-03-18",
  "date_end": "2026-03-27",
  "quantity": 1
}
*/
router.post("/availability/check", async (req, res) => {
  try {
    const company = process.env.BOOQABLE_COMPANY_SLUG;
    const apiKey = process.env.BOOQABLE_API_KEY;

    const {
      product_id,
      date_start,
      date_end,
      quantity = 1,
    } = req.body;

    if (!company || !apiKey) {
      return res.status(400).json({
        success: false,
        message: "Variables .env manquantes",
      });
    }

    if (!product_id || !date_start || !date_end) {
      return res.status(400).json({
        success: false,
        message: "product_id, date_start et date_end sont obligatoires",
      });
    }

    const params = new URLSearchParams({
      api_key: apiKey,
      starts_at: date_start,
      ends_at: date_end,
      quantity: String(quantity),
    });

    const url = `https://${company}.booqable.com/api/1/product_groups/${product_id}/availability?${params.toString()}`;

    console.log("BOOQABLE AVAILABILITY URL:", url);

    const response = await fetch(url);
    const text = await response.text();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: "Erreur API Booqable disponibilité",
        raw: text,
      });
    }

    const data = JSON.parse(text);

    res.json({
      success: true,
      available: data.available ?? null,
      availability: data,
    });
  } catch (error) {
    console.log("BOOQABLE AVAILABILITY ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Erreur serveur",
      error: error.message,
    });
  }
});

/*
ORDERS (temporaire)
*/
router.get("/orders", (req, res) => {
  res.json({
    success: true,
    message: "Route orders prête",
  });
});

/*
ORDER DETAIL (temporaire)
*/
router.get("/orders/:id", (req, res) => {
  res.json({
    success: true,
    id: req.params.id,
  });
});

export default router;