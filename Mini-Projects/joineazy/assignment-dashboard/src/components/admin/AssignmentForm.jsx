import { useState } from "react";
import { useApp } from "../../context/useApp";
import { students } from "../../data/seedData";
import { isDriveUrl } from "../../utils/validation";
import Modal from "../common/Modal";

export default function AssignmentForm({ assignment, onClose }) {
  const { dispatch } = useApp();
  const [ids, setIds] = useState(assignment?.studentIds ?? []);
  const [error, setError] = useState("");
  const all = ids.length === students.length;
  function save(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const fields = Object.fromEntries(
      [...data].map(([key, value]) => [key, value.trim()]),
    );
    if (!fields.title || !fields.description)
      return setError("Enter a title and description.");
    if (!isDriveUrl(fields.driveLink))
      return setError(
        "Use an HTTPS link from drive.google.com or docs.google.com.",
      );
    if (!ids.length) return setError("Choose at least one student.");
    dispatch({
      type: assignment ? "edit" : "create",
      id: assignment?.id ?? crypto.randomUUID?.() ?? String(Date.now()),
      fields: { ...fields, studentIds: ids },
    });
    onClose();
  }
  return (
    <Modal
      title={assignment ? "Edit assignment" : "New assignment"}
      onClose={onClose}
    >
      <form onSubmit={save} className="grid gap-4 text-sm">
        <label className="grid gap-1">
          Title
          <input required name="title" defaultValue={assignment?.title} />
        </label>
        <label className="grid gap-1">
          Description
          <textarea
            required
            rows={3}
            name="description"
            defaultValue={assignment?.description}
          />
        </label>
        <label className="grid gap-1">
          Due date
          <input
            required
            type="date"
            name="dueDate"
            defaultValue={assignment?.dueDate}
          />
        </label>
        <label className="grid gap-1">
          Drive link
          <input
            required
            type="url"
            name="driveLink"
            placeholder="https://drive.google.com/…"
            defaultValue={assignment?.driveLink}
          />
        </label>
        <fieldset>
          <legend className="font-medium mb-2">Assign to</legend>
          <div className="flex flex-wrap gap-2">
            <button
              className="link px-2"
              type="button"
              onClick={() => setIds(all ? [] : students.map((s) => s.id))}
            >
              {all ? "Clear all" : "Select all"}
            </button>
            {students.map((s) => (
              <label
                key={s.id}
                className="flex gap-2 items-center rounded-lg p-2 bg-mist cursor-pointer"
              >
                <input
                  className="accent-pine size-4"
                  type="checkbox"
                  checked={ids.includes(s.id)}
                  onChange={(e) =>
                    setIds(
                      e.target.checked
                        ? [...ids, s.id]
                        : ids.filter((id) => id !== s.id),
                    )
                  }
                />
                {s.name}
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary">
            {assignment ? "Save changes" : "Create assignment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
