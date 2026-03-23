# Workout Tracker Mini App

A mobile-first workout tracker that works as a web app and inside Telegram Mini App.

## Features

- Telegram WebApp auto-login / username fallback
- JSON program import with exercise technique descriptions
- Workout logging (weight + reps per set)
- Superset grouping
- Technique cards (setup, execution, cue, common mistakes)

## Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Supabase (Postgres + Edge Functions)
- **Deploy**: Vercel

## Setup

```bash
npm install
cp .env.example .env  # Fill in your Supabase credentials
npm run dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |

## Supabase Setup

1. Create a new Supabase project
2. Run the migration: `supabase/migrations/001_init.sql`
3. Deploy the Edge Function: `supabase functions deploy import-program`

## Demo Mode

The app works without Supabase using localStorage as a fallback — just leave the env vars empty.

## JSON Import Format

See the spec for full details. Example:

```json
{
  "title": "Full Body A/B/C",
  "description": "Chest + abs emphasis",
  "days": [
    {
      "day_code": "A",
      "title": "Chest + Squat",
      "exercises": [
        {
          "name": "Bench Press",
          "sets": 5,
          "rep_min": 5,
          "rep_max": 6,
          "rest_sec": 120,
          "technique": {
            "setup": "Retract scapula, chest up",
            "execution": "Lower slowly, pause, press up",
            "cue": "Press with chest",
            "mistakes": ["Bouncing off chest"]
          }
        }
      ]
    }
  ]
}
```
