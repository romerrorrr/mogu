# mogu.
Eat well. Live deliciously.

A mobile-first food journal and flexible meal planner. This repository contains only synthetic catalogue examples, not personal or medical information.

## Run
```
npm ci
npm run dev
```

Without environment variables the application is a local demo. Do not enter sensitive data in demo mode. It uses browser storage for sample ratings and selections only.

## Private backend (provisioned; deployment pending)
For a fresh installation, create an independent Supabase project; apply `supabase/migrations/001_private_tables.sql`, configure email sign-in and redirect URLs, and set the two environment variables from `.env.example` in the deployment environment. Never commit credentials, health records, photos or private profiles. Database isolation was tested using two synthetic identities in a rolled-back transaction. Test authentication and sign-out end to end before entering real information.

Deploy through Vercel with the repository connected. Do not consider private storage active until authentication, RLS isolation and sign-out have been tested end to end.

## Current limitations
Starter catalogue and deterministic preference-based suggestions, not verified restaurant menus, geographic availability, or an AI/clinical nutrition engine. No nutritional totals are asserted. No scheduled job, images of user meals, or restaurant integrations yet. The weekly table is generated on demand. Private profile fields are stored but not yet used by the recommendation engine other than ratings and selections. A web app manifest and home-screen icons are provided; offline data access is intentionally not enabled for private health information. iPhone installation has not yet been tested.

## Roadmap
1. Secure deployment and account isolation tests.
2. Expand and verify regional catalogue; preferences, allergy exclusions and culturally relevant ordering options.
3. Evidence-backed nutrition planning and uncertainty labels; professional review where appropriate.
4. Scheduled weekly plans, menu/photo assistance and travel modes.

Visual assets are coded illustrations and native typography/emoji. Do not use AI-generated imagery; use verified licensed stock photos if photography is added.
