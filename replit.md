# Replit.md

## Overview

This is **"The Retro Kitchen"** — an AI-powered recipe generator and meal planning web application with a retro diner theme. Users can input available ingredients and preferences to generate recipes using OpenAI, save them to a personal menu, and create 7-day meal plans. The app follows a full-stack TypeScript architecture with a React frontend and Express backend, using PostgreSQL for persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router) with three main pages: Home (recipe generator), Menu (saved recipes), and Meal Plan (7-day planner)
- **State Management**: TanStack React Query for server state (fetching, caching, mutations)
- **UI Components**: Shadcn/ui component library (New York style) built on Radix UI primitives with Tailwind CSS
- **Styling**: Tailwind CSS with CSS custom properties for a retro diner color palette (cream backgrounds, deep red primary, forest green secondary, golden yellow accent). Uses custom fonts: Playfair Display (headings), Montserrat (body), Yellowtail (script/cursive)
- **Animations**: Framer Motion for recipe card transitions and page animations
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Framework**: Express 5 on Node.js with TypeScript (via tsx for dev, esbuild for production)
- **API Design**: REST API with routes defined in `shared/routes.ts` using Zod schemas for input validation and response typing. All API routes are under `/api/`
- **AI Integration**: OpenAI API (via Replit AI Integrations) for recipe generation and meal plan generation. The client is configured in `server/lib/openai.ts` using `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables
- **Database Seeding**: Automatic seeding on startup if the recipes table is empty (`server/seed.ts`)

### Data Storage
- **Database**: PostgreSQL accessed via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` with Drizzle table definitions
  - `recipes` table: id, title, description, ingredients (jsonb), instructions (jsonb), tags (jsonb), cookingTime, difficulty, calories, isFavorite, imageUrl
  - `meal_plans` table: id, title, goal, budget, plan (jsonb), createdAt
  - `conversations` and `messages` tables: For chat/voice features (Replit integrations)
- **Migrations**: Use `npm run db:push` (drizzle-kit push) to sync schema to database
- **Validation**: Drizzle-Zod generates Zod schemas from Drizzle table definitions for type-safe validation

### Shared Code
- `shared/schema.ts` — Database table definitions, types, and Zod schemas shared between frontend and backend
- `shared/routes.ts` — API route definitions with paths, methods, input schemas, and response schemas
- This shared layer ensures type safety across the full stack

### Build & Development
- **Dev**: `npm run dev` runs the server with tsx, Vite dev server is set up as middleware with HMR
- **Build**: `npm run build` runs a custom build script (`script/build.ts`) that uses Vite for the client and esbuild for the server, outputting to `dist/`
- **Production**: `npm start` serves the built application from `dist/`

### Authentication
- **Session-based authentication** using Passport.js with Local Strategy
- **Password hashing**: bcrypt with salt rounds of 12
- **Session storage**: PostgreSQL via connect-pg-simple (auto-creates `session` table)
- **Auth routes**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/user`
- **Protected routes**: All main app pages (`/`, `/menu`, `/meal-plan`) require authentication; unauthenticated users are redirected to `/login`
- **Frontend auth hook**: `client/src/hooks/use-auth.ts` provides `user`, `isAuthenticated`, `login`, `register`, `logout` mutations
- **Login/Register pages**: `client/src/pages/Login.tsx` and `client/src/pages/Register.tsx`

### Replit Integrations
The `server/replit_integrations/` and `client/replit_integrations/` directories contain pre-built modules for:
- **Chat**: Conversation storage and routes for AI chat functionality
- **Audio**: Voice recording, streaming playback, and speech-to-text capabilities
- **Image**: AI image generation using gpt-image-1
- **Batch**: Batch processing utilities with rate limiting and retries

These are available as utilities but may not all be actively used in the main application flow.

## External Dependencies

### Required Services
- **PostgreSQL Database**: Must be provisioned and connected via `DATABASE_URL` environment variable
- **OpenAI API** (via Replit AI Integrations): Used for recipe and meal plan generation. Requires:
  - `AI_INTEGRATIONS_OPENAI_API_KEY`
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Key NPM Packages
- **Frontend**: react, wouter, @tanstack/react-query, framer-motion, shadcn/ui (radix-ui primitives), tailwindcss, recharts, embla-carousel-react, react-day-picker, react-hook-form, vaul (drawer)
- **Backend**: express, drizzle-orm, drizzle-zod, openai, pg, connect-pg-simple, zod
- **Build**: vite, esbuild, tsx, typescript, drizzle-kit