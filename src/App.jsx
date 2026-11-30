/* =========================================================
   APP — the whole page layout, from top to bottom.
   Each section is in src/sections/, and smaller parts are in src/components/.
   ========================================================= */
import { useEffect } from "react";
import { useShop } from "./context/ShopContext.jsx";
import { useReveal } from "./hooks/useReveal.js";
import { useAnchorScroll } from "./hooks/useAnchorScroll.js";

import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import SearchPanel from "./components/SearchPanel.jsx";
import BagDrawer from "./components/BagDrawer.jsx";
import AuthDialog from "./components/AuthDialog.jsx";
import InfoDialog from "./components/InfoDialog.jsx";
import QuickView from "./components/QuickView.jsx";
import Toast from "./components/Toast.jsx";

import Hero from "./sections/Hero.jsx";
import Categories from "./sections/Categories.jsx";
import Shop from "./sections/Shop.jsx";
import FittingRoom from "./sections/fit/FittingRoom.jsx";
import Lookbook from "./sections/Lookbook.jsx";
import Why from "./sections/Why.jsx";
import Contact from "./sections/Contact.jsx";

export default function App() {
  const { closeSearch, setBagOpen } = useShop();
  useReveal();

  // Esc: close the search and bag
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      closeSearch();
      setBagOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeSearch, setBagOpen]);

  useAnchorScroll();

  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Categories />
        <Shop />
        <FittingRoom />
        <Lookbook />
        <Why />
        <Contact />
      </main>
      <Footer />

      <SearchPanel />
      <BagDrawer />
      <AuthDialog />
      <InfoDialog />
      <QuickView />
      <Toast />
    </>
  );
}
