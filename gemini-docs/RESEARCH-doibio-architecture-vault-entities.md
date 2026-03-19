# ARCHITECTURE: Vault Entity Relationships                                      
                                                                                
## Overview                                                                     
                                                                                
This document maps all entity types in the vault and their relationships via Obs
idian markdown links. Following the "One Big Happy Vault" philosophy, each data 
source has its own directory, and entities are connected through `[[wiki-links]]
` rather than database foreign keys.                                            
                                                                                
## Entity Categories                                                            
                                                                                
### 1. External Data Sources (Read-Only Imports)                                
                                                                                
These entities are **imported** from external APIs or data sources. They are tre
ated as immutable caches of source data.                                        
                                                                                
| Entity Type | Directory | ID Prefix | Source | Import Frequency |             
|-------------|-----------|-----------|--------|------------------|             
| **ORCID Profile** | `orcid-profiles/` | `orc_` | ORCID Public API | On-demand 
|                                                                               
| **Scholar** | `scholars/` | `sch_` | Google Scholar (scholarmd vault) | One-ti
me bulk + periodic updates |                                                    
| **GitHub Profile** | `github-profiles/` | `ghp_` | GitHub API | On-demand |   
| **LinkedIn Profile** | `linkedin-profiles/` | `lnk_` | LinkedIn scraper | On-d
emand |                                                                         
| **Twitter Profile** | `twitter-profiles/` | `twt_` | Twitter API | On-demand |
| **Semantic Scholar** | `semantic-scholar/` | `ssc_` | Semantic Scholar API | O
n-demand |                                                                      
| **PubMed Author** | `pubmed-authors/` | `pma_` | PubMed API | On-demand |     
| **arXiv Author** | `arxiv-authors/` | `arx_` | arXiv API | On-demand |        
| **NIH Grant** | `nih-grants/` | `nih_` | NIH RePORTER API | Weekly |          
| **NSF Award** | `nsf-awards/` | `nsf_` | NSF Awards API | Weekly |            
| **Patent** | `patents/` | `pat_` | USPTO API | Monthly |                      
| **Clinical Trial** | `clinical-trials/` | `clt_` | ClinicalTrials.gov API | We
ekly |                                                                          
| **FDA Approval** | `fda-approvals/` | `fda_` | FDA API | Monthly |            
| **Conference Attendee** | `conference-attendees/` | `cfa_` | Conference regist
ration CSVs | Per-conference |                                                  
| **Webinar Registration** | `webinar-registrations/` | `wrg_` | Webinar platfor
m exports | Per-webinar |                                                       
| **Podcast Guest** | `podcast-guests/` | `pcg_` | Podcast RSS feeds | Weekly | 
| **YouTube Channel** | `youtube-channels/` | `ytc_` | YouTube API | Weekly |   
| **Substack Writer** | `substack-writers/` | `ssw_` | Substack RSS | Weekly |  
| **Medium Author** | `medium-authors/` | `mda_` | Medium API | Weekly |        
                                                                                
### 2. CRM Core Entities (User-Managed)                                         
                                                                                
These entities are **created and managed** by users through the CRM interface. T
hey link to external data sources but also contain CRM-specific intelligence.   
                                                                                
| Entity Type | Directory | ID Prefix | Purpose |                               
|-------------|-----------|-----------|---------|                               
| **Party** | `parties/` | `pty_` | Universal entity (person, org, household) | 
| **Individual** | `individuals/` | `ind_` | Person-specific data |             
| **Organization** | `organizations/` | `org_` | Company/institution data |     
| **Household** | `households/` | `hsh_` | Household groupings |                
| **Researcher Profile** | `researcher-profiles/` | `rsp_` | Academic intelligen
ce hub (links all researcher data sources) |                                    
| **Organization Profile** | `organization-profiles/` | `orp_` | Company intelli
gence hub (links all org data sources) |                                        
                                                                                
### 3. CRM Activity Entities                                                    
                                                                                
| Entity Type | Directory | ID Prefix | Purpose |                               
|-------------|-----------|-----------|---------|                               
| **Contact** | `contacts/` | `con_` | Contact record (deprecated, use Individua
l) |                                                                            
| **Account** | `accounts/` | `acc_` | Account record (deprecated, use Organizat
ion) |                                                                          
| **Opportunity** | `opportunities/` | `opp_` | Sales opportunity |             
| **Activity** | `activities/` | `act_` | Meeting, call, note |                 
| **Task** | `tasks/` | `tsk_` | To-do item |                                   
| **Campaign** | `campaigns/` | `cmp_` | Marketing campaign |                   
| **Lead** | `leads/` | `led_` | Lead record |                                  
| **Quote** | `quotes/` | `quo_` | Price quote |                                
| **Order** | `orders/` | `ord_` | Purchase order |                             
| **Contract** | `contracts/` | `ctr_` | Legal agreement |                      
| **Case** | `cases/` | `cas_` | Support case |                                 
| **Event** | `events/` | `evt_` | Calendar event |                             
                                                                                
### 4. Contact Point Entities                                                   
                                                                                
| Entity Type | Directory | ID Prefix | Purpose |                               
|-------------|-----------|-----------|---------|                               
| **Contact Point Email** | `contact-point-emails/` | `cpe_` | Email address |  
| **Contact Point Phone** | `contact-point-phones/` | `cpp_` | Phone number |   
| **Contact Point Address** | `contact-point-addresses/` | `cpa_` | Physical add
ress |                                                                          
| **Contact Point Consent** | `contact-point-consents/` | `cpc_` | GDPR consent 
record |                                                                        
                                                                                
### 5. Engagement & Messaging                                                   
                                                                                
| Entity Type | Directory | ID Prefix | Purpose |                               
|-------------|-----------|-----------|---------|                               
| **Visitor Session** | `visitors/` | `vis_` | Website visitor tracking |       
| **Contact Chat** | `contact-chats/` | `cch_` | Chat transcript |              
| **iMessage Log** | `imessages/` | `ims_` | iMessage conversation |            
                                                                                
### 6. Supporting Entities                                                      
                                                                                
| Entity Type | Directory | ID Prefix | Purpose |                               
|-------------|-----------|-----------|---------|                               
| **Product** | `products/` | `prd_` | Catalog item |                           
| **Opportunity Line Item** | `line-items/` | `oli_` | Opportunity product |    
| **Quote Line Item** | `quote-lines/` | `qli_` | Quote product |               
| **Asset** | `assets/` | `ast_` | Purchased product |                          
| **Knowledge Article** | `knowledge/` | `kav_` | KB article |                  
| **Document** | `documents/` | `doc_` | File, PDF |                            
| **Blog Post** | `blog/` | `blg_` | Blog content |                             
| **Party Identification** | `party-identifications/` | `pid_` | ID number (SSN,
 passport) |                                                                    
| **Party Source** | `party-sources/` | `psr_` | How party was discovered |     
| **Party Engagement** | `party-engagements/` | `peg_` | Engagement score/histor
y |                                                                             
| **Data Use Purpose** | `data-use-purposes/` | `dup_` | GDPR purpose registry |
                                                                                
## Link Patterns                                                                
                                                                                
### Pattern 1: ResearcherProfile as Hub                                         
                                                                                
ResearcherProfile links to **all** researcher-related data sources:             
                                                                                
```yaml                                                                         
# researcher-profiles/roshan-rao-researcher-profile.md                          
---                                                                             
id: rsp_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
type: researcher-profile                                                        
party_id: '[[parties/roshan-rao]]'                                              
individual_id: '[[individuals/roshan-rao]]'                                     
                                                                                
# External data source links                                                    
orcid_profile: '[[orcid-profiles/roshan-rao]]'                                  
scholar_profile: '[[scholars/roshan-rao]]'                                      
github_profile: '[[github-profiles/rmrao]]'                                     
linkedin_profile: '[[linkedin-profiles/roshan-rao]]'                            
twitter_profile: '[[twitter-profiles/RoshanRao]]'                               
semantic_scholar_profile: '[[semantic-scholar/roshan-rao]]'                     
pubmed_author: '[[pubmed-authors/roshan-rao]]'                                  
arxiv_author: '[[arxiv-authors/roshan-rao]]'                                    
youtube_channel: '[[youtube-channels/protein-ai-podcast]]'                      
                                                                                
# Funding links                                                                 
nih_grants:                                                                     
  - '[[nih-grants/r01-gm123456]]'                                               
  - '[[nih-grants/r01-gm789012]]'                                               
nsf_awards:                                                                     
  - '[[nsf-awards/nsf-award-2024-001]]'                                         
                                                                                
# Event links                                                                   
conferences_attended:                                                           
  - '[[conference-attendees/aaas-2024-roshan-rao]]'                             
  - '[[conference-attendees/neurips-2023-roshan-rao]]'                          
webinars_attended:                                                              
  - '[[webinar-registrations/protein-folding-webinar-2023-roshan-rao]]'         
podcast_appearances:                                                            
  - '[[podcast-guests/lex-fridman-roshan-rao-2023-12]]'                         
                                                                                
# CRM links                                                                     
current_institution: '[[organizations/evolutionaryscale]]'                      
---                                                                             
```                                                                             
                                                                                
**Backlinks** (automatically tracked by Obsidian):                              
- All linked entities automatically show this researcher-profile in their backli
nks panel                                                                       
- Bidirectional navigation works out of the box                                 
                                                                                
### Pattern 2: Cross-Source Links                                               
                                                                                
Data sources link to **each other** when they share a common identifier:        
                                                                                
```yaml                                                                         
# scholars/roshan-rao.md                                                        
---                                                                             
id: sch_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
author_id: LasDaRkAAAAJ                                                         
orcid_id: 0000-0001-2345-6789                                                   
orcid_profile: '[[orcid-profiles/roshan-rao]]'  # Link via ORCID ID             
semantic_scholar: '[[semantic-scholar/roshan-rao]]'  # Link via name match      
---                                                                             
```                                                                             
                                                                                
```yaml                                                                         
# orcid-profiles/roshan-rao.md                                                  
---                                                                             
id: orc_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
orcid_id: 0000-0001-2345-6789                                                   
scholar_profile: '[[scholars/roshan-rao]]'  # Reverse link                      
github_username: rmrao                                                          
github_profile: '[[github-profiles/rmrao]]'  # Link via GitHub username         
---                                                                             
```                                                                             
                                                                                
```yaml                                                                         
# github-profiles/rmrao.md                                                      
---                                                                             
id: ghp_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
username: rmrao                                                                 
orcid_profile: '[[orcid-profiles/roshan-rao]]'  # Link if ORCID mentioned in bio
---                                                                             
```                                                                             
                                                                                
### Pattern 3: Party Hierarchy                                                  
                                                                                
```yaml                                                                         
# parties/roshan-rao.md                                                         
---                                                                             
id: pty_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
type: party                                                                     
party_type: Individual                                                          
---                                                                             
                                                                                
# individuals/roshan-rao.md                                                     
---                                                                             
id: ind_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
type: individual                                                                
party_id: '[[parties/roshan-rao]]'  # Links UP to party                         
---                                                                             
                                                                                
# researcher-profiles/roshan-rao-researcher-profile.md                          
---                                                                             
id: rsp_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
type: researcher-profile                                                        
party_id: '[[parties/roshan-rao]]'  # Links UP to party                         
individual_id: '[[individuals/roshan-rao]]'  # Links UP to individual           
---                                                                             
```                                                                             
                                                                                
**Navigation:**                                                                 
- From Party → See all child entities (individual, researcher-profile) in backli
nks                                                                             
- From Individual → See parent party + sibling researcher-profile               
- From ResearcherProfile → See parent party + individual + all data sources     
                                                                                
### Pattern 4: Co-Author Networks                                               
                                                                                
```yaml                                                                         
# scholars/roshan-rao.md                                                        
---                                                                             
related_authors:                                                                
  - '[[scholars/alexander-rives]]'                                              
  - '[[scholars/tom-sercu]]'                                                    
  - '[[scholars/joshua-meier]]'                                                 
---                                                                             
```                                                                             
                                                                                
```yaml                                                                         
# scholars/alexander-rives.md                                                   
---                                                                             
related_authors:                                                                
  - '[[scholars/roshan-rao]]'  # Reverse link                                   
  - '[[scholars/tom-sercu]]'                                                    
  - '[[scholars/joshua-meier]]'                                                 
---                                                                             
```                                                                             
                                                                                
**Obsidian Graph View:** Shows full co-author network as interconnected graph.  
                                                                                
### Pattern 5: Funding → Researcher                                             
                                                                                
```yaml                                                                         
# nih-grants/r01-gm123456.md                                                    
---                                                                             
id: nih_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
grant_number: R01 GM123456                                                      
principal_investigator: '[[researcher-profiles/roshan-rao-researcher-profile]]' 
co_investigators:                                                               
  - '[[researcher-profiles/alexander-rives-researcher-profile]]'                
institution: '[[organizations/evolutionaryscale]]'                              
---                                                                             
```                                                                             
                                                                                
```yaml                                                                         
# researcher-profiles/roshan-rao-researcher-profile.md                          
---                                                                             
nih_grants:                                                                     
  - '[[nih-grants/r01-gm123456]]'  # Reverse link                               
---                                                                             
```                                                                             
                                                                                
**Query:** Find all researchers with NIH funding:                               
```dataview                                                                     
TABLE nih_grants                                                                
FROM "researcher-profiles"                                                      
WHERE length(nih_grants) > 0                                                    
```                                                                             
                                                                                
### Pattern 6: Conference → Attendees                                           
                                                                                
```yaml                                                                         
# conference-attendees/aaas-2024-roshan-rao.md                                  
---                                                                             
id: cfa_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
conference_name: AAAS 2024                                                      
attendee: '[[researcher-profiles/roshan-rao-researcher-profile]]'               
role: Speaker                                                                   
presentation_title: "Protein Language Models"                                   
---                                                                             
```                                                                             
                                                                                
```yaml                                                                         
# researcher-profiles/roshan-rao-researcher-profile.md                          
---                                                                             
conferences_attended:                                                           
  - '[[conference-attendees/aaas-2024-roshan-rao]]'                             
  - '[[conference-attendees/neurips-2023-roshan-rao]]'                          
---                                                                             
```                                                                             
                                                                                
**Query:** Find all researchers who attended AAAS 2024:                         
```dataview                                                                     
LIST attendee                                                                   
FROM "conference-attendees"                                                     
WHERE contains(conference_name, "AAAS 2024")                                    
```                                                                             
                                                                                
### Pattern 7: Organization → Employees                                         
                                                                                
```yaml                                                                         
# organizations/evolutionaryscale.md                                            
---                                                                             
id: org_01k8ve8hcwdg2jx3p0vmxrh2cy                                              
type: organization                                                              
name: EvolutionaryScale                                                         
---                                                                             
```                                                                             
                                                                                
```yaml                                                                         
# researcher-profiles/roshan-rao-researcher-profile.md                          
---                                                                             
current_institution: '[[organizations/evolutionaryscale]]'                      
---                                                                             
```                                                                             
                                                                                
```yaml                                                                         
# orcid-profiles/roshan-rao.md                                                  
---                                                                             
employment_history:                                                             
  - organization: '[[organizations/evolutionaryscale]]'                         
    role: Research Scientist                                                    
    start_date: 2023-01                                                         
---                                                                             
```                                                                             
                                                                                
**Backlinks on `organizations/evolutionaryscale.md`:** Shows all researchers who
 work there.                                                                    
                                                                                
## Entity Relationship Diagram (ERD)                                            
                                                                                
```                                                                             
                        ┌──────────────┐                                        
                        │    PARTY     │                                        
                        │  (Universal) │                                        
                        └──────┬───────┘                                        
                               │                                                
                ┌──────────────┼──────────────┐                                 
                │              │              │                                 
         ┌──────▼──────┐ ┌────▼─────┐ ┌─────▼──────┐                            
         │ INDIVIDUAL  │ │ORGANIZATION│ │ HOUSEHOLD  │                          
         │             │ │            │ │            │                          
         └──────┬──────┘ └────┬──────┘ └─────┬──────┘                           
                │             │               │                                 
                │             │               │                                 
     ┌──────────▼──────────┐  │               │                                 
     │ RESEARCHER PROFILE  │  │               │                                 
     │    (Intelligence    │  │               │                                 
     │       Hub)          │  │               │                                 
     └──────────┬──────────┘  │               │                                 
                │             │               │                                 
    ┌───────────┼─────────────┼───────────────┘                                 
    │           │             │                                                 
    │  ┌────────▼────────┐    │                                                 
    │  │ CONTACT POINTS  │    │                                                 
    │  │  - Email        │    │                                                 
    │  │  - Phone        │    │                                                 
    │  │  - Address      │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  LINKS TO EXTERNAL      │                                                 
    │  DATA SOURCES:          │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► ORCID PROFILE   │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► SCHOLAR         │    │                                                 
    │  │  (Google)       │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► GITHUB PROFILE  │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► LINKEDIN        │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► TWITTER         │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► SEMANTIC SCHOLAR│    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► PUBMED AUTHOR   │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► ARXIV AUTHOR    │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► NIH GRANTS      │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► NSF AWARDS      │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► CONFERENCES     │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► WEBINARS        │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    ├──► PODCASTS        │    │                                                 
    │  └─────────────────┘    │                                                 
    │                         │                                                 
    │  ┌─────────────────┐    │                                                 
    └──► YOUTUBE         │    │                                                 
       └─────────────────┘    │                                                 
                              │                                                 
       ORGANIZATION PROFILE ◄─┘                                                 
       (Intelligence Hub)                                                       
              │                                                                 
       ┌──────┼──────┐                                                          
       │      │      │                                                          
   PATENTS │ TRIALS │                                                           
   FDA     │ CLIN   │                                                           
   ORG GITHUB REPOS │                                                           
   ORG LINKEDIN     │                                                           
```                                                                             
                                                                                
## Linking Algorithm: Entity Resolution                                         
                                                                                
When importing a new data source, we attempt to link it to existing entities usi
ng these strategies:                                                            
                                                                                
### Strategy 1: Exact ID Match                                                  
                                                                                
```typescript                                                                   
function linkByOrcidId(orcidId: string): string[] {                             
  // Find all entities with matching ORCID ID                                   
  return [                                                                      
    findScholarByOrcidId(orcidId),                                              
    findResearcherProfileByOrcidId(orcidId),                                    
    findOrcidProfileByOrcidId(orcidId),                                         
  ].filter(Boolean);                                                            
}                                                                               
```                                                                             
                                                                                
### Strategy 2: Email Match                                                     
                                                                                
```typescript                                                                   
function linkByEmail(email: string): string[] {                                 
  return [                                                                      
    findScholarByEmail(email),                                                  
    findIndividualByEmail(email),                                               
    findResearcherProfileByEmail(email),                                        
  ].filter(Boolean);                                                            
}                                                                               
```                                                                             
                                                                                
### Strategy 3: Name + Institution Match                                        
                                                                                
```typescript                                                                   
function linkByNameAndInstitution(name: string, institution: string): string[] {
  // Fuzzy name match + institution match                                       
  const candidates = searchEntitiesByName(name);                                
  return candidates.filter(entity =>                                            
    entity.current_institution === institution ||                               
    entity.orcid_profile.employment_history.some(emp =>                         
      emp.organization === institution                                          
    )                                                                           
  );                                                                            
}                                                                               
```                                                                             
                                                                                
### Strategy 4: GitHub Username Match                                           
                                                                                
```typescript                                                                   
function linkByGithubUsername(username: string): string[] {                     
  return [                                                                      
    findOrcidProfileByGithubUsername(username),                                 
    findResearcherProfileByGithubUsername(username),                            
    findScholarByGithubUsername(username),                                      
  ].filter(Boolean);                                                            
}                                                                               
```                                                                             
                                                                                
### Strategy 5: Publication DOI Match                                           
                                                                                
```typescript                                                                   
function linkByPublicationDOI(doi: string): string[] {                          
  // Find authors of a paper with this DOI                                      
  return [                                                                      
    findScholarsWithPublication(doi),                                           
    findOrcidProfilesWithWork(doi),                                             
    findSemanticScholarAuthorsWithPaper(doi),                                   
  ].flat().filter(Boolean);                                                     
}                                                                               
```                                                                             
                                                                                
## Deduplication Strategy                                                       
                                                                                
### Before Creating New Entity                                                  
                                                                                
```typescript                                                                   
async function createResearcherProfile(data: any): Promise<string> {            
  // 1. Check for duplicates by ORCID ID                                        
  if (data.orcid_id) {                                                          
    const existing = findResearcherProfileByOrcidId(data.orcid_id);             
    if (existing) {                                                             
      console.log(`Duplicate found via ORCID: ${existing.id}`);                 
      return existing.id;                                                       
    }                                                                           
  }                                                                             
                                                                                
  // 2. Check for duplicates by email                                           
  if (data.email) {                                                             
    const existing = findResearcherProfileByEmail(data.email);                  
    if (existing) {                                                             
      console.log(`Duplicate found via email: ${existing.id}`);                 
      return existing.id;                                                       
    }                                                                           
  }                                                                             
                                                                                
  // 3. Check for duplicates by scholar ID                                      
  if (data.scholar_id) {                                                        
    const existing = findResearcherProfileByScholarId(data.scholar_id);         
    if (existing) {                                                             
      console.log(`Duplicate found via scholar ID: ${existing.id}`);            
      return existing.id;                                                       
    }                                                                           
  }                                                                             
                                                                                
  // 4. Fuzzy name match (last resort)                                          
  const fuzzyMatches = findResearcherProfilesByFuzzyName(data.name);            
  if (fuzzyMatches.length > 0) {                                                
    console.log(`Possible duplicates found: ${fuzzyMatches.map(m => m.id).join('
, ')}`);                                                                        
    // Prompt user to confirm or link to existing                               
  }                                                                             
                                                                                
  // No duplicates found - create new entity                                    
  return createNewResearcherProfile(data);                                      
}                                                                               
```                                                                             
                                                                                
## Obsidian Integration Features                                                
                                                                                
### 1. Graph View                                                               
                                                                                
**Use Case:** Visualize co-author networks, funding relationships, conference ov
erlap                                                                           
                                                                                
**Example Query:** Show all researchers connected to Roshan Rao                 
- Open `researcher-profiles/roshan-rao-researcher-profile.md`                   
- Click "Open local graph"                                                      
- See:                                                                          
  - ORCID profile (direct link)                                                 
  - Scholar profile (direct link)                                               
  - GitHub profile (direct link)                                                
  - NIH grants (direct link)                                                    
  - Conference attendees (direct link)                                          
  - Co-authors via scholar profile (2 hops)                                     
  - Collaborators via ORCID profile (2 hops)                                    
                                                                                
**Filter Options:**                                                             
- Show only "researcher-profiles" and "scholars" (hide other entity types)      
- Show only nodes with > 5 connections (hide peripheral entities)               
- Color by entity type (orcid-profiles = blue, scholars = green, researcher-prof
iles = red)                                                                     
                                                                                
### 2. Backlinks Panel                                                          
                                                                                
**Use Case:** See all entities that reference current entity                    
                                                                                
**Example:** Open `organizations/evolutionaryscale.md`                          
- Backlinks panel shows:                                                        
  - `researcher-profiles/roshan-rao-researcher-profile.md` (current_institution 
field)                                                                          
  - `orcid-profiles/roshan-rao.md` (employment_history[0].organization)         
  - `orcid-profiles/alexander-rives.md` (employment_history[0].organization)    
  - `nih-grants/r01-gm123456.md` (institution field)                            
                                                                                
### 3. Dataview Queries                                                         
                                                                                
**Use Case:** Complex analytics across all entities                             
                                                                                
**Example 1:** Researchers with NIH funding ending soon                         
```dataview                                                                     
TABLE                                                                           
  file.link as "Researcher",                                                    
  nih_grants[0].title as "Grant",                                               
  nih_grants[0].end_date as "Expires"                                           
FROM "researcher-profiles"                                                      
WHERE length(nih_grants) > 0                                                    
  AND nih_grants[0].end_date < date(today) + dur(6 months)                      
SORT nih_grants[0].end_date ASC                                                 
```                                                                             
                                                                                
**Example 2:** Active GitHub users with h-index > 20                            
```dataview                                                                     
TABLE                                                                           
  file.link as "Researcher",                                                    
  scholar_profile.h_index as "h-index",                                         
  github_profile.contributions_last_year as "Commits"                           
FROM "researcher-profiles"                                                      
WHERE scholar_profile.h_index > 20                                              
  AND github_profile.contributions_last_year > 500                              
SORT scholar_profile.h_index DESC                                               
```                                                                             
                                                                                
**Example 3:** Conference attendee overlap (peripheral influencers)             
```dataview                                                                     
LIST                                                                            
FROM "conference-attendees"                                                     
WHERE contains(conferences_attended, "AAAS 2024")                               
  AND contains(conferences_attended, "NeurIPS 2023")                            
GROUP BY attendee                                                               
```                                                                             
                                                                                
### 4. Search                                                                   
                                                                                
**Use Case:** Full-text search across all entities                              
                                                                                
**Example Searches:**                                                           
- `"protein folding"` - Find all entities mentioning protein folding (works, bio
s, grants)                                                                      
- `path:orcid-profiles "University of California"` - Find ORCID profiles from UC
- `tag:#verified` - Find all verified entities                                  
- `line:(grant_number:R01)` - Find all NIH R01 grants                           
                                                                                
### 5. Templates                                                                
                                                                                
**Use Case:** Standardize entity creation                                       
                                                                                
**Example Template:** `_templates/orcid-profile.md`                             
```markdown                                                                     
---                                                                             
id: <% tp.user.idFor('orcid-profile') %>                                        
type: orcid-profile                                                             
orcid_id: {{ORCID_ID}}                                                          
name: {{NAME}}                                                                  
verified: true                                                                  
imported_at: <% tp.date.now("YYYY-MM-DD HH:mm:ss") %>                           
tags:                                                                           
  - orcid                                                                       
  - verified                                                                    
---                                                                             
                                                                                
# {{NAME}}                                                                      
                                                                                
**ORCID ID:** [{{ORCID_ID}}](https://orcid.org/{{ORCID_ID}})                    
                                                                                
## Education                                                                    
                                                                                
{{EDUCATION_SECTION}}                                                           
                                                                                
## Employment                                                                   
                                                                                
{{EMPLOYMENT_SECTION}}                                                          
                                                                                
## Works                                                                        
                                                                                
{{WORKS_SECTION}}                                                               
                                                                                
## External Identifiers                                                         
                                                                                
{{IDENTIFIERS_SECTION}}                                                         
```                                                                             
                                                                                
### 6. Daily Notes Integration                                                  
                                                                                
**Use Case:** Track daily discoveries and link to entities                      
                                                                                
**Example Daily Note:** `2025-01-30.md`                                         
```markdown                                                                     
# 2025-01-30                                                                    
                                                                                
## Discoveries                                                                  
                                                                                
- Found new researcher: [[researcher-profiles/steven-ness-researcher-profile]]  
  - Imported ORCID: [[orcid-profiles/steven-ness]]                              
  - Career transition: structural biology → bioacoustics                        
  - Added to campaign: [[campaigns/interdisciplinary-researchers]]              
                                                                                
## Imports                                                                      
                                                                                
- Imported 100 scholars from scholarmd                                          
- Linked 50 ORCID profiles                                                      
- Found 20 GitHub profiles                                                      
                                                                                
## Tasks                                                                        
                                                                                
- [ ] Follow up with [[researcher-profiles/roshan-rao-researcher-profile]] on we
binar invite                                                                    
- [ ] Enrich [[researcher-profiles/alex-rives-researcher-profile]] with NIH gran
t data                                                                          
```                                                                             
                                                                                
## Implementation Checklist                                                     
                                                                                
### Phase 1: Core Infrastructure                                                
- [ ] Create all vault directories                                              
- [ ] Define JSON schemas for all entity types                                  
- [ ] Create database tables for all entity types                               
- [ ] Implement `idFor(kind)` for all entity types                              
- [ ] Add all entity types to `Kind` union type and `KIND_DIR` mapping          
                                                                                
### Phase 2: Import Scripts                                                     
- [ ] ORCID import script                                                       
- [ ] Scholar import script (already designed)                                  
- [ ] GitHub import script                                                      
- [ ] LinkedIn import script                                                    
- [ ] Twitter import script                                                     
- [ ] NIH grant import script                                                   
- [ ] NSF award import script                                                   
- [ ] Conference attendee import script                                         
                                                                                
### Phase 3: Linking Logic                                                      
- [ ] Implement entity resolution by ORCID ID                                   
- [ ] Implement entity resolution by email                                      
- [ ] Implement entity resolution by name + institution                         
- [ ] Implement entity resolution by GitHub username                            
- [ ] Implement entity resolution by publication DOI                            
- [ ] Deduplication checks before creating new entities                         
                                                                                
### Phase 4: Obsidian Setup                                                     
- [ ] Configure graph view settings                                             
- [ ] Create dataview query library                                             
- [ ] Create entity templates                                                   
- [ ] Set up daily notes                                                        
- [ ] Configure search presets                                                  
- [ ] Document Obsidian workflows for team                                      
                                                                                
### Phase 5: API Endpoints                                                      
- [ ] GET /api/entities/:type - List all entities of type                       
- [ ] GET /api/entities/:type/:id - Get entity by ID                            
- [ ] POST /api/entities/:type - Create new entity                              
- [ ] PUT /api/entities/:type/:id - Update entity                               
- [ ] DELETE /api/entities/:type/:id - Delete entity                            
- [ ] GET /api/entities/:type/:id/links - Get all linked entities               
- [ ] GET /api/entities/:type/:id/backlinks - Get all entities that link here   
                                                                                
### Phase 6: Validation                                                         
- [ ] Frontmatter validation for all entity types                               
- [ ] Link validation (all [[links]] resolve)                                   
- [ ] Schema validation (AJV)                                                   
- [ ] Duplicate detection                                                       
- [ ] Data quality checks (completeness, consistency)                           
                                                                                
## Success Metrics                                                              
                                                                                
**Data Coverage:**                                                              
- 67K+ scholars imported                                                        
- 10K+ ORCID profiles imported                                                  
- 5K+ GitHub profiles linked                                                    
- 3K+ LinkedIn profiles linked                                                  
- 1K+ NIH grants linked                                                         
- 500+ conferences tracked                                                      
- 100+ podcasts tracked                                                         
                                                                                
**Link Density:**                                                               
- 90%+ of researcher-profiles have 3+ data source links                         
- 70%+ of researcher-profiles have 5+ data source links                         
- 50%+ of researcher-profiles have 7+ data source links                         
- 80%+ of ORCID profiles linked to scholars                                     
- 60%+ of scholars linked to GitHub profiles                                    
                                                                                
**Query Performance:**                                                          
- Graph view loads in <2 seconds for 1000-node subgraph                         
- Dataview queries return in <1 second for 10K entities                         
- Full-text search returns in <2 seconds across 100K entities                   
- Backlinks panel updates in <500ms                                             
                                                                                
**Data Quality:**                                                               
- <1% broken links (all [[links]] resolve)                                      
- <5% duplicate entities                                                        
- 95%+ schema validation pass rate                                              
- 90%+ entities have complete required fields                                   
                                                                                
## Conclusion                                                                   
                                                                                
This architecture treats the vault as a **knowledge graph** where:              
- **Nodes** = Markdown files (one per entity)                                   
- **Edges** = `[[wiki-links]]` (bidirectional via Obsidian backlinks)           
- **Attributes** = YAML frontmatter (structured data)                           
- **Content** = Markdown body (human-readable context)                          
- **Queries** = Dataview (SQL-like) or full-text search                         
- **Visualization** = Graph view (automatic)                                    
- **Version control** = Git (automatic)                                         
                                                                                
Every data source has its own directory. Every entity is self-contained. Every l
ink is explicit and navigable. Every query is either Dataview or SQLite. Every c
hange is git-tracked.                                                           
                                                                                
**This is the way.** 🎉