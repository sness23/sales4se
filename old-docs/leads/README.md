# Leads.doi.bio

> Premium Biotech Leads, Delivered Straight Into Your Salesforce

A marketplace for buying and selling high-quality, enriched biotech and techbio leads — verified by humans, enhanced by AI, and ready to drop into your Salesforce or CRM of choice.

## Features

- **Biotech-Focused**: Laser-focused on biotech, techbio, pharma, bioinformatics, CROs, and life sciences tools
- **Scientifically Verified**: Cross-referenced against PubMed, LinkedIn, Crunchbase, funding data, and patents
- **CRM-Ready**: Cleaned, enriched, deduplicated, and mapped to your CRM fields
- **AI-Enriched**: Algorithmic matching combined with human domain review

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **Payments**: Stripe
- **State Management**: TanStack Query
- **Routing**: React Router

## Quick Start

### Prerequisites

- Node.js 18+
- A Supabase account (free tier works)
- A Stripe account (test mode for development)

### Setup

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd leads
```

2. **Follow the detailed setup guide**
```bash
cat SETUP.md
```

Or see [SETUP.md](./SETUP.md) for complete instructions.

3. **Install dependencies**
```bash
cd leads-app
npm install
```

4. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your Supabase and Stripe keys
```

5. **Start development server**
```bash
npm run dev
```

Visit http://localhost:5173

## Project Structure

```
leads/
├── docs/
│   ├── IDEA.md           # Product vision and concept
│   └── PLAN.md           # Full implementation plan
├── leads-app/            # React frontend application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── contexts/     # React contexts (Auth, etc.)
│   │   ├── hooks/        # Custom React hooks
│   │   ├── lib/          # Utilities and configs
│   │   ├── pages/        # Page components
│   │   └── types/        # TypeScript types
│   ├── public/           # Static assets
│   └── package.json
├── supabase/
│   ├── schema.sql        # Database schema and RLS policies
│   └── seed.sql          # Sample data for testing
├── CLAUDE.md             # AI assistant instructions
├── SETUP.md              # Detailed setup guide
└── README.md             # This file
```

## Available Scripts

In the `leads-app/` directory:

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code with ESLint

## Database Schema

The application uses 7 main tables:

- **profiles** - User profiles
- **lead_lists** - Curated lead list products
- **leads** - Individual lead records
- **purchases** - Purchase history
- **subscriptions** - Subscription plans
- **crm_integrations** - CRM connection settings
- **lead_exports** - Export history

See [supabase/schema.sql](./supabase/schema.sql) for details.

## Development Roadmap

See [docs/PLAN.md](./docs/PLAN.md) for the complete 6-phase implementation plan.

### Phase 1: MVP Core ✅
- [x] Database setup with Supabase
- [x] Authentication system
- [x] Public marketplace
- [x] Lead list browsing and preview
- [x] Purchase history page
- [ ] Stripe checkout integration
- [ ] CSV generation and download

### Phase 2: CRM Integration
- [ ] Salesforce OAuth and export
- [ ] HubSpot OAuth and export
- [ ] CRM settings page

### Phase 3: Subscriptions
- [ ] Subscription plans
- [ ] Monthly lead refreshes
- [ ] Subscription management

### Phase 4: Admin Dashboard
- [ ] Lead list management
- [ ] Bulk CSV import
- [ ] Analytics dashboard

### Phase 5: Enhanced Features
- [ ] Advanced search and filtering
- [ ] Lead scoring
- [ ] ICP alignment
- [ ] Email notifications

### Phase 6: Launch
- [ ] Performance optimization
- [ ] Security audit
- [ ] Production deployment

## Contributing

This is a private project. For questions or issues, contact the team.

## License

Proprietary - All rights reserved

## Contact

- Email: hello@doi.bio
- Website: https://leads.doi.bio

---

> _Leads.doi.bio — where biotech sales begins._
