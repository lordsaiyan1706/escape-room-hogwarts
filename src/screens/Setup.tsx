import { useState } from 'react';
import type { FinaleView } from '../../shared/protocol';
import { Field, Icon, MagicButton, Ornament, Panel, inputClass } from '../ui/kit';
import { Finale } from './Finale';
import { MenuBackdrop } from './Menu';

interface Memory { title: string; text: string; photo?: string }
interface Pz {
  yourName: string;
  partnerName: string;
  anniversaryDate: string;
  speakerName: string;
  lines: [string, string, string];
  headline: string;
  finalMessage: string;
  signature: string;
  finalPhoto?: string;
  finalPhotoCaption?: string;
  memories: Memory[];
}

async function resizeImage(file: File, max = 1600): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const CHAPTER_NAMES = ['The Mysterious Letter', "The Potion Master's Challenge", 'The Enchanted Chessboard', 'The Forbidden Library', 'The Enchanted Chamber'];

export function Setup({ onBack }: { onBack: () => void }) {
  const [pin, setPin] = useState(() => sessionStorage.getItem('ec.pin') ?? '');
  const [pz, setPz] = useState<Pz | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [preview, setPreview] = useState<FinaleView | null>(null);
  const [busy, setBusy] = useState(false);

  const api = async (path: string, init?: RequestInit) => {
    const res = await fetch(path, { ...init, headers: { 'content-type': 'application/json', 'x-setup-pin': pin, ...(init?.headers ?? {}) } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? `Error ${res.status}`);
    return body;
  };

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setPz(await api('/api/setup'));
      sessionStorage.setItem('ec.pin', pin);
      setStatus(null);
    } catch (err: any) {
      setStatus(err.message);
    }
  };

  const save = async () => {
    if (!pz) return;
    setBusy(true);
    try {
      setPz(await api('/api/setup', { method: 'POST', body: JSON.stringify(pz) }));
      setStatus('Saved! Your surprise is ready.');
    } catch (err: any) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File | undefined, apply: (url: string) => void) => {
    if (!file) return;
    setBusy(true);
    setStatus('Uploading photo…');
    try {
      const dataUrl = await resizeImage(file);
      const { url } = await api('/api/setup/photo', { method: 'POST', body: JSON.stringify({ dataUrl }) });
      apply(url);
      setStatus('Photo uploaded — remember to press Save.');
    } catch (err: any) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  };

  const set = (p: Partial<Pz>) => setPz((z) => (z ? { ...z, ...p } : z));
  const setMem = (i: number, p: Partial<Memory>) => setPz((z) => (z ? { ...z, memories: z.memories.map((m, k) => (k === i ? { ...m, ...p } : m)) } : z));

  if (preview) return <Finale view={null} preview={preview} onExit={() => setPreview(null)} />;

  return (
    <div className="relative h-full w-full overflow-y-auto scrollbar-thin">
      <div className="fixed inset-0">
        <MenuBackdrop />
      </div>
      <div className="relative z-10 mx-auto max-w-3xl px-4 py-8">
        <button onClick={onBack} className="mb-4 flex items-center gap-1 font-heading text-xs uppercase tracking-[0.2em] text-gold/80 hover:text-gold-light">
          <Icon name="arrowLeft" size={14} /> Back to the gates
        </button>
        <h1 className="text-gold-gradient font-display text-3xl font-bold">Gift Setup</h1>
        <p className="mt-1 italic text-parchment/70">For the one preparing the surprise. Everything here stays hidden from your partner until the moment it unlocks in the game.</p>
        <Ornament className="!mx-0 my-4" />

        {!pz ? (
          <Panel>
            <form onSubmit={unlock} className="space-y-4">
              <Field label="Setup PIN" hint="Printed in the server log when it starts (or set with the SETUP_PIN environment variable).">
                <input value={pin} onChange={(e) => setPin(e.target.value.trim())} className={`${inputClass} text-center tracking-[0.4em]`} inputMode="numeric" autoFocus type="password" />
              </Field>
              <MagicButton type="submit">Unlock</MagicButton>
              {status && <p className="text-ruby">{status}</p>}
            </form>
          </Panel>
        ) : (
          <div className="space-y-6">
            <Panel title="The two of you">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Your name (the gift-giver)" hint="Signs your final letter. The anniversary screen shows the names you both type in the lobby; these are only used if a name is left unchanged.">
                  <input className={inputClass} value={pz.yourName} maxLength={60} onChange={(e) => set({ yourName: e.target.value })} />
                </Field>
                <Field label="Their name">
                  <input className={inputClass} value={pz.partnerName} maxLength={60} onChange={(e) => set({ partnerName: e.target.value })} />
                </Field>
                <Field label="Anniversary date" hint="A date, or any text like “Three wonderful years”.">
                  <input className={inputClass} value={pz.anniversaryDate} maxLength={60} onChange={(e) => set({ anniversaryDate: e.target.value })} placeholder="2026-12-24" />
                </Field>
                <Field label="Big headline">
                  <input className={inputClass} value={pz.headline} maxLength={60} onChange={(e) => set({ headline: e.target.value })} />
                </Field>
              </div>
            </Panel>

            <Panel title="Hidden memories (one per chapter)">
              <p className="mb-4 italic text-parchment/65">Inside jokes, first dates, the song that is yours. Each one unlocks as you find its glimmer — or finish its chapter.</p>
              <div className="space-y-5">
                {pz.memories.map((m, i) => (
                  <div key={i} className="rounded-lg border border-gold/25 bg-black/25 p-4">
                    <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-gold/80">Chapter {i + 1} · {CHAPTER_NAMES[i]}</p>
                    <div className="space-y-3">
                      <input className={inputClass} value={m.title} maxLength={60} onChange={(e) => setMem(i, { title: e.target.value })} placeholder="Title" />
                      <textarea className={`${inputClass} min-h-24`} value={m.text} maxLength={1500} onChange={(e) => setMem(i, { text: e.target.value })} placeholder="The memory…" />
                      <div className="flex flex-wrap items-center gap-3">
                        {m.photo && <img src={m.photo} alt="" className="h-16 w-16 rounded object-cover" />}
                        <label className="cursor-pointer rounded border border-gold/40 px-3 py-1.5 font-heading text-xs uppercase tracking-[0.15em] text-gold-light hover:bg-gold/10">
                          {m.photo ? 'Replace photo' : 'Add a photo'}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0], (url) => setMem(i, { photo: url }))} />
                        </label>
                        {m.photo && <button className="text-sm text-parchment/60 underline" onClick={() => setMem(i, { photo: undefined })}>remove</button>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="The final surprise">
              <div className="space-y-4">
                <Field label="Who appears at the end" hint="The name shown for the young wizard who speaks the final lines.">
                  <input className={inputClass} value={pz.speakerName} maxLength={60} onChange={(e) => set({ speakerName: e.target.value })} />
                </Field>
                {pz.lines.map((l, i) => (
                  <Field key={i} label={`Line ${i + 1}`}>
                    <input className={inputClass} value={l} maxLength={240} onChange={(e) => set({ lines: pz.lines.map((x, k) => (k === i ? e.target.value : x)) as Pz['lines'] })} />
                  </Field>
                ))}
                <Field label="Your personal message" hint="Typed out letter by letter after the greeting.">
                  <textarea className={`${inputClass} min-h-40 font-hand`} value={pz.finalMessage} maxLength={1500} onChange={(e) => set({ finalMessage: e.target.value })} />
                </Field>
                <Field label="Sign-off">
                  <input className={inputClass} value={pz.signature} maxLength={60} onChange={(e) => set({ signature: e.target.value })} />
                </Field>
                <div className="rounded-lg border border-gold/25 bg-black/25 p-4">
                  <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-gold/80">Final photograph (optional)</p>
                  <div className="flex flex-wrap items-center gap-3">
                    {pz.finalPhoto && <img src={pz.finalPhoto} alt="" className="h-24 w-20 rounded object-cover" />}
                    <label className="cursor-pointer rounded border border-gold/40 px-3 py-1.5 font-heading text-xs uppercase tracking-[0.15em] text-gold-light hover:bg-gold/10">
                      {pz.finalPhoto ? 'Replace photo' : 'Choose a photo'}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0], (url) => set({ finalPhoto: url }))} />
                    </label>
                    {pz.finalPhoto && <button className="text-sm text-parchment/60 underline" onClick={() => set({ finalPhoto: undefined })}>remove</button>}
                  </div>
                  <input className={`${inputClass} mt-3`} value={pz.finalPhotoCaption ?? ''} maxLength={240} onChange={(e) => set({ finalPhotoCaption: e.target.value })} placeholder="Caption (optional)" />
                </div>
              </div>
            </Panel>

            <div className="sticky bottom-3 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-gold/30 bg-night/90 p-3 backdrop-blur">
              <MagicButton onClick={save} disabled={busy}>Save</MagicButton>
              <MagicButton
                variant="ghost"
                onClick={() =>
                  setPreview({ startedAt: 0, speakerName: pz.speakerName, lines: pz.lines, finalMessage: pz.finalMessage, names: [pz.yourName, pz.partnerName], signedBy: pz.yourName, date: pz.anniversaryDate, photo: pz.finalPhoto, photoCaption: pz.finalPhotoCaption, signature: pz.signature, headline: pz.headline })
                }
              >
                Preview the ending
              </MagicButton>
              {status && <span className="text-sm italic text-gold-light">{status}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
