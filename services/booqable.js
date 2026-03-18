const BOOQABLE_BASE_URL = `https://${process.env.BOOQABLE_COMPANY_SLUG}.booqable.com/api/4`;

export async function booqableFetch(path) {
  const response = await fetch(`${BOOQABLE_BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${process.env.BOOQABLE_API_TOKEN}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Booqable ${response.status}: ${text}`);
  }

  return response.json();
}