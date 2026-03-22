# Fullstack Release Checklist

## Before pushing
- Confirm `package.json` is the fullstack version.
- Confirm `prisma/` is present.
- Confirm `.env.example` includes `DATABASE_URL` and `AUTH_SECRET`.
- Confirm there is no local `.env` committed.

## Local verification
```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run typecheck
npm test
npm run build
```

## Optional end-to-end verification
```bash
npm run test:e2e
```

## Vercel deploy checklist
- Create a free Neon database.
- Set `DATABASE_URL` in Vercel.
- Set `AUTH_SECRET` in Vercel.
- Optionally set SMTP variables for Magic Link login.
- Re-run seed against production database if needed.

## Expected result
- `/api/*` routes work
- progress is persisted
- sign-in page works in demo mode or email mode
- practice results update the learning center