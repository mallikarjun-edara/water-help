// Product catalog — sizes offered to distributors.
// Kept in one place so the order grid, checkout and API validation stay in sync.
export const PRODUCTS = [
  { id: "200ml", size: "200ml", img: "/sunrich.png" },
  { id: "500ml", size: "500ml", img: "/sunrich.png" },
  { id: "1L_SCR", size: "1 Liter SCR", img: "/sunrich.png" },
  { id: "1L", size: "1 Liter", img: "/sunrich.png" },
];

export const VALID_SIZES = PRODUCTS.map((p) => p.id);
