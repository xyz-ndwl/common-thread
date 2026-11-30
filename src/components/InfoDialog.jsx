import { PRODUCTS, peso } from "../data/products.js";
import { FREE_SHIP, REGIONS } from "../lib/checkout.js";
import { useShop } from "../context/ShopContext.jsx";
import Modal from "./Modal.jsx";

function SizeRows({ category, cols }) {
  return PRODUCTS.filter((p) => p.category === category && Object.keys(p.sizes).length > 1).map((p) => (
    <tr key={p.id}>
      <th scope="row">{p.name}</th>
      {Object.entries(p.sizes).map(([size, m]) => (
        <td key={size}><b>{size}</b> {cols.map((c) => m[c]).join(" / ")}</td>
      ))}
    </tr>
  ));
}

// Content of each info dialog (opened from the footer: Shipping, Size Guide, FAQ)
const INFO = {
  shipping: {
    title: "Shipping & Returns",
    body: () => (
      <>
        <h3>Shipping</h3>
        <p>Free shipping nationwide on orders of {peso(FREE_SHIP)} or more. Below that, the fee depends on your region:</p>
        <div className="table-wrap"><table><tbody>
          {REGIONS.map((r) => <tr key={r.key}><th scope="row">{r.label}</th><td>{peso(r.fee)}</td><td>{r.days[0]}–{r.days[1]} working days</td></tr>)}
        </tbody></table></div>
        <h3>Returns</h3>
        <p>Changed your mind or got the wrong size? Return unworn pieces with tags within 30 days for a refund or exchange.</p>
      </>
    ),
  },
  sizes: {
    title: "Size Guide",
    body: (close) => (
      <>
        <p>All measurements in cm. Use the <a href="#fit" onClick={close}>Fitting Room</a> to see your best size.</p>
        <h3>Tops <small>chest (pit to pit) / length</small></h3>
        <div className="table-wrap"><table><tbody><SizeRows category="top" cols={["chest", "length"]} /></tbody></table></div>
        <h3>Bottoms <small>waist / hip / outseam</small></h3>
        <div className="table-wrap"><table><tbody><SizeRows category="bottom" cols={["waist", "hip", "length"]} /></tbody></table></div>
        <h3>Outerwear <small>chest (pit to pit) / length</small></h3>
        <div className="table-wrap"><table><tbody><SizeRows category="outerwear" cols={["chest", "length"]} /></tbody></table></div>
      </>
    ),
  },
  faq: {
    title: "FAQ",
    body: () => (
      <>
        <details open><summary>How accurate are the suggested sizes?</summary><p>It compares your height, weight and bust or chest with each garment's real size chart, so it's a strong guide to how a piece will sit. Fabric drape can still vary a little.</p></details>
        <details><summary>Can I exchange a size?</summary><p>Yes. Exchanges are free within 30 days for unworn pieces with tags.</p></details>
        <details><summary>What payment methods do you accept?</summary><p>E-wallets. This is a demo store, so nothing is charged.</p></details>
        <details><summary>How do I care for my pieces?</summary><p>Wash cold inside out and hang dry to keep the shape and colour.</p></details>
      </>
    ),
  },
};

export default function InfoDialog() {
  const { infoKey, closeInfo } = useShop();
  const info = INFO[infoKey];
  return (
    <Modal open={!!info} onClose={closeInfo} title={info?.title || ""}>
      {info?.body(closeInfo)}
    </Modal>
  );
}
