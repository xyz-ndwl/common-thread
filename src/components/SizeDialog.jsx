import { useFit } from "../context/FitContext.jsx";
import Modal from "./Modal.jsx";
import SizeForm, { sizeSummary } from "./SizeForm.jsx";

export default function SizeDialog() {
  const { body, measures, sizeDialog, closeSizeDialog, clearBody } = useFit();
  return (
    <Modal open={sizeDialog} onClose={closeSizeDialog} title="Your size" className="info size-dialog">
      <p className="sd-lede">We use this to show the size that fits you on every piece and in the Fitting Room.</p>
      <SizeForm className="sd-form" />
      <p className="sd-status">
        {measures
          ? <>Saved as <b>{sizeSummary(body, measures)}</b>{measures.bustEstimated && <> · chest about {measures.estChest} cm</>}</>
          : "Height and weight needed. Bust / chest is optional."}
      </p>
      <div className="sd-actions">
        <button type="button" className="text-btn" onClick={clearBody}>Clear</button>
        <button type="button" className="btn btn-solid" onClick={closeSizeDialog}>{measures ? "Done" : "Close"}</button>
      </div>
    </Modal>
  );
}
