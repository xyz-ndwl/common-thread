// Tests for the fit engine and product data. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { estimate, easeFor, recommend, verdict } from "../src/lib/fit.js";
import { EMPTY, FREE_SHIP, REGIONS, arrival, checkDetails, orderNumber, shippingFee } from "../src/lib/checkout.js";
import { PRODUCTS, SHOP_TABS, OUTFITS, inTab, findProduct, outfitWith } from "../src/data/products.js";

const body = (type, height, weight) => ({ type, height, weight, ...estimate(type, height, weight) });
const ORDER = ["S", "M", "L", "XL"];

test("estimate: heavier means larger chest, waist and hips", () => {
  const light = estimate("masc", 175, 60);
  const heavy = estimate("masc", 175, 90);
  for (const k of ["chest", "waist", "hips"]) assert.ok(heavy[k] > light[k], k);
});

test("estimate: Women and Men differ at the same height and weight", () => {
  assert.notDeepEqual(estimate("fem", 165, 60), estimate("masc", 165, 60));
});

test("easeFor: tops at the chest, bottoms at the hips", () => {
  const b = body("masc", 175, 70);
  const tee = findProduct("boxy-tee");
  const jeans = findProduct("wide-jeans");
  assert.equal(easeFor(tee, "M", b), tee.sizes.M.chest * 2 - b.chest);
  assert.equal(easeFor(jeans, "M", b), jeans.sizes.M.hip - b.hips);
});

test("recommend: always a valid size across a wide range of bodies", () => {
  for (const p of PRODUCTS)
    for (const type of ["fem", "masc"])
      for (let h = 145; h <= 200; h += 11)
        for (let w = 40; w <= 130; w += 15)
          assert.ok(ORDER.includes(recommend(p, body(type, h, w))), `${p.id} ${type} ${h}/${w}`);
});

test("recommend: size never gets smaller as weight goes up", () => {
  for (const p of PRODUCTS)
    for (const type of ["fem", "masc"]) {
      let prev = -1;
      for (let w = 45; w <= 120; w += 5) {
        const i = ORDER.indexOf(recommend(p, body(type, 172, w)));
        assert.ok(i >= prev, `${p.id} ${type} ${w}kg: ${ORDER[i]} after ${ORDER[prev]}`);
        prev = i;
      }
    }
});

test("verdict: a tight size says to size up, except the largest", () => {
  const p = findProduct("raglan-tee");
  const big = body("masc", 185, 120);
  const v = verdict(p, "S", big);
  assert.equal(v.key, "tight");
  assert.match(v.note, /one size up/);
  assert.match(verdict(p, "XL", big).note, /largest size|cm of room/);
  assert.doesNotMatch(verdict(p, "XL", big).note, /one size up/);
});

test("verdict: shorts have no ankle note", () => {
  const v = verdict(findProduct("denim-jorts"), "M", body("masc", 175, 70));
  assert.match(v.note, /below the knee/);
  assert.doesNotMatch(v.note, /ankle|floor/);
});

test("products: data is complete and every photo and 3D file exists", () => {
  const ids = new Set();
  for (const p of PRODUCTS) {
    assert.ok(!ids.has(p.id), `duplicate id ${p.id}`);
    ids.add(p.id);
    assert.ok(["top", "bottom", "outerwear"].includes(p.category), p.id);
    assert.deepEqual(Object.keys(p.sizes), ORDER, p.id);
    assert.ok(p.price > 0 && p.idealEase > 0 && p.features.length, p.id);
    for (const c of p.colors) {
      for (const src of [c.photo, c.small]) assert.ok(existsSync(`public/${src}`), `missing ${src}`);
      if (c.model3d) for (const glb of Object.values(c.model3d)) assert.ok(existsSync(`public/${glb}`), `missing ${glb}`);
    }
  }
});

test("shop tabs: every product is in All and in its own category", () => {
  const count = (k) => PRODUCTS.filter((p) => inTab(p, k)).length;
  assert.equal(count("all"), PRODUCTS.length);
  assert.equal(count("top") + count("bottom") + count("outerwear"), PRODUCTS.length);
  assert.equal(count("new"), PRODUCTS.filter((p) => p.isNew).length);
  assert.equal(SHOP_TABS.length, 5);
});

test("outfits: each look has one top or outerwear and one bottom in real colors", () => {
  const ids = new Set();
  for (const o of OUTFITS) {
    assert.ok(!ids.has(o.id), `duplicate look ${o.id}`);
    ids.add(o.id);
    // every fit listed in `fits` has a real .glb file
    for (const fit of o.fits) {
      const file = o.model3d[fit];
      assert.ok(file.endsWith(`${o.id}-${fit === "fem" ? "women" : "men"}.glb`), `${o.id} ${fit}`);
      assert.ok(existsSync(`public/${file}`), `missing ${file}`);
    }
    const cats = o.pieces.map((x) => {
      const p = findProduct(x.id);
      assert.ok(p, `${o.id}: no product ${x.id}`);
      assert.ok(p.colors.some((c) => c.name === x.color), `${o.id}: ${x.id} has no color ${x.color}`);
      return p.category;
    });
    assert.equal(cats.filter((c) => c === "bottom").length, 1, `${o.id}: needs exactly one bottom`);
    assert.equal(cats.filter((c) => c !== "bottom").length, 1, `${o.id}: needs exactly one top or outerwear`);
  }
});

test("outfitWith: finds the look of every product in an outfit", () => {
  for (const o of OUTFITS) for (const x of o.pieces) assert.ok(outfitWith(x.id, x.color), `${x.id} ${x.color}`);
  assert.equal(outfitWith("boxy-tee", "Black"), null);
});

test("shipping: depends on the region, and is free from the free-shipping amount", () => {
  assert.equal(shippingFee("", 1000), null);
  for (const r of REGIONS) {
    assert.equal(shippingFee(r.key, FREE_SHIP - 1), r.fee);
    assert.equal(shippingFee(r.key, FREE_SHIP), 0);
  }
});

test("checkout details: blank and wrong fields are reported, good ones pass", () => {
  const ok = { ...EMPTY, email: "jamie@example.com", first: "Jamie", last: "Cruz", address: "123 Sample Street", region: "ncr", phone: "0917 000 0000" };
  assert.deepEqual(checkDetails(ok), {});
  assert.deepEqual(Object.keys(checkDetails(EMPTY)), ["email", "first", "last", "address", "region", "phone"]);
  assert.match(checkDetails({ ...ok, email: "jamie@" }).email, /valid email/);
  assert.match(checkDetails({ ...ok, phone: "12" }).phone, /valid phone/);
});

test("order number: date and four digits", () => {
  assert.equal(orderNumber(new Date(2026, 11, 1), 0), "CT-261201-1000");
  assert.match(orderNumber(), /^CT-\d{6}-\d{4}$/);
});

test("arrival: counts working days and skips weekends", () => {
  const friday = new Date(2026, 11, 4);
  assert.equal(arrival("ncr", friday), "Dec 8 – Dec 9");
  assert.equal(arrival("mindanao", friday), "Dec 10 – Dec 15");
});
