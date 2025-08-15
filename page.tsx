'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';

type Tone = 'friendly' | 'professional' | 'witty' | 'inspirational' | 'playful' | 'poetic';

const TONE_LABELS: Record<Tone, string> = {
  friendly: 'Friendly',
  professional: 'Professional',
  witty: 'Witty',
  inspirational: 'Inspirational',
  playful: 'Playful',
  poetic: 'Poetic',
};

function classNames(...c: (string|false|undefined)[]) { return c.filter(Boolean).join(' '); }

export default function Page(){
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tone, setTone] = useState<Tone>('friendly');
  const [addEmojis, setAddEmojis] = useState(true);
  const [addTags, setAddTags] = useState(true);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [maxWords, setMaxWords] = useState(30);

  const onDrop = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  }, []);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onDrop(file);
  };

  const removeImage = () => {
    setImage(null);
    setResult(null);
    setError(null);
  }

  const generate = async () => {
    if(!image) return;
    setBusy(true);
    setResult(null);
    setError(null);
    try{
      const res = await fetch('/api/caption', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ image, tone, addEmojis, addTags, maxWords })
      });
      if(!res.ok){
        const msg = await res.text();
        throw new Error(msg || 'Failed to caption');
      }
      const data = await res.json();
      setResult(data.caption);
    } catch(err:any){
      setError(err.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <header className="mb-6">
        <h1 className="text-4xl font-extrabold tracking-tight">✨ Image Caption Generator</h1>
        <p className="text-muted mt-1">Drop an image, pick a tone, and get scroll-stopping captions. Ready for Instagram, LinkedIn, or X.</p>
      </header>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="bg-panel/80 border border-white/10 rounded-2xl p-5 shadow-soft backdrop-blur">
          {!image ? (
            <DropZone onPick={onPick} onDrop={onDrop} />
          ) : (
            <div className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="preview" className="rounded-xl w-full object-cover max-h-[420px]" />
              <div className="absolute top-3 right-3 flex gap-2">
                <button
                  onClick={removeImage}
                  className="px-3 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/20 border border-white/10"
                >
                  Remove
                </button>
                <a
                  href={image}
                  download
                  className="px-3 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/20 border border-white/10"
                >
                  Download
                </a>
              </div>
            </div>
          )}
          <Settings
            tone={tone}
            setTone={setTone}
            addEmojis={addEmojis}
            setAddEmojis={setAddEmojis}
            addTags={addTags}
            setAddTags={setAddTags}
            maxWords={maxWords}
            setMaxWords={setMaxWords}
          />
          <div className="mt-4 flex gap-3">
            <button
              className={classNames("px-4 py-3 rounded-xl font-semibold border border-white/10 shadow-soft", busy ? "bg-white/10" : "bg-gradient-to-b from-brand to-violet-700 hover:opacity-95")}
              onClick={generate}
              disabled={!image || busy}
            >
              {busy ? "Generating…" : "Generate caption"}
            </button>
            <button
              className="px-4 py-3 rounded-xl font-semibold border border-white/10 bg-white/10 hover:bg-white/20"
              onClick={()=>{ setResult(null); setError(null);}}
              disabled={busy}
            >
              Clear result
            </button>
          </div>
        </div>

        <div className="bg-panel/80 border border-white/10 rounded-2xl p-5 shadow-soft backdrop-blur min-h-[280px]">
          <h2 className="text-xl font-bold mb-3">Result</h2>
          {!result && !error && (
            <div className="text-muted">Your caption will appear here.</div>
          )}
          {error && (
            <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/20 p-3 rounded-lg">{error}</div>
          )}
          {result && <ResultCard text={result} />}
        </div>
      </section>

      <footer className="mt-8 text-sm text-muted">
        Pro-tip: tweak tone & emoji/hashtag options to fit the platform. Deploy on Vercel — set <code>HF_TOKEN</code> in Project Settings.
      </footer>
    </main>
  );
}

function DropZone({ onPick, onDrop }: { onPick:(e:React.ChangeEvent<HTMLInputElement>)=>void; onDrop:(file:File)=>void; }){
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const onClick = () => inputRef.current?.click();

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDrag(false);
    const file = e.dataTransfer.files?.[0];
    if(file) onDrop(file);
  };

  return (
    <div
      onClick={onClick}
      onDragOver={(e)=>{e.preventDefault(); setDrag(true);}}
      onDragLeave={()=>setDrag(false)}
      onDrop={handleDrop}
      className={
        "rounded-2xl border border-dashed border-white/15 bg-[#0d1218]/80 backdrop-blur p-6 h-[260px] flex flex-col items-center justify-center text-center cursor-pointer transition " +
        (drag ? "ring-4 ring-[var(--ring)]" : "hover:bg-white/5")
      }
    >
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
      <div className="text-6xl mb-3">🖼️</div>
      <div className="font-semibold text-lg">Drop image here or click to upload</div>
      <div className="text-muted text-sm">JPG, PNG, or WEBP · up to ~5 MB recommended</div>
    </div>
  );
}

function Settings(props: {
  tone: Tone, setTone: (t:Tone)=>void,
  addEmojis: boolean, setAddEmojis: (v:boolean)=>void,
  addTags: boolean, setAddTags: (v:boolean)=>void,
  maxWords: number, setMaxWords: (v:number)=>void
}){
  const { tone, setTone, addEmojis, setAddEmojis, addTags, setAddTags, maxWords, setMaxWords } = props;
  return (
    <div className="grid md:grid-cols-3 gap-3 mt-4">
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <label className="block text-sm text-muted mb-1">Tone</label>
        <select
          value={tone}
          onChange={(e)=>setTone(e.target.value as any)}
          className="w-full bg-[#0d1218] border border-white/10 rounded-lg px-3 py-2"
        >
          {Object.entries(TONE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <label className="block text-sm text-muted mb-1">Max words</label>
        <input
          type="range"
          min={10}
          max={60}
          value={maxWords}
          onChange={(e)=>setMaxWords(parseInt(e.target.value))}
          className="w-full"
        />
        <div className="text-xs text-muted mt-1">{maxWords} words</div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between">
        <label className="text-sm text-muted">Extras</label>
        <div className="flex gap-3">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={addEmojis} onChange={(e)=>setAddEmojis(e.target.checked)} />
            <span className="text-sm">Emojis</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={addTags} onChange={(e)=>setAddTags(e.target.checked)} />
            <span className="text-sm">Hashtags</span>
          </label>
        </div>
      </div>
    </div>
  );
}

function ResultCard({ text }: { text: string }){
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try{ await navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false),1200); }catch{}
  }

  return (
    <div className="relative rounded-xl border border-white/10 bg-[#0d1218] p-4">
      <div className="text-sm leading-6 whitespace-pre-wrap">{text}</div>
      <div className="mt-3 flex gap-2">
        <button onClick={onCopy} className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-sm">{copied ? "Copied!" : "Copy"}</button>
        <button onClick={()=>window.location.reload()} className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-sm">Start over</button>
      </div>
    </div>
  );
}
