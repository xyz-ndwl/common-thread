import { useEffect } from "react";
import { useShop } from "./context/ShopContext.jsx";
import { useReveal } from "./hooks/useReveal.js";

import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import SearchPanel from "./components/SearchPanel.jsx";
import BagDrawer from "./components/BagDrawer.jsx";
import AuthDialog from "./components/AuthDialog.jsx";
import InfoDialog from "./components/InfoDialog.jsx";
import Toast from "./components/Toast.jsx";

import Hero from "./sections/Hero.jsx";
import Categories from "./sections/Categories.jsx";
import NewArrivals from "./sections/NewArrivals.jsx";
import SizeFinder from "./sections/fit/SizeFinder.jsx";
import Lookbook from "./sections/Lookbook.jsx";
import Why from "./sections/Why.jsx";
import FinalCta from "./sections/FinalCta.jsx";
import Contact from "./sections/Contact.jsx";

export default function App() {
  const { closeSearch, setBagOpen } = useShop();
  useReveal();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      closeSearch();
      setBagOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeSearch, setBagOpen]);

  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Categories />
        <NewArrivals />
        <SizeFinder />
        <Lookbook />
        <Why />
        <FinalCta />
        <Contact />
      </main>
      <Footer />

      <SearchPanel />
      <BagDrawer />
      <AuthDialog />
      <InfoDialog />
      <Toast />
    </>
  );
}
