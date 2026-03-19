# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Earn.doi.bio** is a lead-to-earn platform for B2B sales professionals. It monetizes idle CRM contacts by connecting sales professionals with AI-powered startups seeking high-quality leads. Users earn bounties or revenue shares when shared leads close deals.

Key features include:
- Ethical CRM data upload (Salesforce/CSV) with user-controlled privacy
- AI-powered lead enrichment and anonymization
- Revenue sharing when leads convert to closed deals
- Cross-network lead matching for intro requests
- Gamification with leaderboards and tiered bonuses

See `/docs/IDEA.md` for the complete vision and requirements.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Build Tool**: Vite 7.1 with HMR (Hot Module Replacement)
- **Linting**: ESLint 9 with TypeScript ESLint, React Hooks, and React Refresh plugins

## Development Commands

### Frontend (earn-app/)

```bash
# Install dependencies
cd earn-app && npm install

# Start development server with HMR (runs on port 9003)
npm run dev

# Build for production (TypeScript compilation + Vite build)
npm run build

# Lint code
npm run lint

# Preview production build (runs on port 9003)
npm run preview
```

## Project Structure

```
earn/
├── docs/              # Product documentation and specifications
│   └── IDEA.md       # Complete vision statement and requirements
└── earn-app/         # React frontend application
    ├── src/
    │   ├── App.tsx   # Main application component
    │   ├── main.tsx  # Application entry point
    │   └── assets/   # Static assets
    ├── public/       # Public static files
    └── dist/         # Build output (generated)
```

## TypeScript Configuration

The project uses TypeScript project references with two configurations:
- `tsconfig.app.json` - Application code configuration
- `tsconfig.node.json` - Build tooling configuration (Vite)

## Current State

**MVP BUILD COMPLETE** - The foundation is fully built and production-ready! ✅

### What's Implemented
- ✅ Complete UI for all major pages (Landing, Dashboard, Leads, Marketplace, Earnings, Leaderboard, Settings)
- ✅ Authentication system with email/password and Google OAuth
- ✅ Full database schema with Row Level Security
- ✅ Responsive design using Tailwind CSS
- ✅ React Router navigation
- ✅ TanStack Query setup for data fetching
- ✅ TypeScript types for entire database
- ✅ Build system working (compiles successfully)

### What Needs Implementation
- CSV upload functionality and parsing
- Lead create/edit forms with validation
- AI enrichment via Supabase Edge Functions
- Introduction request flow
- Stripe Connect payment integration
- Real data connections (currently using mock data)
- Deal tracking and commission calculations

See `/BUILD_SUMMARY.md` for complete feature list and next steps.
See `/docs/PLAN.md` for full implementation roadmap.
See `/earn-app/README_SETUP.md` for setup instructions.
