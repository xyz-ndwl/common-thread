/* =========================================================
   CHECKOUT — shipping by region, form checks and the demo order number.
   Nothing here is sent or saved: this is a demo store.
   ========================================================= */
export const FREE_SHIP = 2500; // free shipping at this subtotal or more

// `days`: working days, earliest and latest
export const REGIONS = [
  { key: "ncr", label: "Metro Manila", fee: 80, days: [2, 3] },
  { key: "luzon", label: "Luzon", fee: 120, days: [3, 5] },
  { key: "visayas", label: "Visayas", fee: 150, days: [4, 7] },
  { key: "mindanao", label: "Mindanao", fee: 170, days: [4, 7] },
];
const regionOf = (key) => REGIONS.find((r) => r.key === key);

export const PAYMENT = "E-wallet";

// Field labels, in the order they are checked
export const REQUIRED = [
  ["email", "email"],
  ["first", "first name"],
  ["last", "last name"],
  ["address", "address"],
  ["region", "region"],
  ["phone", "phone number"],
];
export const EMPTY = { email: "", first: "", last: "", address: "", region: "", phone: "", postal: "", notes: "" };

// Shipping fee, or null while no region is selected
export function shippingFee(region, subtotal) {
  const r = regionOf(region);
  if (!r) return null;
  return subtotal >= FREE_SHIP ? 0 : r.fee;
}

// { field: message } for every field that needs fixing
export function checkDetails(form) {
  const errors = {};
  for (const [key, label] of REQUIRED) if (!String(form[key] || "").trim()) errors[key] = key === "region" ? "Select a region." : `Enter your ${label}.`;
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email.";
  if (!errors.phone && form.phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a valid phone number.";
  return errors;
}

// Demo order number, e.g. CT-261201-4821
export function orderNumber(date = new Date(), rand = Math.random()) {
  const two = (n) => String(n).padStart(2, "0");
  return `CT-${two(date.getFullYear() % 100)}${two(date.getMonth() + 1)}${two(date.getDate())}-${String(Math.floor(rand * 9000) + 1000)}`;
}

// Estimated arrival, counting working days only, e.g. "Dec 3 – Dec 4"
export function arrival(region, from = new Date()) {
  const r = regionOf(region);
  if (!r) return "";
  const add = (days) => {
    const t = new Date(from);
    while (days > 0) {
      t.setDate(t.getDate() + 1);
      if (t.getDay() % 6) days -= 1; // skip Saturday and Sunday
    }
    return t.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  return `${add(r.days[0])} – ${add(r.days[1])}`;
}
export const regionLabel = (key) => regionOf(key)?.label || "";
