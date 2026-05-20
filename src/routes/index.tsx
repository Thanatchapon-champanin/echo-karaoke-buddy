import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Play, Plus, X } from "lucide-react";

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

// Basic English -> Thai karaoke transliteration
const digraphs: Record<string, string> = {
  tch: "ช", sch: "ช",
  ch: "ช", sh: "ช", th: "ธ", ph: "ฟ", wh: "ว", gh: "",
  ck: "ค", ng: "ง", qu: "คว",
  oo: "ู", ee: "ี", ea: "ี", ai: "เ-", ay: "เ-",
  ou: "าว", ow: "าว", oa: "โ-", oe: "โ-",
  ie: "ai", igh: "ai", au: "ออ", aw: "ออ",
  oi: "ออย", oy: "ออย", er: "เออร์", ir: "เออร์", ur: "เออร์", or: "ออร์", ar: "าร์",
};

const singles: Record<string, string> = {
  a: "แ", e: "เ", i: "ิ", o: "อ", u: "ะ",
  b: "บ", c: "ค", d: "ด", f: "ฟ", g: "ก", h: "ฮ",
  j: "จ", k: "ค", l: "ล", m: "ม", n: "น", p: "พ",
  q: "ค", r: "ร", s: "ส", t: "ท", v: "ว", w: "ว",
  x: "กซ์", y: "ย", z: "ซ",
};

function toKaraoke(input: string): string {
  return input
    .toLowerCase()
    .split(/(\s+)/)
    .map((word) => {
      if (/^\s+$/.test(word)) return word;
      let out = "";
      let i = 0;
      while (i < word.length) {
        const c3 = word.slice(i, i + 3);
        const c2 = word.slice(i, i + 2);
        const c1 = word[i];
        if (digraphs[c3]) { out += digraphs[c3]; i += 3; continue; }
        if (digraphs[c2]) { out += digraphs[c2]; i += 2; continue; }
        if (singles[c1]) { out += singles[c1]; }
        i += 1;
      }
      return out;
    })
    .join("");
}

function Index() {
  const [lines, setLines] = useState<Line[]>([
    { id: "1", text: "Hello", karaoke: "hel-lor", gender: "female", accent: "us" },
    { id: "2", text: "Hello", karaoke: "hel-lor", gender: "male", accent: "usa" },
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

  return (
    <div className="min-h-screen bg-sky-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-8 text-5xl font-extrabold tracking-tight text-cyan-500">
          Speech eiei
        </h1>

        <div className="rounded-xl bg-white shadow-sm">
          {lines.map((line, i) => (
            <div
              key={line.id}
              className={`flex items-start gap-4 px-6 py-5 ${
                i !== lines.length - 1 ? "border-b border-slate-200" : ""
              }`}
            >
              <div className="flex-1 space-y-1">
                <input
                  value={line.text}
                  onChange={(e) =>
                    updateLine(line.id, { text: e.target.value, karaoke: toKaraoke(e.target.value) })
                  }
                  placeholder="Type a word or phrase…"
                  className="w-full bg-transparent text-2xl font-medium text-slate-900 outline-none placeholder:text-slate-300"
                />
                <input
                  value={line.karaoke}
                  onChange={(e) => updateLine(line.id, { karaoke: e.target.value })}
                  placeholder="karaoke"
                  className="w-full bg-transparent text-lg text-slate-400 outline-none placeholder:text-slate-300"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => speak(line)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-600 transition hover:bg-slate-300"
                  aria-label="Play"
                >
                  <Play className="h-4 w-4 fill-current" />
                </button>
                <div
                  className={`flex h-9 items-center justify-center rounded-full px-2.5 text-[10px] font-semibold text-white ${genderColors[line.gender]}`}
                  title={`${line.gender} · ${line.accent.toUpperCase()}`}
                >
                  {line.accent.toUpperCase()}
                </div>
                <button
                  onClick={() => removeLine(line.id)}
                  className="text-slate-300 transition hover:text-slate-500"
                  aria-label="Remove"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="px-6 pb-5">
            <button
              onClick={addLine}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-900 text-white transition hover:bg-blue-800"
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
            onClick={() => lines.forEach((l, i) => setTimeout(() => speak(l), i * 900))}
            className="ml-auto rounded-full bg-blue-900 px-8 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
          >
            speech
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Each line shows a colored badge for the selected gender (pink = Female, blue = Male) and accent controls the voice.
        </p>
      </div>
    </div>
  );
}
