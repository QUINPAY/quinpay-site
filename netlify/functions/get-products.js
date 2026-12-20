const { getStore } = require("@netlify/blobs");
function getQuinpayStore() {
  const siteID = process.env.BLOBS_SITE_ID;
  const token = process.env.BLOBS_TOKEN;
  if (siteID && token) return getStore({ name: "quinpay", siteID, token });
  return getStore("quinpay");
}
const seed = require("./products-seed.json");

// Cambios guardados en el admin ANTES de esta fecha se ignoran (actualización de stock del 20/12/2026).
const RESET_AT = Date.parse("2026-12-20T16:00:00Z");

exports.handler = async function () {
  try {
    const store = getQuinpayStore();
    let overrides = {};
    try {
      const raw = await store.get("overrides", { type: "json" });
      if (raw) overrides = raw;
    } catch (e) {
      // no overrides saved yet, that's fine
    }

    const products = seed.map((p) => {
      const raw0 = overrides[p.id] || {};
      const o = (raw0.at && raw0.at > RESET_AT) ? raw0 : {};
      const stock = typeof o.stock === "number" ? o.stock : p.stock;
      return {
        ...p,
        price: typeof o.price === "number" ? o.price : p.price,
        stock: stock,
        in_stock: stock > 0,
      };
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(products),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
