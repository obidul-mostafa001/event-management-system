import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Btn, CATS, CloseBtn, Field, Modal, cx, hm } from "./ui";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;
const BLANK = {
  title: "", description: "", category: "Workshop", date: "", time: "10:00", venue: "",
  registration_fee: 0, capacity: 100, registration_deadline: "",
};

export default function EventForm({ editing, venues, busy, onClose, onSubmit }) {
  const [d, setD] = useState(() => editing ? {
    title: editing.title, description: editing.description, category: editing.category, date: editing.date,
    time: hm(editing.time), venue: editing.venue, registration_fee: editing.registration_fee ?? 0,
    capacity: editing.capacity, registration_deadline: editing.registration_deadline,
  } : BLANK);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(editing?.cover_image_url || null);
  const [imgErr, setImgErr] = useState("");
  const [over, setOver] = useState(false);

  // free the temporary preview URL when it is replaced or the form closes
  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  const choose = (f) => {
    if (!f) return;
    if (!TYPES.includes(f.type)) return setImgErr("Please use a JPG, PNG or WebP image.");
    if (f.size > MAX_MB * 1024 * 1024) return setImgErr(`That image is too large. The maximum size is ${MAX_MB} MB.`);
    setImgErr(""); setFile(f); setPreview(URL.createObjectURL(f));
  };
  const remove = () => { setFile(null); setPreview(null); };
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!file && !preview) return setImgErr("A cover image is required. Please upload one before saving.");
    onSubmit({ ...d, cover: file });
  };
  const input = <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { choose(e.target.files[0]); e.target.value = ""; }} />;

  return (
    <Modal onClose={onClose} panel="max-w-xl">
      <form onSubmit={submit} className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-xl font-extrabold">{editing ? "Edit event" : "Publish new event"}</h4>
          <CloseBtn onClick={onClose} />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-mute">Cover image <span className="text-rose-500">*</span></span>
          {preview ? (
            <div className="relative overflow-hidden rounded-2xl border border-line bg-sunken">
              <img src={preview} alt="Cover preview" className="h-48 w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-black/70 to-transparent p-3">
                <label className="cursor-pointer rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-900">Change{input}</label>
                <button type="button" onClick={remove} className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white">Remove</button>
              </div>
            </div>
          ) : (
            <label
              onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); choose(e.dataTransfer.files[0]); }}
              className={cx("flex h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-center transition",
                over ? "border-brand bg-brand/5" : imgErr ? "border-rose-500/60" : "border-line hover:border-brand")}
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/10 text-brand"><Plus className="h-5 w-5" /></span>
              <span className="text-sm font-semibold">Click to upload or drag and drop</span>
              <span className="text-xs text-mute">JPG, PNG or WebP, up to {MAX_MB} MB</span>
              {input}
            </label>
          )}
          {imgErr && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-500">{imgErr}</p>}
        </div>

        <Field label="Event title" required placeholder="e.g. Intro to Machine Learning" value={d.title} onChange={set("title")} />
        <Field label="Description" rows={3} required placeholder="What should attendees know?" value={d.description} onChange={set("description")} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category" value={d.category} onChange={set("category")} options={CATS.slice(1).map((c) => <option key={c}>{c}</option>)} />
          <Field label="Venue" required value={d.venue} onChange={set("venue")}
            options={<><option value="">Select venue</option>{venues.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.capacity})</option>)}</>} />
          <Field label="Date" required type="date" value={d.date} onChange={set("date")} />
          <Field label="Start time" required type="time" value={d.time} onChange={set("time")} />
          <Field label="Registration fee (৳)" required type="number" min="0" step="1" value={d.registration_fee} onChange={set("registration_fee")} />
          <Field label="Maximum participants" required type="number" min="1" value={d.capacity} onChange={set("capacity")} />
        </div>
        <Field label="Registration deadline" required type="date" value={d.registration_deadline} onChange={set("registration_deadline")} />
        <Btn type="submit" disabled={busy} className="w-full py-3">{busy ? "Saving…" : editing ? "Save changes" : "Publish event"}</Btn>
      </form>
    </Modal>
  );
}
