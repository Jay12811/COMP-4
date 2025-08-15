# Image Caption Generator (Next.js + Tailwind + Hugging Face)

Upload an image, pick a tone, and generate captions powered by **BLIP** via Hugging Face Inference API.
Beautiful glassmorphism UI, drag-and-drop, copy, emojis + smart hashtags.

## Demo (local)
```bash
npm i
npm run dev
# open http://localhost:3000
```

## Deploy to Vercel
1. Create a new Vercel project and import this repo.
2. **Add Environment Variable**: `HF_TOKEN` (Hugging Face access token).
   - Create at https://huggingface.co/settings/tokens
   - Any basic token is fine for Inference API (usage limits apply).
3. Deploy.

## Tech
- Next.js 14 (App Router, Route Handler API)
- Tailwind CSS
- Serverless function calls Hugging Face: `Salesforce/blip-image-captioning-large`

## Notes
- If captions feel generic, try different **tones** or increase **Max words**.
- Hashtags are auto-suggested from caption keywords + a small trending seed list.
- You can switch the model in `app/api/caption/route.ts` to any image captioning model you prefer.
