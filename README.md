# Fitness Buddy
**Your Goals. Your Journey. Your Buddy.** An AI-powered fitness and wellness web app using IBM Granite on IBM watsonx.ai.

## Quick start (VS Code)
You need **Node.js 22 or newer** (https://nodejs.org).

1. Unzip, then in VS Code choose **File > Open Folder** and pick `fitness-buddy`.
2. Open a terminal (**Terminal > New Terminal**) and run:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:5173 and click **Get Started**.

Without any configuration the app runs in **demo mode** with a local file database. Everything works, but the coach gives scripted sample replies (clearly labelled, not AI).

## Connect IBM Granite (required for real AI)
1. Create a free IBM Cloud account at https://cloud.ibm.com.
2. In the catalog, create **watsonx.ai Studio** and **watsonx.ai Runtime** on the Lite plan, both in the same region (e.g. Dallas).
3. Open https://dataplatform.cloud.ibm.com, create a **project**, copy its **Project ID** (Manage > General).
4. In the project, **Manage > Services & integrations > Associate service**, and pick your watsonx.ai Runtime.
5. Create an API key: IBM Cloud > **Manage > Access (IAM) > API keys**.
6. Copy `.env.example` to `.env` and fill in:
   ```
   IBM_CLOUD_API_KEY=your-key
   WATSONX_PROJECT_ID=your-project-id
   WATSONX_URL=https://us-south.ml.cloud.ibm.com   # match your region
   GRANITE_MODEL_ID=ibm/granite-4-h-small
   ```
7. Run `npm run check:ibm`. It verifies the key, lists Granite models in your region and sends a test message.
8. Restart `npm run dev`. The sidebar now says **IBM Granite connected**.

IBM adds and removes models over time. If you get "model not found", use an ID listed by `check:ibm`. Lite plans have usage limits.

Keys are read only by the backend. Never put them in `client/`, and never commit `.env`.

Granite powers: the chat coach, meal plans, daily motivation and the weekly summary. Workouts come from a rule-based generator over an exercise library.

## Database (optional: Supabase)
By default data is saved in `server/.data/db.json`. To use Supabase:
1. Create a project at https://supabase.com.
2. Run `server/src/database/schema.sql` in the SQL editor.
3. Put `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env` and restart.

Tables: `users`, `user_profiles`, `chat_history`, `workout_plans`, `workout_history`, `meal_plans`, `habit_tracking`, `progress_entries`. Each user-owned row references `users(id)`; RLS is on with no public policies, and the API scopes queries to the signed-in user.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Frontend (5173) and API (4000) with live reload |
| `npm run build` then `npm start` | Production build, served at http://localhost:4000 |
| `npm test` | Backend tests (auth, data isolation, diet filters, watsonx request format) |
| `npm run typecheck` | TypeScript checks |
| `npm run check:ibm` | Test your IBM connection |

## Structure
```
client/src/  components/ pages/ hooks/ services/ types/ assets/ styles/
server/src/  api/ services/ database/ data/ middleware/ types/
```
Stack: React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide, Recharts; Node.js Express REST API; JWT + bcrypt authentication.

## API
`/api/auth/{register,login,forgot,reset,me}`, `/api/profile`, `/api/settings`, `/api/days`, `/api/progress`, `/api/chat`, `/api/motivation`, `/api/summary`, `/api/workouts/{generate,latest,history}`, `/api/meals/{generate,latest,recipe-of-day}`, `/api/status`.

## Good to know
- **Forgot password:** no email service is included. The reset link is printed in the server terminal.
- **Reminders:** work while the app is open in a browser tab.
- **Steps, water, calories:** entered manually (no wearable integration).
- **Food images** are original illustrations. Add real photos as `client/public/images/meals/<recipe-id>.jpg`.
- **Footer contact and social links** are placeholders: edit `client/src/siteConfig.ts`.
- **Safety:** general wellness guidance only, not medical advice. Nutrition values are estimates. Allergy filtering is keyword based, so always check labels.
- Before deploying publicly: set `JWT_SECRET`, use HTTPS and Supabase, add an email service, and review security settings.
