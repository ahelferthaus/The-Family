# The Family OS

A comprehensive family operating system for budgeting, allowances, goals, school, sports, schedules, college planning, chores, financial literacy, family communication, and personal development.

**Live Prototype:** https://domh7faeutxju.kimi.page

---

## What Is This?

This is not a simple family calendar or allowance tracker. It's the digital command center for a high-performing family — combining the best of Apple Family Sharing, Notion, Greenlight, Monarch Money, Todoist, Strava, and a college planning dashboard into one unified, premium experience.

Built for a family with two teenagers:
- **Ethan (16)**: School, soccer (club + varsity), college admissions, fitness, budgeting
- **Livvy (14)**: School, volleyball/soccer, travel, activities, friendships, goals

Parents get a clear dashboard. Kids get independence and structure. Everyone wins.

---

## What's Included

### Working Prototype (This Repo)

| Module | Route | Features |
|--------|-------|----------|
| **Family Home** | `/` | Command center with stats, activity feed, quick actions |
| **Money & Allowance** | `/money` | Balances, spending breakdown, transaction history, savings goals, budgets |
| **Goals** | `/goals` | Multi-category goal tracking with milestones, reflections |
| **School** | `/school` | GPA tracker, class list, assignments, exams, college readiness |
| **Sports** | `/sports` | Soccer/volleyball tracking, stats, training log, recruiting |
| **Chores** | `/chores` | Task management, contribution scores, streaks, leaderboard |
| **Calendar** | `/calendar` | Month/Week/Day views, color-coded events, filters |
| **College Planning** | `/college` | School CRM, probability scores, deadlines, essays, timeline |
| **Requests** | `/requests` | Kid requests with parent approval workflow |
| **Family Meeting** | `/meetings` | Weekly structured meeting — the signature feature |
| **AI Assistant** | `/ai` | Chat interface with weekly summaries, suggestions |

### Documentation

| Document | Purpose |
|----------|---------|
| `schema.sql` | Complete Supabase database schema (19 tables, RLS policies, indexes, seed data) |
| `roadmap.md` | Phased implementation roadmap (11 phases, 6-month timeline) |
| `PRODUCT_VISION.md` | Full product vision, competitive analysis, success metrics |
| `INTEGRATION_GUIDE.md` | Step-by-step guide to connect Supabase, auth, and real data |
| `PRIVACY_SAFETY.md` | Privacy, safety, and data protection considerations |
| `MONETIZATION.md` | Monetization strategy if this becomes a broader product |

---

## Tech Stack

### Prototype (Current)

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 7 |
| Styling | Tailwind CSS 3.4 |
| UI Components | shadcn/ui (40+ components) |
| Animations | Framer Motion |
| Charts | Recharts |
| Dates | date-fns |
| Icons | Lucide React |
| Routing | React Router (BrowserRouter) |
| Data | Mock data system |

### Production (Target)

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript (or Next.js) |
| Backend | Supabase (PostgreSQL + Auth + Realtime) |
| Auth | Supabase Auth (OAuth: Google, Apple) |
| Storage | Supabase Storage |
| API | Supabase client / REST |
| AI | Supabase Edge Functions + OpenAI/Claude |
| Mobile | PWA → React Native / Expo |
| Notifications | Web Push + Supabase |

---

## Getting Started

### Prerequisites
- Node.js 20+
- npm or pnpm

### Run the Prototype

```bash
# Clone the repo
git clone https://github.com/ahelferthaus/The-Family.git
cd The-Family

# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build
```

The dev server starts at `http://localhost:5173`

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

---

## Project Structure

```
├── public/                    # Static assets (avatars, images)
├── src/
│   ├── components/
│   │   ├── ui/               # shadcn/ui components (40+)
│   │   ├── money/            # Money module components
│   │   ├── Navbar.tsx        # Sidebar navigation
│   │   ├── Footer.tsx        # App footer
│   │   ├── Layout.tsx        # Page layout wrapper
│   │   ├── DashboardCard.tsx # Reusable card component
│   │   ├── ProgressBar.tsx   # Animated progress bar
│   │   ├── StatusBadge.tsx   # Status pill badge
│   │   ├── CircularProgress.tsx # Donut chart
│   │   └── AvatarStack.tsx   # Overlapping avatars
│   ├── data/
│   │   └── mockData.ts       # Comprehensive mock data
│   ├── pages/
│   │   ├── Home.tsx          # Family dashboard
│   │   ├── Money.tsx         # Financial hub
│   │   ├── Goals.tsx         # Goal tracking
│   │   ├── School.tsx        # Academic center
│   │   ├── Sports.tsx        # Sports tracking
│   │   ├── Chores.tsx        # Task management
│   │   ├── Calendar.tsx      # Family calendar
│   │   ├── College.tsx       # College planning CRM
│   │   ├── Requests.tsx      # Requests & approvals
│   │   ├── Meetings.tsx      # Family meetings
│   │   └── AIAssistant.tsx   # AI assistant
│   ├── App.tsx               # Routes
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── schema.sql                # Supabase database schema
├── roadmap.md                # Implementation roadmap
├── PRODUCT_VISION.md         # Product vision
├── INTEGRATION_GUIDE.md      # Backend integration guide
├── PRIVACY_SAFETY.md         # Privacy considerations
├── MONETIZATION.md           # Monetization strategy
├── design/                   # Design documents (from prototype phase)
│   ├── design.md             # Global design system
│   ├── home.md               # Home page design
│   ├── money.md              # Money page design
│   └── ...                   # Per-page designs
├── tailwind.config.js        # Tailwind theme config
├── vite.config.ts            # Vite configuration
└── package.json
```

---

## Design System

**Style References:** Apple, Linear, Notion, Monarch Money, Strava, Greenlight, Todoist

**Tone:** Warm, modern, optimistic, calm, premium, family-centered, teen-appropriate

**Color Palette:**
- Background: `#F9F9F7` (warm off-white)
- Cards: `#FFFFFF` (crisp white)
- Primary text: `#1A1A1A` (near-black)
- Gold (money): `#D4A843`
- Blue (sports/actions): `#4A7CFF`
- Purple (school/college): `#8E6BC9`
- Green (success): `#4CAF7A`
- Coral (urgency): `#E87A5D`

**Typography:**
- Body: Inter (13px base, dense information feel)
- Logo: DM Serif Display
- Monospace data: JetBrains Mono

---

## Roadmap

See `roadmap.md` for the complete phased implementation plan.

### Quick Overview

| Phase | Focus | Timeline |
|-------|-------|----------|
| 0 | Prototype (this) | DONE |
| 1 | Supabase + Auth | Weeks 1-3 |
| 2 | Core Features | Weeks 3-6 |
| 3 | Calendar | Weeks 6-8 |
| 4 | Family Meetings | Weeks 8-10 |
| 5 | AI Assistant | Weeks 10-13 |
| 6 | College Planning | Weeks 13-15 |
| 7 | Sports & Fitness | Weeks 15-17 |
| 8 | Notifications | Weeks 17-18 |
| 9 | Mobile (PWA → iPhone) | Weeks 18-23 |

---

## Next Steps

1. **Set up Supabase** — See `INTEGRATION_GUIDE.md` for step-by-step instructions
2. **Run the database schema** — Execute `schema.sql` in Supabase SQL Editor
3. **Add authentication** — Configure OAuth providers
4. **Replace mock data** — Connect real database queries
5. **Add your family** — Update seed data for your own family

---

## Contributing

This is a personal family project, but contributions are welcome! Areas where help is especially valuable:

- Supabase integration and data layer
- React Native / Expo mobile app
- AI assistant features (Edge Functions + LLM)
- Third-party integrations (Google Calendar, Strava, etc.)
- Financial literacy content
- Testing and QA

---

## License

MIT License — use it, learn from it, build on it.

---

## Built With Care

For the Hartley family. And for every family that wants to raise independent, financially literate, goal-oriented kids.
