import Measurements from "./Measurements.jsx";
import Stage from "./Stage.jsx";
import PiecePanel from "./PiecePanel.jsx";

export default function SizeFinder() {
  return (
    <section className="fit" id="fit">
      <div className="fit-inner">
        <div className="section-head">
          <div className="sec-title">
            <p className="sec-eyebrow">See it in 3D</p>
            <h2>Find your size</h2>
          </div>
          <ol className="fit-steps" aria-label="How it works">
            <li><b>01</b> Pick a piece</li>
            <li><b>02</b> See it in 3D</li>
            <li><b>03</b> Get your size</li>
          </ol>
        </div>

        <div className="fit-layout">
          <Measurements />
          <Stage />
          <PiecePanel />
        </div>
      </div>
    </section>
  );
}
