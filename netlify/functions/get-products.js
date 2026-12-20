const { getQuinpayStore } = require("./lib/store");
const seed = require("../../data/products-seed.json");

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
      return {
        ...p,
        price: typeof o.price === "number" ? o.price : p.price,
        in_stock: typeof o.in_stock === "boolean" ? o.in_stock : p.in_stock,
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
