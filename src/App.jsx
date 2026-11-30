import { useEffect } from "react";
import { useShop } from "./context/ShopContext.jsx";
import { useReveal } from "./hooks/useReveal.js";

import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import SearchPanel from "./components/SearchPanel.jsx";
import BagDrawer from "./components/BagDrawer.jsx";
import AuthDialog from "./components/AuthDialog.jsx";
import InfoDialog from "./components/InfoDialog.jsx";
import QuickView from "./components/QuickView.jsx";
import SizeDialog from "./components/SizeDialog.jsx";
import Toast from "./components/Toast.jsx";

import Hero from "./sections/Hero.jsx";
import Categories from "./sections/Categories.jsx";
import Shop from "./sections/Shop.jsx";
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

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = a.getAttribute("href").slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
      landOn(target);
    };
    const landOn = (target) => {
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      let lastY = -1, still = 0, tries = 0;
      const stop = () => { clearInterval(timer); USER_EVENTS.forEach((ev) => window.removeEventListener(ev, stop)); };
      const USER_EVENTS = ["wheel", "touchstart", "keydown", "mousedown"];
      const timer = setInterval(() => {
        tries += 1;
        still = Math.abs(window.scrollY - lastY) < 1 ? still + 1 : 0;
        lastY = window.scrollY;
        if (still < 3 && tries < 30) return;
        stop();
        const off = target.getBoundingClientRect().top - (pad + margin);
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        if (Math.abs(off) > 4 && !atBottom) window.scrollTo({ top: window.scrollY + off, behavior: "instant" });
      }, 100);
      USER_EVENTS.forEach((ev) => window.addEventListener(ev, stop, { passive: true }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Categories />
        <Shop />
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
      <QuickView />
      <SizeDialog />
      <Toast />
    </>
  );
}
