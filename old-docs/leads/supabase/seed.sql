-- Seed data for Leads.doi.bio.me
-- This script creates sample lead lists and preview data for testing

-- Insert sample lead lists
INSERT INTO lead_lists (name, description, category, lead_count, price_cents, tags, preview_data) VALUES
(
  'Oncology Startups (US & EU)',
  'Curated list of oncology-focused biotech startups in the US and Europe. Includes founders, CSOs, and heads of R&D at companies working on cancer therapeutics, diagnostics, and personalized medicine.',
  'oncology',
  247,
  49900,
  ARRAY['oncology', 'cancer', 'therapeutics', 'US', 'EU', 'Series A', 'Series B'],
  '[
    {"company_name": "OncoThera Bio", "contact_name": "Dr. Sarah Chen", "title": "Chief Scientific Officer", "location": "Boston, MA"},
    {"company_name": "CancerDx Labs", "contact_name": "Michael Torres", "title": "VP of Business Development", "location": "London, UK"},
    {"company_name": "ImmunoPrecision", "contact_name": "Dr. Lisa Wang", "title": "Founder & CEO", "location": "San Francisco, CA"},
    {"company_name": "Precision Oncology", "contact_name": "James Mitchell", "title": "Head of Clinical Development", "location": "Cambridge, UK"},
    {"company_name": "BioNova Cancer", "contact_name": "Dr. Rachel Green", "title": "VP of Research", "location": "San Diego, CA"}
  ]'::jsonb
),
(
  'AI-Powered Drug Discovery Platforms',
  'Companies leveraging AI and machine learning for drug discovery and development. Targets computational biologists, platform engineers, and business development leads at AI-first biotech companies.',
  'drug_discovery',
  183,
  39900,
  ARRAY['AI', 'drug discovery', 'machine learning', 'computational biology', 'platform'],
  '[
    {"company_name": "NeuroAI Therapeutics", "contact_name": "Dr. David Kim", "title": "Head of AI/ML", "location": "Cambridge, MA"},
    {"company_name": "MoleculeGen", "contact_name": "Emily Watson", "title": "VP of Product", "location": "San Francisco, CA"},
    {"company_name": "DeepDrug Discovery", "contact_name": "Dr. Robert Zhang", "title": "Chief Technology Officer", "location": "Seattle, WA"},
    {"company_name": "BioIntelligence", "contact_name": "Sophie Laurent", "title": "Head of Partnerships", "location": "Paris, France"},
    {"company_name": "PharmaAI Labs", "contact_name": "Dr. Marcus Johnson", "title": "Founder & CEO", "location": "New York, NY"}
  ]'::jsonb
),
(
  'Series A Genomics Companies',
  'Recently funded genomics and precision medicine companies at Series A stage. Includes contacts at companies doing gene therapy, gene editing, sequencing technology, and diagnostic applications.',
  'genomics',
  156,
  34900,
  ARRAY['genomics', 'gene therapy', 'CRISPR', 'sequencing', 'Series A', 'precision medicine'],
  '[
    {"company_name": "GenomeEdge", "contact_name": "Dr. Amanda Foster", "title": "VP of Scientific Affairs", "location": "South San Francisco, CA"},
    {"company_name": "Precision Genomics", "contact_name": "Dr. Kevin O''Brien", title": "Chief Medical Officer", "location": "Boston, MA"},
    {"company_name": "ChromaTech", "contact_name": "Lisa Anderson", "title": "Head of Commercial", "location": "San Diego, CA"},
    {"company_name": "GeneSequence Pro", "contact_name": "Dr. Thomas Wright", "title": "Director of R&D", "location": "Research Triangle, NC"},
    {"company_name": "EditGen Bio", "contact_name": "Dr. Maria Rodriguez", "title": "Founder & CSO", "location": "Cambridge, MA"}
  ]'::jsonb
),
(
  'Cell Therapy & Regenerative Medicine Leaders',
  'Decision-makers at companies developing cell therapies, tissue engineering, and regenerative medicine solutions. Targets manufacturing, clinical development, and regulatory affairs professionals.',
  'cell_therapy',
  128,
  29900,
  ARRAY['cell therapy', 'CAR-T', 'regenerative medicine', 'tissue engineering', 'GMP'],
  '[
    {"company_name": "RegeneraBio", "contact_name": "Dr. Patricia Liu", "title": "VP of Manufacturing", "location": "Philadelphia, PA"},
    {"company_name": "CellTherapeutics Inc", "contact_name": "Dr. Andrew Martinez", "title": "Head of Clinical Development", "location": "Seattle, WA"},
    {"company_name": "ImmunoCells", "contact_name": "Jennifer Park", "title": "Director of Regulatory Affairs", "location": "San Francisco, CA"},
    {"company_name": "StemCell Innovations", "contact_name": "Dr. William Brown", "title": "Chief Scientific Officer", "location": "Cambridge, MA"},
    {"company_name": "RegenTech Solutions", "contact_name": "Dr. Nicole Adams", "title": "VP of Business Development", "location": "San Diego, CA"}
  ]'::jsonb
),
(
  'Bioinformatics & Computational Biology Teams',
  'Bioinformaticians, computational biologists, and data scientists at biotech and pharmaceutical companies. Ideal for selling software tools, cloud platforms, or data analysis services.',
  'bioinformatics',
  312,
  44900,
  ARRAY['bioinformatics', 'computational biology', 'data science', 'NGS', 'pipeline', 'cloud'],
  '[
    {"company_name": "BioData Systems", "contact_name": "Dr. Samantha Lee", "title": "Head of Bioinformatics", "location": "Boston, MA"},
    {"company_name": "ComputeBio", "contact_name": "Dr. Alex Thompson", "title": "Senior Computational Biologist", "location": "San Francisco, CA"},
    {"company_name": "GenomeAnalytics", "contact_name": "Dr. Rachel Cohen", "title": "Director of Data Science", "location": "New York, NY"},
    {"company_name": "BioPipeline Inc", "contact_name": "Michael Chen", "title": "VP of Engineering", "location": "Seattle, WA"},
    {"company_name": "DataDriven Bio", "contact_name": "Dr. Jessica Taylor", "title": "Chief Data Officer", "location": "Cambridge, MA"}
  ]'::jsonb
);

-- Insert sample leads for the first lead list (Oncology Startups)
-- In a real scenario, these would be actual verified leads
INSERT INTO leads (lead_list_id, company_name, contact_name, email, title, role, location, funding_stage, team_size, domain_tags, linkedin_url, company_url, verified_at, enrichment_data)
SELECT
  (SELECT id FROM lead_lists WHERE name = 'Oncology Startups (US & EU)'),
  'OncoThera Bio',
  'Dr. Sarah Chen',
  's.chen@oncothera.bio',
  'Chief Scientific Officer',
  'R&D Leadership',
  'Boston, MA',
  'Series B',
  '25-50',
  ARRAY['oncology', 'immunotherapy', 'clinical-stage'],
  'https://linkedin.com/in/sarahchen',
  'https://oncothera.bio',
  NOW(),
  '{"pubmed_publications": 23, "funding_amount": "$15M Series B", "latest_funding_date": "2024-03-15"}'::jsonb;

INSERT INTO leads (lead_list_id, company_name, contact_name, email, title, role, location, funding_stage, team_size, domain_tags, linkedin_url, company_url, verified_at, enrichment_data)
SELECT
  (SELECT id FROM lead_lists WHERE name = 'Oncology Startups (US & EU)'),
  'CancerDx Labs',
  'Michael Torres',
  'm.torres@cancerdx.com',
  'VP of Business Development',
  'Business Development',
  'London, UK',
  'Series A',
  '15-25',
  ARRAY['diagnostics', 'liquid biopsy', 'early-detection'],
  'https://linkedin.com/in/michaeltorres',
  'https://cancerdx.com',
  NOW(),
  '{"pubmed_publications": 8, "funding_amount": "$8M Series A", "latest_funding_date": "2024-06-20"}'::jsonb;

-- Add a few more sample leads
INSERT INTO leads (lead_list_id, company_name, contact_name, email, title, role, location, funding_stage, team_size, domain_tags, linkedin_url, company_url, verified_at)
SELECT
  (SELECT id FROM lead_lists WHERE name = 'Oncology Startups (US & EU)'),
  'ImmunoPrecision',
  'Dr. Lisa Wang',
  'l.wang@immunoprecision.io',
  'Founder & CEO',
  'Executive',
  'San Francisco, CA',
  'Seed',
  '10-15',
  ARRAY['precision medicine', 'biomarkers', 'personalized therapy'],
  'https://linkedin.com/in/lisawang',
  'https://immunoprecision.io',
  NOW();

-- Update lead counts based on actual leads
UPDATE lead_lists SET lead_count = (
  SELECT COUNT(*) FROM leads WHERE leads.lead_list_id = lead_lists.id
) WHERE id = (SELECT id FROM lead_lists WHERE name = 'Oncology Startups (US & EU)');

-- For the other lists, we'll keep the preview data but not insert all leads
-- In production, you would import full CSV files with real lead data

-- Verify the data
SELECT
  name,
  category,
  lead_count,
  price_cents / 100 as price_dollars,
  array_length(tags, 1) as tag_count
FROM lead_lists
ORDER BY created_at DESC;
