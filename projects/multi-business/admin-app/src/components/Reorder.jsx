import { useState } from "react";
import { doc, writeBatch } from "firebase/firestore";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { db } from "../firebase";
import { useSite } from "../lib/site";
import { Sheet, Spinner, friendlyError, buzz } from "./ui";

function Row({ item, number, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`card flex items-center gap-3 p-2.5 ${
        isDragging ? "relative z-10 shadow-xl ring-2 ring-brand-dark" : ""
      }`}
    >
      <span className="w-5 shrink-0 text-center text-xs font-semibold text-ink/65">
        {number}
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-3">{children}</div>
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label="Drag to move"
        style={{ touchAction: "none" }}
        className="flex h-12 w-12 shrink-0 cursor-grab items-center justify-center rounded-lg bg-mist text-brand-dark active:cursor-grabbing"
      >
        <GripVertical className="h-6 w-6" />
      </button>
    </li>
  );
}

/**
 * Drag and drop order screen.
 * collectionName: "products" | "gallery" | "restorations"
 * renderItem(item): what to show inside each row (left of the handle)
 */
export default function ReorderSheet({
  title,
  collectionName,
  items,
  renderItem,
  onClose,
  notify,
}) {
  const { siteId } = useSite();
  const [list, setList] = useState(items);
  const [busy, setBusy] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const changed = list.some((x, i) => x.id !== items[i]?.id);

  const onDragEnd = ({ active, over }) => {
    buzz(10);
    if (!over || active.id === over.id) return;
    setList((l) => {
      const from = l.findIndex((x) => x.id === active.id);
      const to = l.findIndex((x) => x.id === over.id);
      return arrayMove(l, from, to);
    });
  };

  const save = async () => {
    setBusy(true);
    try {
      const moved = list
        .map((x, i) => ({ id: x.id, order: i + 1, was: items.indexOf(x) }))
        .filter(
          (x) => x.was !== x.order - 1 || items[x.order - 1]?.id !== x.id,
        );
      for (let i = 0; i < moved.length; i += 400) {
        const batch = writeBatch(db);
        moved.slice(i, i + 400).forEach((x) =>
          batch.update(doc(db, "sites", siteId, collectionName, x.id), {
            order: x.order,
          }),
        );
        await batch.commit();
      }
      notify("Order saved. It is now on your website.");
      onClose();
    } catch (e) {
      notify(friendlyError(e), "error");
      setBusy(false);
    }
  };

  return (
    <Sheet
      title={title}
      onClose={busy ? () => {} : onClose}
      footer={
        <button
          type="button"
          onClick={save}
          disabled={busy || !changed}
          className="btn-primary w-full"
        >
          {busy ? <Spinner /> : changed ? "Save order" : "Nothing moved yet"}
        </button>
      }
    >
      <p className="mb-3 rounded-xl bg-mist px-3 py-2.5 text-sm text-ink/80">
        <b>Drag and drop:</b> hold the handle on the right of a row and move it
        up or down. The first one shows first on your website. Then tap{" "}
        <b>Save order</b>.
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={() => buzz(12)}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={list.map((x) => x.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="space-y-2">
            {list.map((x, i) => (
              <Row key={x.id} item={x} number={i + 1}>
                {renderItem(x)}
              </Row>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </Sheet>
  );
}
