import fs from 'node:fs';
import path from 'node:path';

export interface Memory {
  title: string;
  text: string;
  photo?: string; // /uploads/<file>
}

export interface Personalization {
  yourName: string;
  partnerName: string;
  anniversaryDate: string; // free text, e.g. "3 December 2026" or ISO date
  speakerName: string;
  lines: [string, string, string];
  headline: string;
  finalMessage: string;
  signature: string;
  finalPhoto?: string;
  finalPhotoCaption?: string;
  memories: Memory[]; // one per chapter (5)
}

export const DEFAULT_PERSONALIZATION: Personalization = {
  yourName: 'Me',
  partnerName: 'My Love',
  anniversaryDate: '',
  speakerName: 'Harry',
  lines: [
    'Well, looks like you two make quite a team!',
    'Magic brought you together, but it’s your love that makes this truly special.',
    'HAPPY ANNIVERSARY!',
  ],
  headline: 'Happy Anniversary',
  finalMessage:
    'Even though we’re miles apart, I’d choose you in every universe, in every timeline and in every magical adventure.\n\nHappy Anniversary, my love. ❤️',
  signature: 'Always yours',
  finalPhotoCaption: '',
  memories: [
    { title: 'The First Letter', text: 'Do you remember the very first message we ever sent each other? I still do — every word of it.' },
    { title: 'A Recipe for Us', text: 'Our favourite thing to cook together, even when it’s over a video call and two different kitchens.' },
    { title: 'Your Move', text: 'The night we stayed up far too late talking, and neither of us wanted to be the one to say goodnight.' },
    { title: 'Between the Pages', text: 'The book, the song or the film that will always remind me of you.' },
    { title: 'Every Mile', text: 'Every mile between us is just a mile I’m going to close one day.' },
  ],
};

const MAX = { short: 60, line: 240, long: 1500 };
const str = (v: unknown, max: number, fallback = '') => (typeof v === 'string' ? v.slice(0, max) : fallback);
const photo = (v: unknown) => (typeof v === 'string' && /^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(v) ? v : undefined);

export function sanitize(input: any): Personalization {
  const d = DEFAULT_PERSONALIZATION;
  const lines = Array.isArray(input?.lines) ? input.lines : d.lines;
  const memories = Array.isArray(input?.memories) ? input.memories : d.memories;
  return {
    yourName: str(input?.yourName, MAX.short, d.yourName),
    partnerName: str(input?.partnerName, MAX.short, d.partnerName),
    anniversaryDate: str(input?.anniversaryDate, MAX.short, d.anniversaryDate),
    speakerName: str(input?.speakerName, MAX.short, d.speakerName) || d.speakerName,
    lines: [0, 1, 2].map((i) => str(lines[i], MAX.line, d.lines[i])) as [string, string, string],
    headline: str(input?.headline, MAX.short, d.headline) || d.headline,
    finalMessage: str(input?.finalMessage, MAX.long, d.finalMessage),
    signature: str(input?.signature, MAX.short, d.signature),
    finalPhoto: photo(input?.finalPhoto),
    finalPhotoCaption: str(input?.finalPhotoCaption, MAX.line, ''),
    memories: [0, 1, 2, 3, 4].map((i) => ({
      title: str(memories[i]?.title, MAX.short, d.memories[i].title),
      text: str(memories[i]?.text, MAX.long, d.memories[i].text),
      photo: photo(memories[i]?.photo),
    })),
  };
}

export class PersonalizationStore {
  private file: string;
  private cache: Personalization;
  constructor(dataDir: string) {
    this.file = path.join(dataDir, 'personalization.json');
    this.cache = DEFAULT_PERSONALIZATION;
    try {
      if (fs.existsSync(this.file)) this.cache = sanitize(JSON.parse(fs.readFileSync(this.file, 'utf8')));
    } catch (e) {
      console.warn('[personalization] could not read, using defaults:', e);
    }
  }
  get(): Personalization {
    return this.cache;
  }
  save(input: unknown): Personalization {
    this.cache = sanitize(input);
    fs.writeFileSync(this.file, JSON.stringify(this.cache, null, 2));
    return this.cache;
  }
}
