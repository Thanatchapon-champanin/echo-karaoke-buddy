import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Play, Plus, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BackendPanel } from "@/components/backend-panel";

export const Route = createFileRoute("/")({
  component: Index,
});

type Gender = "female" | "male";
type Accent = "us" | "usa";

type Line = {
  id: string;
  text: string;
  karaoke: string;
  gender: Gender;
  accent: Accent;
};

const genderColors: Record<Gender, string> = {
  female: "bg-pink-500",
  male: "bg-sky-400",
};

// Split an English word into syllable-like chunks separated by hyphens
function syllabify(word: string): string {
  const w = word.toLowerCase();
  if (w.length <= 3) return w;
  const vowels = "aeiouy";
  const chunks: string[] = [];
  let cur = "";
  let seenVowel = false;
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    const isVowel = vowels.includes(ch);
    cur += ch;
    if (isVowel) seenVowel = true;
    const next = w[i + 1];
    const nextIsVowel = next ? vowels.includes(next) : false;
    // break after a vowel when next starts a new consonant+vowel syllable
    if (seenVowel && !isVowel && next && !nextIsVowel && w[i + 2] && vowels.includes(w[i + 2])) {
      chunks.push(cur);
      cur = "";
      seenVowel = false;
    } else if (seenVowel && isVowel && next && !nextIsVowel && w[i + 2] && vowels.includes(w[i + 2])) {
      // vowel | consonant + vowel
      chunks.push(cur);
      cur = "";
      seenVowel = false;
    }
  }
  if (cur) chunks.push(cur);
  return chunks.filter(Boolean).join("-");
}

// Apply accent-specific spelling tweaks so the karaoke reflects pronunciation
function applyAccent(word: string, accent: Accent): string {
  let w = word.toLowerCase();
  // shared simplifications
  w = w.replace(/tion\b/g, "shun").replace(/sion\b/g, "zhun");
  w = w.replace(/ph/g, "f").replace(/wr/g, "r").replace(/kn/g, "n");
  w = w.replace(/gh\b/g, "").replace(/igh/g, "ai");
  w = w.replace(/ck/g, "k").replace(/qu/g, "kw");
  w = w.replace(/ee/g, "ee").replace(/oo/g, "oo");

  if (accent === "usa") {
    // exaggerated rhotic American
    w = w.replace(/er\b/g, "urr").replace(/or\b/g, "orr").replace(/ar\b/g, "arr");
    w = w.replace(/ar/g, "arr").replace(/water/g, "wadurr");
    w = w.replace(/tt/g, "dd").replace(/t([aeiou])/g, "d$1");
    w = w.replace(/a([^aeiou]|$)/g, "ae$1");
  } else {
    // standard US — softer
    w = w.replace(/er\b/g, "er").replace(/or\b/g, "or").replace(/ar\b/g, "ar");
    w = w.replace(/o([^aeiou]|$)/g, "ah$1");
  }
  return w;
}

function toKaraoke(input: string, accent: Accent = "us"): string {
  return input
    .split(/(\s+)/)
    .map((part) => (/^\s+$/.test(part) ? part : syllabify(applyAccent(part, accent))))
    .join("");
}

function Index() {
  const [lines, setLines] = useState<Line[]>([
    { id: "1", text: "", karaoke: "", gender: "female", accent: "us" },
  ]);
  const [gender, setGender] = useState<Gender>("female");
  const [accent, setAccent] = useState<Accent>("us");

  const updateLine = (id: string, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const addLine = () =>
    setLines((ls) => [
      ...ls,
      { id: crypto.randomUUID(), text: "", karaoke: "", gender, accent },
    ]);

  const [draggingLineId, setDraggingLineId] = useState<string | null>(null);

  const [dragOverLineId, setDragOverLineId] = useState<string | null>(null);

  const moveLine = (sourceId: string, targetId: string) =>
    setLines((ls) => {
      const sourceIndex = ls.findIndex((l) => l.id === sourceId);
      const targetIndex = ls.findIndex((l) => l.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1 || sourceId === targetId) return ls;
      const next = ls.filter((l) => l.id !== sourceId);
      const insertAt = sourceIndex < targetIndex
        ? next.findIndex((l) => l.id === targetId) + 1
        : next.findIndex((l) => l.id === targetId);
      next.splice(insertAt, 0, ls[sourceIndex]);
      return next;
    });

  const removeLine = (id: string) =>
    setLines((ls) => ls.filter((l) => l.id !== id));

  const speak = (l: Line) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(l.text);
    u.lang = "en-US";
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) =>
      l.gender === "female" ? /female|zira|samantha|google US English/i.test(v.name) : /male|david|alex/i.test(v.name),
    );
    if (match) u.voice = match;
    u.pitch = l.gender === "female" ? 1.2 : 0.85;
    window.speechSynthesis.speak(u);
  };

  const [editingLine, setEditingLine] = useState<string | null>(null);
  const [editGender, setEditGender] = useState<Gender>("female");
  const [editAccent, setEditAccent] = useState<Accent>("us");

  const openEdit = (line: Line) => {
    setEditingLine(line.id);
    setEditGender(line.gender);
    setEditAccent(line.accent);
  };

  const saveEdit = (id: string) => {
    updateLine(id, { gender: editGender, accent: editAccent, karaoke: toKaraoke(lines.find(l => l.id === id)?.text || "", editAccent) });
    setEditingLine(null);
  };

  return (
    <div className="min-h-screen bg-sky-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-8 text-5xl font-extrabold tracking-tight text-cyan-500">
          SpeakFlow
        </h1>

        <div className="select-none overflow-y-auto rounded-xl bg-white shadow-sm" style={{ minHeight: 'calc(70vh - 5cm)', maxHeight: 'calc(80vh - 5cm)' }}>
          {lines.map((line, i) => (
            <div
              key={line.id}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOverLineId(line.id);
              }}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragOverLineId(line.id);
              }}
              onDragLeave={() => setDragOverLineId(null)}
              onDrop={(event) => {
                event.preventDefault();
                const sourceId = event.dataTransfer.getData("text/plain");
                if (sourceId) {
                  moveLine(sourceId, line.id);
                }
                setDragOverLineId(null);
              }}
              className={`flex items-start gap-4 px-6 py-5 transition-all duration-150 ${
                i !== lines.length - 1 ? "border-b border-slate-200" : ""
              } ${dragOverLineId === line.id ? "bg-slate-100" : ""}`}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <textarea
                  value={line.text}
                  rows={1}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^a-zA-Z\s'-]/g, "");
                    updateLine(line.id, { text: v, karaoke: toKaraoke(v, line.accent) });
                  }}
                  placeholder="Type a word or phrase…"
                  className="w-full resize-none overflow-hidden whitespace-pre-wrap break-words bg-transparent text-2xl font-medium text-slate-900 outline-none placeholder:text-slate-300"
                  ref={(el) => {
                    if (el) {
                      el.style.height = "auto";
                      el.style.height = el.scrollHeight + "px";
                    }
                  }}
                />
                <div className="w-full whitespace-pre-wrap break-words text-lg text-slate-400">
                  {line.karaoke}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => speak(line)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-600 transition hover:bg-slate-300"
                  aria-label="Play"
                >
                  <Play className="h-4 w-4 fill-current" />
                </button>
                <Popover
                  open={editingLine === line.id}
                  onOpenChange={(o) => (o ? openEdit(line) : setEditingLine(null))}
                >
                  <PopoverTrigger asChild>
                    <button
                      className={`flex h-9 items-center justify-center rounded-full px-2.5 text-[10px] font-semibold text-white transition hover:opacity-90 ${genderColors[line.gender]}`}
                      title={`${line.gender} · ${line.accent.toUpperCase()}`}
                    >
                      {line.accent.toUpperCase()}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-44 p-3">
                    <div className="mb-3 space-y-1">
                      <p className="text-xs font-medium text-slate-500">Gender</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditGender("female")}
                          className={`flex-1 rounded-full py-1 text-xs font-semibold text-white transition ${editGender === "female" ? "bg-pink-500" : "bg-pink-300"}`}
                        >
                          Female
                        </button>
                        <button
                          onClick={() => setEditGender("male")}
                          className={`flex-1 rounded-full py-1 text-xs font-semibold text-white transition ${editGender === "male" ? "bg-sky-400" : "bg-sky-300"}`}
                        >
                          Male
                        </button>
                      </div>
                    </div>
                    <div className="mb-3 space-y-1">
                      <p className="text-xs font-medium text-slate-500">Accent</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditAccent("us")}
                          className={`flex-1 rounded-full py-1 text-xs font-semibold text-white transition ${editAccent === "us" ? "bg-blue-900" : "bg-blue-400"}`}
                        >
                          US
                        </button>
                        <button
                          onClick={() => setEditAccent("usa")}
                          className={`flex-1 rounded-full py-1 text-xs font-semibold text-white transition ${editAccent === "usa" ? "bg-blue-900" : "bg-blue-400"}`}
                        >
                          USA
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => saveEdit(line.id)}
                      className="w-full rounded-full bg-slate-800 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingLine(null)}
                      className="mt-2 w-full text-center text-[11px] text-slate-400 transition hover:text-slate-600"
                    >
                      Cancel
                    </button>
                  </PopoverContent>
                </Popover>
                <button
                  onClick={() => removeLine(line.id)}
                  className="text-slate-300 transition hover:text-slate-500"
                  aria-label="Remove"
                >
                  <X className="h-4 w-4" />
                </button>
                <button
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", line.id);
                    event.dataTransfer.effectAllowed = "move";
                    setDraggingLineId(line.id);
                  }}
                  onDragEnd={() => {
                    setDraggingLineId(null);
                    setDragOverLineId(null);
                  }}
                  className="flex h-10 cursor-grab items-center justify-center text-slate-300 transition hover:text-slate-500 ml-auto pr-0"
                  aria-label="Drag handle"
                >
                  <span className="text-xl leading-none">||</span>
                </button>
              </div>
            </div>
          ))}

          <div className="px-6 pb-12">
            <button
              onClick={addLine}
              className="mt-6 flex h-7 w-7 items-center justify-center rounded-full bg-blue-900 text-white transition hover:bg-blue-800"
              aria-label="Add line"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setGender((g) => (g === "female" ? "male" : "female"))}
            className={`rounded-full px-8 py-2.5 text-sm font-medium text-white transition hover:opacity-90 ${genderColors[gender]}`}
          >
            {gender === "female" ? "Female" : "Male"}
          </button>
          <button
            onClick={() => setAccent((a) => (a === "us" ? "usa" : "us"))}
            className="rounded-full bg-blue-900 px-8 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
          >
            Accent · {accent.toUpperCase()}
          </button>

          <button
            onClick={() => setLines([{ id: crypto.randomUUID(), text: "", karaoke: "", gender, accent }])}
            className="rounded-full bg-slate-200 px-8 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-slate-300"
          >
            Clear All
          </button>

          <button
            onClick={() => lines.forEach((l, i) => setTimeout(() => speak(l), i * 900))}
            className="ml-auto rounded-full bg-blue-900 px-8 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
          >
            Speak All
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Each line shows a colored badge for the selected gender (pink = Female, blue = Male) and accent controls the voice.
        </p>

        <BackendPanel />
      </div>
    </div>
  );
}
