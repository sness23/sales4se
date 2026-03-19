# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Leads.doi.bio** is a marketplace platform for buying and selling premium biotech leads. The platform provides verified, AI-enriched biotech contact data that's ready for CRM integration (particularly Salesforce).

The platform is part of the larger doi.bio ecosystem:
- **Leads.doi.bio** — marketplace for buying CRM-ready biotech leads
- **Earn.doi.bio** — platform for users to share their leads and earn revenue
- **Sales.doi.bio** — (planned) collaborative CRM for startups

Target audience: Biotech founders, sales teams, GTM leaders, recruiters, and investors in the life sciences sector.

## Repository Structure

```
/leads-app/      # React + TypeScript + Vite frontend application
/docs/           # Product documentation and concept materials
```

The main application lives in `leads-app/` and is built with:
- React 19.1.1
- TypeScript 5.9.3
- Vite 7.1.7 (build tool with HMR)
- ESLint with TypeScript and React plugins

## Development Commands

All commands should be run from the `leads-app/` directory:

```bash
cd leads-app

# Start development server with hot module replacement
npm run dev

# Build for production (runs TypeScript compiler + Vite build)
npm run build

# Lint TypeScript and React code
npm run lint

# Preview production build locally
npm run preview
```

## Key Configuration Files

- **package.json** — defines all npm scripts and dependencies
- **vite.config.ts** — minimal Vite configuration with React plugin
- **eslint.config.js** — ESLint 9 flat config with TypeScript and React rules
- **tsconfig.json** / **tsconfig.app.json** / **tsconfig.node.json** — TypeScript configuration split by environment

## Application Architecture

Currently a minimal Vite + React template with:
- Single page application structure
- Component entry point: `src/App.tsx`
- App initialization: `src/main.tsx`
- Static assets in `src/assets/`

This is an early-stage project that will need to be expanded to include:
- Lead browsing and filtering UI
- Shopping cart and checkout flow
- Salesforce/CRM integration components
- User authentication
- Payment processing
- Lead list management

## Code Style

The project uses ESLint with:
- TypeScript strict type checking
- React Hooks linting rules (recommended-latest)
- React Refresh plugin for Vite HMR
- ES2020 language features
- Browser globals

## Product Context

When building features, consider the core value proposition:
- **Data Quality**: Leads are scientifically verified against PubMed, LinkedIn, Crunchbase, funding data
- **CRM-Ready**: All data is cleaned, enriched, deduplicated, mapped to CRM fields
- **Biotech-Focused**: Targets biotech, techbio, pharma, bioinformatics, CROs, life sciences
- **Compliance**: CAN-SPAM & GDPR conscious, work emails only, public data sources
- **AI + Human**: Combines algorithmic matching with human domain review

Pricing tiers: Starter ($99/100 leads), Pro ($499/1K leads), Growth ($1,999/5K leads), Custom (10K+)
