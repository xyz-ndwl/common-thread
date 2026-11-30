import Measurements from "./Measurements.jsx";
import Stage from "./Stage.jsx";
import OutfitPanel from "./OutfitPanel.jsx";

export default function SizeFinder() {
  return (
    <section className="fit" id="fit">
      <div className="fit-inner">
        <div className="section-head">
          <div className="sec-title">
            <p className="sec-eyebrow">Try it on in 3D</p>
            <h2>Fitting room</h2>
          </div>
          <ol className="fit-steps" aria-label="How it works">
            <li><b>01</b> Enter your size</li>
            <li><b>02</b> Pick a look</li>
            <li><b>03</b> Try it on in 3D</li>
          </ol>
        </div>

        <div className="fit-layout">
          <Measurements />
          <Stage />
          <OutfitPanel />
        </div>
      </div>
    </section>
  );
}
