import express from "express";

const router = express.Router();

const COMPANY_SLUG = process.env.BOOQABLE_COMPANY_SLUG;
const API_KEY = process.env.BOOQABLE_API_KEY;
const BASE_URL = `https://${COMPANY_SLUG}.booqable.com/api/1`;

async function booqableFetch(path) {
  const url = `${BASE_URL}${path}${path.includes("?") ? "&" : "?"}api_key=${API_KEY}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`Booqable ${response.status} - ${text}`);
  }

  return JSON.parse(text);
}

router.get("/products", async (req, res) => {
  try {
    let page = 1;
    const per = 100;
    let allProductGroups = [];
    let keepGoing = true;
    let allTags = [];

    while (keepGoing) {
      const result = await booqableFetch(`/product_groups?page=${page}&per=${per}`);

      const pageGroups = Array.isArray(result.product_groups)
        ? result.product_groups
        : [];

      allProductGroups = [...allProductGroups, ...pageGroups];

      const pageTags =
        result?.meta?.facets?.tag_list?.terms?.map((t) => t.term) || [];

      allTags = [...allTags, ...pageTags];

      if (pageGroups.length < per) {
        keepGoing = false;
      } else {
        page += 1;
      }
    }

    const uniqueTags = [...new Set(allTags)].filter(Boolean);

    const products = allProductGroups
      .filter((item) => item.archived !== true && item.show_in_store !== false)
      .map((item) => ({
        id: item.id,
        name: item.name || "Sans nom",
        description: item.description || "",
        photo_url: item.photo_url || null,
        price: typeof item.base_price_as_decimal === "number"
          ? item.base_price_as_decimal
          : typeof item.base_price_in_cents === "number"
          ? item.base_price_in_cents / 100
          : 0,
        price_period: item.price_period || "day",
        tags: Array.isArray(item.tags) ? item.tags : [],
        stock_count: item.stock_count || 0,
        products_count: item.products_count || 0,
        slug: item.slug || "",
      }));

    res.json({
      success: true,
      categories: uniqueTags,
      products,
      total: products.length,
    });
  } catch (error) {
    console.log("BOOQABLE PRODUCT_GROUPS ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: "Impossible de charger les produits Booqable",
      error: error.message,
    });
  }
});

export default router;