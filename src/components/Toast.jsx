import { useShop } from "../context/ShopContext.jsx";

export default function Toast() {
  const { toastState } = useShop();
  return (
    <div className={`toast${toastState.on ? " is-on" : ""}`} role="status">
      {toastState.message}
    </div>
  );
}
