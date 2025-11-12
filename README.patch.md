# Unified Portal Patch v1.5.2

This patch focuses on mobile polish, header stability, StudentPicker behaviour, improved token grammar,
and a bottom action bar without a gradient.

## Highlights

- Pitch‑black theme and improved spacing.
- Header no longer collides on mobile; connection pill only on **Print**.
- StudentPicker shows the full list on focus, filters as you type, hides after selection,
  and reopens upon focusing the field again. No leftover chips/tags.
- Print: tile flow UI with **Print Topic (L+R+H)** and per‑item **Print**.
- Feedback: **Send to Parent / Clear / Return to top** action bar **below the Email Preview**,
  sticky (non‑gradient).
- Tokens: singular grammar by default (`is/has/does`) + capitalised pronouns supported.
- Email sending: plain‑text body; subject/body supplied by client.

## Files

```
styles/globals.css
components/Header.tsx
components/StudentPicker.tsx
components/StickyBar.tsx
lib/tokens.ts
pages/api/send-feedback.ts
pages/feedback.tsx
pages/print/index.tsx
types/shims.d.ts
```

## Apply

Copy the files into your Next.js project. Ensure your app imports `styles/globals.css`
(e.g., in `_app.tsx`). Then run:

```bash
npm install
PORT=3000 npm run dev
# deploy
npx vercel --prod
```

Env vars unchanged. Optional: `NEXT_PUBLIC_CONTACT_PHONE` adds phone to signatures.
