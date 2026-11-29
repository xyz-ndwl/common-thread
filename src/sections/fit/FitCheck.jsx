import BodyPanel from "./BodyPanel.jsx";
import Stage from "./Stage.jsx";
import PiecePanel from "./PiecePanel.jsx";

export default function FitCheck() {
  return (
    <section className="fit" id="fit">
      <div className="fit-inner">
        <div className="section-head">
          <div className="sec-title">
            <p className="sec-eyebrow">Try before you buy</p>
            <h2>Your Fit Check</h2>
          </div>
          <ol className="fit-steps" aria-label="How it works">
            <li><b>01</b> Set your body</li>
            <li><b>02</b> Pick a piece</li>
            <li><b>03</b> Pass the check</li>
          </ol>
        </div>

        <div className="fit-layout">
          <BodyPanel />
          <Stage />
          <PiecePanel />
        </div>
      </div>
    </section>
  );
}
