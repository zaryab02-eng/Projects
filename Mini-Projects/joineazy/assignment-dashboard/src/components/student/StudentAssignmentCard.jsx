import { useState } from "react";
import { useApp } from "../../context/useApp";
import AssignmentDetails from "../common/AssignmentDetails";
import StatusBadge from "../common/StatusBadge";
import Modal from "../common/Modal";
import { isDriveUrl } from "../../utils/validation";

export default function StudentAssignmentCard({ assignment: a }) {
  const { user, dispatch } = useApp();
  const submission = a.submissions[user.id];
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  function close() {
    setConfirming(false);
    setError("");
  }
  function confirm(e) {
    e.preventDefault();
    const url = new FormData(e.currentTarget).get("url").trim();
    if (url && !isDriveUrl(url))
      return setError(
        "Enter an HTTPS Google Drive or Docs link, or leave this blank.",
      );
    dispatch({
      type: "submit",
      id: a.id,
      timestamp: new Date().toISOString(),
      url,
    });
    close();
  }
  return (
    <article className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 p-5 sm:p-6">
      <AssignmentDetails assignment={a} complete={!!submission} />
      <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
        <StatusBadge submission={submission} />
        {submission?.url && (
          <a
            className="link"
            href={submission.url}
            target="_blank"
            rel="noreferrer"
          >
            View my work
          </a>
        )}
        {!submission && (
          <button className="btn primary" onClick={() => setConfirming(true)}>
            Yes, I have submitted
          </button>
        )}
      </div>
      {confirming && (
        <Modal title="Confirm submission" onClose={close}>
          <p>
            Have you uploaded your work for <strong>{a.title}</strong> to Drive?
            You can’t undo this confirmation.
          </p>
          <form onSubmit={confirm} className="mt-5">
            <label className="grid gap-2 text-sm">
              Link to your work (optional)
              <input
                name="url"
                type="url"
                placeholder="https://drive.google.com/…"
              />
            </label>
            {error && (
              <p role="alert" className="text-red-700 text-sm mt-2">
                {error}
              </p>
            )}
            <div className="mt-6 flex gap-2 justify-end">
              <button type="button" className="btn" onClick={close}>
                Cancel
              </button>
              <button className="btn primary">Confirm submission</button>
            </div>
          </form>
        </Modal>
      )}
    </article>
  );
}
