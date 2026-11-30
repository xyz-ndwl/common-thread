/* =========================================================
   FITTING ROOM — one full dark studio.
   Left panel: title, Women / Men and looks (LookPicker). Center: 3D (Stage).
   Right panel, same size as the left: pieces, sizes and total (OutfitPanel).
   Measurements are entered above The Shop (SizeBar).
   ========================================================= */
import { useFit } from "../../context/FitContext.jsx";
import Stage from "./Stage.jsx";
import LookPicker from "./LookPicker.jsx";
import OutfitPanel from "./OutfitPanel.jsx";

const FITS = [["fem", "Women"], ["masc", "Men"]];

export default function FittingRoom() {
  const { body, setBody } = useFit();
  return (
    <section className="fr" id="fit">
      <div className="fr-panel fr-left">
        <header className="fr-head">
          <h2>Fitting room</h2>
          <div className="fr-fit" role="group" aria-label="Fit">
            {FITS.map(([key, label]) => (
              <button key={key} type="button" className={body.type === key ? "is-on" : undefined} aria-pressed={body.type === key} onClick={() => setBody("type", key)}>{label}</button>
            ))}
          </div>
        </header>
        <LookPicker />
      </div>
      <Stage />
      <OutfitPanel />
    </section>
  );
}
