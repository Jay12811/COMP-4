import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const MODEL_URL = 'https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-large';

const EMOJIS = ['✨','⚡','🔥','🌿','🌟','💡','🚀','💪','🍃','🎯','🧠','🛠️','💼','📸','🎉','💫'];
const TAGS = ['#trending', '#daily', '#newpost', '#explore', '#photography', '#instagood', '#loveit', '#today'];

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

function stylize(base: string, tone: string){
  switch(tone){
    case 'professional': return `On point: ${base}. Insights inside.`;
    case 'witty': return `${base}. Plot twist? You had to be there.`;
    case 'inspirational': return `${base}. Keep going — small steps move mountains.`;
    case 'playful': return `${base}. Low-key obsessed.`;
    case 'poetic': return `${base} — a small thunder of joy.`;
    default: return base;
  }
}

function pruneWords(text: string, maxWords: number){
  const words = text.split(/\s+/);
  if(words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ') + '…';
}

function addHashtags(text: string, max = 6){
  const words = Array.from(new Set(text.toLowerCase().match(/[a-z0-9]+/g) || []));
  const extra = words.filter(w => w.length > 3 && w.length < 16).slice(0,4).map(w => `#${w}`);
  const pool = Array.from(new Set([...TAGS, ...extra]));
  const sample = pool.sort(() => Math.random() - 0.5).slice(0, max);
  return text + '\n' + sample.join(' ');
}

export async function POST(req: NextRequest){
  try{
    const { image, tone = 'friendly', addEmojis = true, addTags = true, maxWords = 30 } = await req.json();

    if(!process.env.HF_TOKEN){
      return new NextResponse('Missing HF_TOKEN env var. Set it in your Vercel project settings.', { status: 500 });
    }
    if(!image || typeof image !== 'string'){
      return new NextResponse('No image provided', { status: 400 });
    }

    // image is a data URL; strip prefix and decode
    const base64 = image.split(',')[1] || image;
    const bytes = Buffer.from(base64, 'base64');

    const hf = await fetch(MODEL_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.HF_TOKEN}`, 'Content-Type': 'application/octet-stream', 'x-use-cache': 'false' },
      body: bytes
    });

    if(!hf.ok){
      const t = await hf.text();
      return new NextResponse(`HF error: ${t}`, { status: 500 });
    }

    const json = await hf.json();
    const raw = Array.isArray(json) && json[0]?.generated_text ? json[0].generated_text : (json.generated_text || 'A moment worth sharing');
    const withTone = stylize(raw, tone);
    const withEmoji = addEmojis ? `${withTone} ${rand(EMOJIS)}` : withTone;
    const pruned = pruneWords(withEmoji, maxWords);
    const finalText = addTags ? addHashtags(pruned) : pruned;

    return NextResponse.json({ caption: finalText });
  }catch(err:any){
    return new NextResponse('Server error: ' + (err?.message || 'unknown'), { status: 500 });
  }
}
