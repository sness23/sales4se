# RESEARCH: Data Sources for Scholar Intelligence

## Overview

This document catalogs **every possible data source** we could integrate into the One Big Happy Vault to build comprehensive intelligence on academic researchers. We're going beyond the obvious (ORCID, Google Scholar) to discover **creative, unconventional signals** that reveal researcher behavior, influence, funding status, career transitions, and buying intent.

## Philosophy: Signals Over Demographics

Traditional CRM: "Who are they?" (name, title, institution)
**Our approach:** "What are they doing?" (publishing, presenting, tweeting, coding, reviewing, moving jobs, running out of funding)

Every data source is a **signal**. The more signals, the richer the intelligence.

---

## Category 1: Academic Identity & Publications

### 1.1 Core Academic Databases

#### **ORCID (Open Researcher and Contributor ID)**
- **URL:** https://orcid.org
- **API:** Yes (RESTful, public + member)
- **Data:** Employment history, education, funding, publications (DOIs), peer review activity, distinctions, memberships
- **Coverage:** ~15 million researchers
- **Vault Directory:** `vault/orcid-profiles/`
- **ID Prefix:** `orc_`
- **Key Insight:** Verified career data, persistent identifier
- **Freshness:** User-updated (varies)
- **Cost:** Free (public API), $5K/year (member API with higher limits)

#### **Google Scholar**
- **URL:** https://scholar.google.com
- **API:** None (requires scraping)
- **Data:** Publications, citations, h-index, i10-index, co-authors, research interests
- **Coverage:** ~67K profiles (our scholarmd vault)
- **Vault Directory:** `vault/scholars/`
- **ID Prefix:** `sch_`
- **Key Insight:** Citation metrics, co-author networks, research influence
- **Freshness:** Auto-updated by Google
- **Cost:** Free (scraping with rate limits)

#### **Scopus (Elsevier)**
- **URL:** https://www.scopus.com
- **API:** Yes (institutional access required)
- **Data:** Publications, citations, author IDs, h-index, affiliation history, subject areas
- **Coverage:** 19.6M authors, 7K+ publishers
- **Vault Directory:** `vault/scopus-authors/`
- **ID Prefix:** `sco_`
- **Key Insight:** Publisher-verified metadata, more accurate than Scholar for recent pubs
- **Freshness:** Updated weekly
- **Cost:** Institutional subscription (~$10K-$50K/year)

#### **Web of Science (Clarivate)**
- **URL:** https://www.webofscience.com
- **API:** Yes (institutional access required)
- **Data:** Publications, citations, ResearcherID, peer review counts, journal editorships
- **Coverage:** Curated high-impact journals
- **Vault Directory:** `vault/wos-researchers/`
- **ID Prefix:** `wos_`
- **Key Insight:** Higher quality than Scopus (more selective), editorial roles signal influence
- **Freshness:** Updated weekly
- **Cost:** Institutional subscription (~$15K-$70K/year)

#### **Semantic Scholar**
- **URL:** https://www.semanticscholar.org
- **API:** Yes (free, no key required)
- **Data:** Papers, citations, author profiles, influential citations, paper topics (AI-extracted)
- **Coverage:** 200M papers, all disciplines
- **Vault Directory:** `vault/semantic-scholar/`
- **ID Prefix:** `ssc_`
- **Key Insight:** AI-powered "influential citations" (not just count, but impact), paper recommendations
- **Freshness:** Real-time
- **Cost:** Free

#### **OpenAlex**
- **URL:** https://openalex.org
- **API:** Yes (free, open source)
- **Data:** Papers, authors, institutions, works, concepts (AI-extracted topics)
- **Coverage:** Aggregates Microsoft Academic, Crossref, ORCID, Unpaywall
- **Vault Directory:** `vault/openalex-authors/`
- **ID Prefix:** `oax_`
- **Key Insight:** Combines multiple sources, open access focus, concept taxonomy
- **Freshness:** Daily updates
- **Cost:** Free

### 1.2 Preprint & Open Access Repositories

#### **arXiv**
- **URL:** https://arxiv.org
- **API:** Yes (OAI-PMH, RSS)
- **Data:** Preprints, authors, versions, submission dates, updates
- **Coverage:** 2.3M papers (physics, math, CS, biology)
- **Vault Directory:** `vault/arxiv-authors/`
- **ID Prefix:** `arx_`
- **Key Insight:** Early access to research (6-12 months before journal), rapid publication = active researcher
- **Freshness:** Real-time
- **Cost:** Free

#### **bioRxiv**
- **URL:** https://www.biorxiv.org
- **API:** Yes (REST API)
- **Data:** Biology preprints, authors, affiliations, metrics
- **Coverage:** 250K+ preprints
- **Vault Directory:** `vault/biorxiv-authors/`
- **ID Prefix:** `bio_`
- **Key Insight:** Life sciences preprints, hot research areas (COVID, CRISPR, protein folding)
- **Freshness:** Real-time
- **Cost:** Free

#### **medRxiv**
- **URL:** https://www.medrxiv.org
- **API:** Yes (same as bioRxiv)
- **Data:** Medical/clinical preprints
- **Coverage:** 50K+ preprints
- **Vault Directory:** `vault/medrxiv-authors/`
- **ID Prefix:** `med_`
- **Key Insight:** Clinical research, public health, medical devices
- **Freshness:** Real-time
- **Cost:** Free

#### **SSRN (Social Science Research Network)**
- **URL:** https://www.ssrn.com
- **API:** Limited
- **Data:** Social science preprints, working papers, authors
- **Coverage:** 1M+ papers (economics, law, business)
- **Vault Directory:** `vault/ssrn-authors/`
- **ID Prefix:** `ssn_`
- **Key Insight:** Economics, finance, business research
- **Freshness:** Real-time
- **Cost:** Free

### 1.3 Government & Medical Databases

#### **PubMed / PubMed Central**
- **URL:** https://pubmed.ncbi.nlm.nih.gov
- **API:** Yes (E-utilities)
- **Data:** Biomedical papers, authors, MeSH terms, PMIDs
- **Coverage:** 36M citations (biomedicine, life sciences)
- **Vault Directory:** `vault/pubmed-authors/`
- **ID Prefix:** `pma_`
- **Key Insight:** MeSH terms reveal specific research areas (diseases, techniques), NIH-funded research
- **Freshness:** Daily updates
- **Cost:** Free

#### **ClinicalTrials.gov**
- **URL:** https://clinicaltrials.gov
- **API:** Yes (REST API)
- **Data:** Clinical trials, principal investigators, sponsors, trial status, diseases studied
- **Coverage:** 470K+ trials
- **Vault Directory:** `vault/clinical-trials/`
- **ID Prefix:** `clt_`
- **Key Insight:** PIs running trials = buying intent (need patient management, data analysis tools), therapeutic areas
- **Freshness:** Updated as trials are registered
- **Cost:** Free

#### **USPTO (Patent Database)**
- **URL:** https://www.uspto.gov
- **API:** Yes (PatentsView API)
- **Data:** Patents, inventors, assignees, claims, citations
- **Coverage:** All US patents
- **Vault Directory:** `vault/patents/`
- **ID Prefix:** `pat_`
- **Key Insight:** Patenting activity = commercialization intent, industry connections
- **Freshness:** Weekly updates
- **Cost:** Free

#### **FDA Approvals Database**
- **URL:** https://www.fda.gov
- **API:** openFDA API
- **Data:** Drug approvals, device clearances, submitters, approval dates
- **Coverage:** All FDA-regulated products
- **Vault Directory:** `vault/fda-approvals/`
- **ID Prefix:** `fda_`
- **Key Insight:** Researchers on approved drugs/devices = successful translational research
- **Freshness:** Real-time
- **Cost:** Free

---

## Category 2: Research Funding

### 2.1 US Federal Funding

#### **NIH RePORTER (Research Portfolio Online Reporting Tools)**
- **URL:** https://reporter.nih.gov
- **API:** Yes (REST API)
- **Data:** Grants, PIs, co-investigators, institutions, award amounts, start/end dates, abstracts, publications
- **Coverage:** All NIH-funded research (~$47B/year)
- **Vault Directory:** `vault/nih-grants/`
- **ID Prefix:** `nih_`
- **Key Insight:** Funding = budget for tools/services, grant end date = re-bid opportunity, abstracts reveal specific needs
- **Freshness:** Updated weekly
- **Cost:** Free

#### **NSF Award Search**
- **URL:** https://www.nsf.gov/awardsearch
- **API:** Yes (XML/JSON feeds)
- **Data:** NSF grants, PIs, co-PIs, institutions, award amounts, abstracts
- **Coverage:** All NSF-funded research (~$9B/year)
- **Vault Directory:** `vault/nsf-awards/`
- **ID Prefix:** `nsf_`
- **Key Insight:** CS/engineering/math focus, equipment grants signal lab expansions
- **Freshness:** Updated weekly
- **Cost:** Free

#### **DOE PAGES (Public Access Gateway for Energy & Science)**
- **URL:** https://www.osti.gov/pages
- **API:** Yes (REST API)
- **Data:** DOE-funded publications, authors, grants, labs
- **Coverage:** DOE national labs + university grants
- **Vault Directory:** `vault/doe-grants/`
- **ID Prefix:** `doe_`
- **Key Insight:** Energy, materials science, computing, physics research
- **Freshness:** Updated weekly
- **Cost:** Free

#### **DARPA / DoD Grant Awards**
- **URL:** https://dodgrantawards.dtic.mil
- **API:** Limited
- **Data:** DoD grants (including DARPA), PIs, institutions, abstracts
- **Coverage:** DoD grants from 2014+
- **Vault Directory:** `vault/dod-grants/`
- **ID Prefix:** `dod_`
- **Key Insight:** High-risk, high-reward research, defense applications, large budgets
- **Freshness:** Updated monthly
- **Cost:** Free

### 2.2 International Funding

#### **European Research Council (ERC)**
- **URL:** https://erc.europa.eu
- **API:** Limited (project database)
- **Data:** ERC grants (Starting, Consolidator, Advanced), PIs, institutions, amounts
- **Coverage:** EU-funded research (~€2B/year)
- **Vault Directory:** `vault/erc-grants/`
- **ID Prefix:** `erc_`
- **Key Insight:** Top European researchers, 5-year grants = stable budgets
- **Freshness:** Updated quarterly
- **Cost:** Free

#### **UK Research and Innovation (UKRI)**
- **URL:** https://gtr.ukri.org
- **API:** Yes (Gateway to Research API)
- **Data:** UK grants (EPSRC, MRC, BBSRC, etc.), PIs, collaborators, amounts, outputs
- **Coverage:** All UKRI-funded research (~£8B/year)
- **Vault Directory:** `vault/ukri-grants/`
- **ID Prefix:** `ukr_`
- **Key Insight:** UK researchers, Brexit effects on collaboration
- **Freshness:** Updated monthly
- **Cost:** Free

#### **Canadian Institutes of Health Research (CIHR)**
- **URL:** https://webapps.cihr-irsc.gc.ca
- **API:** Limited
- **Data:** CIHR grants, PIs, institutions
- **Coverage:** Canadian health research (~$1.2B CAD/year)
- **Vault Directory:** `vault/cihr-grants/`
- **ID Prefix:** `cir_`
- **Key Insight:** Canadian researchers, bilingual (English/French)
- **Freshness:** Updated quarterly
- **Cost:** Free

### 2.3 Private Foundations

#### **Bill & Melinda Gates Foundation**
- **URL:** https://www.gatesfoundation.org
- **API:** Limited (grants database)
- **Data:** Grants, grantees, amounts, purposes
- **Coverage:** Global health, development (~$6B/year)
- **Vault Directory:** `vault/gates-grants/`
- **ID Prefix:** `gat_`
- **Key Insight:** Global health, vaccines, infectious diseases, data sharing requirements
- **Freshness:** Updated quarterly
- **Cost:** Free

#### **Wellcome Trust**
- **URL:** https://wellcome.org
- **API:** Limited (grants awarded)
- **Data:** Grants, researchers, institutions, amounts
- **Coverage:** Biomedical research (~£1.5B/year)
- **Vault Directory:** `vault/wellcome-grants/`
- **ID Prefix:** `wel_`
- **Key Insight:** UK-based, global health focus
- **Freshness:** Updated quarterly
- **Cost:** Free

#### **Howard Hughes Medical Institute (HHMI)**
- **URL:** https://www.hhmi.org
- **API:** None (website scraping)
- **Data:** HHMI investigators, institutions, research areas
- **Coverage:** ~300 investigators (~$800M/year)
- **Vault Directory:** `vault/hhmi-investigators/`
- **ID Prefix:** `hhm_`
- **Key Insight:** Elite US biomedical researchers, long-term funding (5-7 years)
- **Freshness:** Updated annually
- **Cost:** Free

---

## Category 3: Social & Professional Networks

### 3.1 Academic Social Networks

#### **ResearchGate**
- **URL:** https://www.researchgate.net
- **API:** None (requires scraping)
- **Data:** Profiles, publications, RG score, recommendations, questions/answers, institution
- **Coverage:** 20M+ researchers
- **Vault Directory:** `vault/researchgate-profiles/`
- **ID Prefix:** `rgt_`
- **Key Insight:** Researchers seeking collaboration, Q&A reveals pain points, RG score = engagement level
- **Freshness:** Real-time (user-updated)
- **Cost:** Free

#### **Academia.edu**
- **URL:** https://www.academia.edu
- **API:** None (requires scraping)
- **Data:** Profiles, papers, views, followers, research interests
- **Coverage:** 260M+ registered users
- **Vault Directory:** `vault/academia-profiles/`
- **ID Prefix:** `acd_`
- **Key Insight:** Social sciences/humanities focus, paper views = engagement
- **Freshness:** Real-time (user-updated)
- **Cost:** Free

#### **Mendeley**
- **URL:** https://www.mendeley.com
- **API:** Yes (limited)
- **Data:** Profiles, publications, research interests, readers (who's citing)
- **Coverage:** 6M+ researchers
- **Vault Directory:** `vault/mendeley-profiles/`
- **ID Prefix:** `men_`
- **Key Insight:** Reference management users = heavy readers, reader counts = paper popularity
- **Freshness:** Real-time
- **Cost:** Free

### 3.2 Professional Networks

#### **LinkedIn**
- **URL:** https://www.linkedin.com
- **API:** Limited (partnership required)
- **Data:** Profiles, current position, job history, connections, skills, endorsements, posts
- **Coverage:** 930M+ users (includes academics)
- **Vault Directory:** `vault/linkedin-profiles/`
- **ID Prefix:** `lnk_`
- **Key Insight:** Job changes (buying opportunities), industry connections, career transitions (academia → industry)
- **Freshness:** Real-time (user-updated)
- **Cost:** Free (scraping with limits), LinkedIn Recruiter ($140/month)

#### **Twitter / X**
- **URL:** https://twitter.com
- **API:** Yes (expensive: $42K/month Enterprise, or scraping)
- **Data:** Profiles, tweets, followers, engagement, topics, sentiment
- **Coverage:** Significant academic presence (#AcademicTwitter)
- **Vault Directory:** `vault/twitter-profiles/`
- **ID Prefix:** `twt_`
- **Key Insight:** Public opinions, conference live-tweeting, paper announcements, science communication, controversies
- **Freshness:** Real-time
- **Cost:** Free (scraping), $42K/month (API Enterprise)

#### **Mastodon (Federated Social)**
- **URL:** Various instances (e.g., https://fediscience.org, https://mas.to)
- **API:** Yes (ActivityPub, instance-specific APIs)
- **Data:** Profiles, posts, followers, hashtags
- **Coverage:** Growing academic migration from Twitter post-2023
- **Vault Directory:** `vault/mastodon-profiles/`
- **ID Prefix:** `mst_`
- **Key Insight:** Academics fleeing Twitter, science-focused instances, hashtag analysis (#OpenScience, #AcademicChatter)
- **Freshness:** Real-time
- **Cost:** Free

#### **Bluesky**
- **URL:** https://bsky.app
- **API:** Yes (AT Protocol)
- **Data:** Profiles, posts, follows, custom feeds
- **Coverage:** Growing academic presence (Twitter alternative)
- **Vault Directory:** `vault/bluesky-profiles/`
- **ID Prefix:** `bsk_`
- **Key Insight:** Newer platform, tech-savvy early adopters, custom algorithms
- **Freshness:** Real-time
- **Cost:** Free

---

## Category 4: Code & Data Repositories

### 4.1 Code Platforms

#### **GitHub**
- **URL:** https://github.com
- **API:** Yes (REST + GraphQL APIs)
- **Data:** Profiles, repositories, commits, stars, forks, languages, contributions, organizations
- **Coverage:** 100M+ developers (many researchers)
- **Vault Directory:** `vault/github-profiles/`
- **ID Prefix:** `ghp_`
- **Key Insight:** Coding skills, open source contributions, reproducible research, collaboration, tech stack
- **Freshness:** Real-time
- **Cost:** Free (rate limits: 5000 req/hour authenticated)

#### **GitLab**
- **URL:** https://gitlab.com
- **API:** Yes (REST API)
- **Data:** Similar to GitHub
- **Coverage:** 30M+ users
- **Vault Directory:** `vault/gitlab-profiles/`
- **ID Prefix:** `glt_`
- **Key Insight:** Self-hosted GitLab = privacy-conscious researchers, CI/CD usage
- **Freshness:** Real-time
- **Cost:** Free

#### **Bitbucket**
- **URL:** https://bitbucket.org
- **API:** Yes (REST API)
- **Data:** Similar to GitHub
- **Coverage:** 10M+ users
- **Vault Directory:** `vault/bitbucket-profiles/`
- **ID Prefix:** `bit_`
- **Key Insight:** Atlassian ecosystem users, less common in academia
- **Freshness:** Real-time
- **Cost:** Free

### 4.2 Data Repositories

#### **Zenodo**
- **URL:** https://zenodo.org
- **API:** Yes (REST API)
- **Data:** Datasets, software, publications, authors, DOIs, grants
- **Coverage:** 8M+ records (CERN-hosted)
- **Vault Directory:** `vault/zenodo-authors/`
- **ID Prefix:** `zen_`
- **Key Insight:** Open data advocates, EU grant requirements (H2020 mandates Zenodo), software citations
- **Freshness:** Real-time
- **Cost:** Free

#### **Figshare**
- **URL:** https://figshare.com
- **API:** Yes (REST API)
- **Data:** Datasets, figures, presentations, authors, views, downloads
- **Coverage:** 5M+ files
- **Vault Directory:** `vault/figshare-authors/`
- **ID Prefix:** `fig_`
- **Key Insight:** Supplementary data, negative results, gray literature
- **Freshness:** Real-time
- **Cost:** Free

#### **Dryad**
- **URL:** https://datadryad.org
- **API:** Yes (REST API)
- **Data:** Datasets, authors, publications, data citations
- **Coverage:** 50K+ datasets
- **Vault Directory:** `vault/dryad-authors/`
- **ID Prefix:** `dry_`
- **Key Insight:** Journal data availability requirements, ecology/evolution focus
- **Freshness:** Real-time
- **Cost:** Free (viewing), $120 (publishing dataset)

#### **Open Science Framework (OSF)**
- **URL:** https://osf.io
- **API:** Yes (REST API)
- **Data:** Projects, preprints, data, materials, registrations, authors
- **Coverage:** 500K+ projects
- **Vault Directory:** `vault/osf-projects/`
- **ID Prefix:** `osf_`
- **Key Insight:** Preregistration = rigorous methodology, open science advocates, psychology/social sciences focus
- **Freshness:** Real-time
- **Cost:** Free

---

## Category 5: Events & Engagement

### 5.1 Conferences & Workshops

#### **Conference Attendance Lists**
- **Sources:** Conference registration CSVs, attendee directories, badge scans
- **Data:** Attendee name, institution, role (speaker/poster/attendee), session attendance
- **Coverage:** Major conferences (AAAS, NeurIPS, CVPR, ISMB, ASCO, etc.)
- **Vault Directory:** `vault/conference-attendees/`
- **ID Prefix:** `cfa_`
- **Key Insight:** In-person attendance = serious interest, poster presenters = early career, keynotes = influencers
- **Acquisition:** Purchase from conference organizers, partner with professional societies
- **Cost:** $500-$5K per conference list

#### **Conference Proceedings (IEEE, ACM, Springer)**
- **URL:** Various (IEEE Xplore, ACM Digital Library, Springer Link)
- **API:** Yes (varies by publisher)
- **Data:** Conference papers, authors, affiliations, session info
- **Coverage:** CS/engineering conferences
- **Vault Directory:** `vault/conference-papers/`
- **ID Prefix:** `cfp_`
- **Key Insight:** CS researchers, specific subfields (NLP, computer vision, HCI)
- **Freshness:** Post-conference (1-3 months lag)
- **Cost:** Institutional subscriptions

#### **Easychair / ConfTool Data**
- **Sources:** Conference management systems (with permission)
- **Data:** Submissions, reviews, acceptances, PC members, reviewers
- **Coverage:** Varies (thousands of conferences use these platforms)
- **Vault Directory:** `vault/conference-submissions/`
- **ID Prefix:** `cfs_`
- **Key Insight:** Program committee = influence, review activity = domain expertise, submission topics = current research
- **Acquisition:** Partnership with conference organizers
- **Cost:** Negotiable

### 5.2 Webinars & Online Events

#### **Webinar Registration Lists**
- **Sources:** Zoom, GoToWebinar, Crowdcast exports
- **Data:** Registrant name, email, institution, attendance, engagement (Q&A, polls)
- **Coverage:** Our own webinars + partner webinars
- **Vault Directory:** `vault/webinar-registrations/`
- **ID Prefix:** `wrg_`
- **Key Insight:** Topic interest, attendance rate = engagement level, Q&A questions = pain points
- **Acquisition:** Export from webinar platforms
- **Cost:** Free (our own data)

#### **Virtual Conference Platforms (Hopin, Gather, Whova)**
- **Sources:** Platform exports (with permission)
- **Data:** Attendees, sessions attended, booth visits, chat messages, networking connections
- **Coverage:** Virtual/hybrid conferences post-COVID
- **Vault Directory:** `vault/virtual-conference-attendees/`
- **ID Prefix:** `vca_`
- **Key Insight:** Session attendance = specific interests, booth visits = commercial intent, networking = collaboration seeking
- **Acquisition:** Partnership with conference organizers
- **Cost:** Negotiable

### 5.3 Journal Clubs & Reading Groups

#### **Journal Club Websites (BioJC, JC on arXiv)**
- **URL:** Various
- **API:** RSS feeds, web scraping
- **Data:** Papers discussed, participants, comments
- **Coverage:** Academic journal clubs
- **Vault Directory:** `vault/journal-club-participants/`
- **ID Prefix:** `jcp_`
- **Key Insight:** What papers people care about, critical discussions, subfield trends
- **Freshness:** Weekly
- **Cost:** Free

---

## Category 6: Content Creation & Science Communication

### 6.1 Podcasts

#### **Podcast Guest Appearances**
- **Sources:** Podcast RSS feeds, show notes, transcripts
- **Data:** Guest name, episode title, date, topics, transcript (via Whisper API)
- **Coverage:** Science podcasts (Lex Fridman, TWiML, Radiolab, Nature Podcast, Science Friday, etc.)
- **Vault Directory:** `vault/podcast-guests/`
- **ID Prefix:** `pcg_`
- **Key Insight:** Science communicators, public-facing researchers, topics discussed, audience reach
- **Acquisition:** RSS feed parsing + NER for guest extraction
- **Cost:** Free

#### **Podcast Hosting (Researchers as Hosts)**
- **Data:** Podcast name, host, episode count, topics, guests
- **Vault Directory:** `vault/podcast-hosts/`
- **ID Prefix:** `pch_`
- **Key Insight:** Thought leaders, convening power, network access (guests)
- **Acquisition:** RSS feeds, podcast directories (Apple Podcasts, Spotify)
- **Cost:** Free

### 6.2 YouTube & Video

#### **YouTube Channels (Researcher-Owned)**
- **URL:** https://youtube.com
- **API:** Yes (YouTube Data API)
- **Data:** Channel name, subscribers, videos, views, topics, comments
- **Coverage:** Researchers with channels (e.g., 3Blue1Brown, Minute Physics, Veritasium)
- **Vault Directory:** `vault/youtube-channels/`
- **ID Prefix:** `ytc_`
- **Key Insight:** Massive reach, science communication, explainer skills, sponsorship opportunities
- **Freshness:** Real-time
- **Cost:** Free (10K units/day quota)

#### **YouTube Video Appearances (Guest Lectures, Interviews)**
- **Data:** Video title, channel, views, researcher mentions (via transcripts)
- **Vault Directory:** `vault/youtube-appearances/`
- **ID Prefix:** `yta_`
- **Key Insight:** Invited talks, interviews, collaborations
- **Acquisition:** YouTube API + transcript parsing + NER
- **Cost:** Free

#### **TikTok (Science TikTok)**
- **URL:** https://www.tiktok.com
- **API:** Limited (requires partnership)
- **Data:** Profiles, videos, views, engagement, hashtags
- **Coverage:** Growing science communication presence (#ScienceTok, #STEMTok)
- **Vault Directory:** `vault/tiktok-profiles/`
- **ID Prefix:** `ttk_`
- **Key Insight:** Young audience, viral potential, creative communication, early career researchers
- **Freshness:** Real-time
- **Cost:** Scraping (no official free API)

### 6.3 Blogs & Newsletters

#### **Substack Writers**
- **URL:** https://substack.com
- **API:** RSS feeds per publication
- **Data:** Author name, publication name, posts, subscribers (if public), topics
- **Coverage:** Science writers, researchers with newsletters
- **Vault Directory:** `vault/substack-writers/`
- **ID Prefix:** `ssw_`
- **Key Insight:** Thought leadership, subscriber base = influence, monetization = professional sci comm
- **Freshness:** Real-time (RSS)
- **Cost:** Free

#### **Medium Authors**
- **URL:** https://medium.com
- **API:** Limited (RSS per author)
- **Data:** Author name, posts, claps (engagement), publications (e.g., Towards Data Science)
- **Coverage:** Data science, AI/ML focus
- **Vault Directory:** `vault/medium-authors/`
- **ID Prefix:** `mda_`
- **Key Insight:** Tech-savvy researchers, data science practitioners, tutorial writers
- **Freshness:** Real-time (RSS)
- **Cost:** Free

#### **Personal/Lab Blogs**
- **Sources:** Web scraping, RSS discovery
- **Data:** Blog URL, author, posts, topics, update frequency
- **Coverage:** Institutional blogs, personal research blogs
- **Vault Directory:** `vault/research-blogs/`
- **ID Prefix:** `rbl_`
- **Key Insight:** Lab activity, open science advocates, informal writing = personality
- **Acquisition:** Discover via university directories, Google Scholar profiles
- **Cost:** Free

#### **Hacker News, Reddit (r/science, r/MachineLearning)**
- **URL:** https://news.ycombinator.com, https://reddit.com
- **API:** Yes (Hacker News API, Reddit API)
- **Data:** Submissions, comments, upvotes, author profiles
- **Coverage:** Tech-savvy researchers, CS/ML focus
- **Vault Directory:** `vault/hackernews-users/`, `vault/reddit-users/`
- **ID Prefix:** `hnu_`, `rdu_`
- **Key Insight:** What researchers are reading/discussing, pain points in comments, "Show HN" = side projects
- **Freshness:** Real-time
- **Cost:** Free

---

## Category 7: Peer Review & Editorial

### 7.1 Peer Review Platforms

#### **Publons / Web of Science Reviewer Recognition**
- **URL:** https://publons.com (now merged into Web of Science)
- **API:** Yes (Web of Science API)
- **Data:** Peer review counts, journals reviewed for, review dates, verified reviews
- **Coverage:** Reviewers who register reviews on Publons
- **Vault Directory:** `vault/publons-reviewers/`
- **ID Prefix:** `pub_`
- **Key Insight:** Review activity = active in field, multiple journals = breadth, verified reviews = credibility
- **Freshness:** Updated as reviews are logged
- **Cost:** Institutional subscription (Web of Science)

#### **ORCID Peer Review Activity**
- **Source:** ORCID profiles (subset of users share this)
- **Data:** Peer reviews (linked from ORCID), journals, dates
- **Vault Directory:** Already in `vault/orcid-profiles/`
- **Key Insight:** Verified peer review, less common (opt-in)
- **Freshness:** User-updated
- **Cost:** Free (ORCID API)

### 7.2 Editorial Boards

#### **Journal Editorial Board Memberships**
- **Sources:** Journal websites (scraping), publisher databases
- **Data:** Journal name, editorial role (editor, associate editor, editorial board), researcher
- **Coverage:** Major publishers (Springer, Elsevier, Wiley, etc.)
- **Vault Directory:** `vault/editorial-boards/`
- **ID Prefix:** `edb_`
- **Key Insight:** Influence in field, editorial power, journal prestige = researcher prestige
- **Acquisition:** Web scraping journal websites
- **Cost:** Free

#### **Conference Program Committees**
- **Sources:** Conference websites, proceedings
- **Data:** Conference name, year, role (PC chair, PC member, senior PC, area chair)
- **Coverage:** Major conferences
- **Vault Directory:** `vault/program-committees/`
- **ID Prefix:** `pcm_`
- **Key Insight:** Field influence, review load, conference prestige
- **Acquisition:** Web scraping
- **Cost:** Free

---

## Category 8: Teaching & Education

#### **Course Listings (University Directories)**
- **Sources:** University course catalogs, syllabi repositories
- **Data:** Course name, instructor, institution, enrollment, syllabus
- **Coverage:** Public university course listings
- **Vault Directory:** `vault/course-instructors/`
- **ID Prefix:** `crs_`
- **Key Insight:** Teaching load, course topics, textbooks used (buying intent), enrollment = influence
- **Acquisition:** Web scraping university directories
- **Cost:** Free

#### **MOOCs (Coursera, edX, Udacity)**
- **URL:** https://www.coursera.org, https://www.edx.org
- **API:** Limited
- **Data:** Course name, instructor, institution, enrollments, ratings, topics
- **Coverage:** Researchers teaching MOOCs
- **Vault Directory:** `vault/mooc-instructors/`
- **ID Prefix:** `moc_`
- **Key Insight:** Massive reach (10K-100K students), public educators, polished teaching
- **Freshness:** Updated as courses launch
- **Cost:** Free (course data), scraping required

#### **YouTube Edu (Lecture Recordings)**
- **Data:** Lecture series, instructor, university, topic, views
- **Coverage:** MIT OCW, Stanford, Khan Academy, etc.
- **Vault Directory:** Already in `vault/youtube-channels/`
- **Key Insight:** Open educational resources, lecture quality, institutional support
- **Cost:** Free

---

## Category 9: Awards & Recognition

#### **Major Awards Databases**
- **Sources:** Nobel Prize, Fields Medal, Turing Award, MacArthur Fellows, Lasker Awards, Breakthrough Prize, etc.
- **Data:** Award name, year, recipient, citation, institution
- **Coverage:** Top-tier awards
- **Vault Directory:** `vault/awards/`
- **ID Prefix:** `awd_`
- **Key Insight:** Elite researchers, major achievements, media attention, prestige
- **Acquisition:** Award websites (official lists)
- **Cost:** Free

#### **Honorary Degrees**
- **Sources:** University commencement announcements
- **Data:** Degree, institution, year, recipient
- **Vault Directory:** `vault/honorary-degrees/`
- **ID Prefix:** `hnd_`
- **Key Insight:** Recognition, institutional relationships
- **Acquisition:** Web scraping university news
- **Cost:** Free

#### **Fellowship Elections (NAE, NAS, Royal Society, AAAS, etc.)**
- **Sources:** Professional society websites
- **Data:** Society name, election year, fellow name, institution
- **Coverage:** National Academy of Sciences, National Academy of Engineering, AAAS Fellows, Royal Society, etc.
- **Vault Directory:** `vault/fellowships/`
- **ID Prefix:** `fel_`
- **Key Insight:** Peer recognition, career stage (typically mid-late), leadership roles
- **Acquisition:** Society websites (public lists)
- **Cost:** Free

---

## Category 10: Industry & Commercialization

#### **Company Affiliations (Scientific Advisory Boards)**
- **Sources:** Company websites, LinkedIn, press releases
- **Data:** Researcher name, company name, role (SAB member, advisor, consultant), start date
- **Coverage:** Biotech, pharma, AI startups
- **Vault Directory:** `vault/company-advisors/`
- **ID Prefix:** `cad_`
- **Key Insight:** Industry connections, consulting income, startup involvement, commercialization interest
- **Acquisition:** Web scraping, LinkedIn
- **Cost:** Free (scraping)

#### **Startup Founders (Crunchbase, PitchBook)**
- **URL:** https://www.crunchbase.com, https://pitchbook.com
- **API:** Yes (paid)
- **Data:** Company name, founders, funding rounds, investors, valuations
- **Coverage:** Startups founded by researchers
- **Vault Directory:** `vault/startup-founders/`
- **ID Prefix:** `stf_`
- **Key Insight:** Entrepreneurial researchers, VC connections, funding success, exit events
- **Freshness:** Updated as funding rounds close
- **Cost:** $29-$249/month (Crunchbase), enterprise pricing (PitchBook)

#### **Patent Licensing Data**
- **Sources:** University tech transfer offices, USPTO PAIR data
- **Data:** Patent number, inventors, assignee, licensee, license type (exclusive/non-exclusive)
- **Coverage:** University-owned patents
- **Vault Directory:** `vault/patent-licenses/`
- **ID Prefix:** `ptl_`
- **Key Insight:** Commercialized research, revenue-generating patents, industry partnerships
- **Acquisition:** FOIA requests, tech transfer office reports
- **Cost:** Free (public records)

---

## Category 11: Media & Press

#### **Press Releases (EurekAlert, ScienceDaily)**
- **URL:** https://www.eurekalert.org, https://www.sciencedaily.com
- **API:** RSS feeds
- **Data:** Press release title, date, institution, researchers mentioned, topics
- **Coverage:** Research press releases from universities, journals
- **Vault Directory:** `vault/press-releases/`
- **ID Prefix:** `prs_`
- **Key Insight:** Newsworthy research, institutional PR support, media training
- **Freshness:** Real-time (RSS)
- **Cost:** Free

#### **News Mentions (Google News API, NewsAPI)**
- **URL:** https://newsapi.org
- **API:** Yes (paid)
- **Data:** Article title, publication, date, mentions of researcher names
- **Coverage:** Major news outlets
- **Vault Directory:** `vault/news-mentions/`
- **ID Prefix:** `nws_`
- **Key Insight:** Public visibility, controversy, policy relevance, media-savvy researchers
- **Freshness:** Real-time
- **Cost:** $449/month (NewsAPI Business)

#### **Wikipedia Pages**
- **URL:** https://en.wikipedia.org
- **API:** Yes (MediaWiki API)
- **Data:** Page title, content, edit history, page views, references
- **Coverage:** Notable researchers with Wikipedia pages
- **Vault Directory:** `vault/wikipedia-pages/`
- **ID Prefix:** `wkp_`
- **Key Insight:** Notability (Wikipedia standards = significant achievements), page views = public interest, edits = controversies
- **Freshness:** Real-time
- **Cost:** Free

---

## Category 12: Geographic & Mobility Data

#### **Institutional Directories**
- **Sources:** University faculty directories
- **Data:** Researcher name, department, lab/office location, phone, email, lab website
- **Coverage:** All major universities
- **Vault Directory:** `vault/institutional-directory-entries/`
- **ID Prefix:** `ide_`
- **Key Insight:** Current location, department, lab space (size/equipment), contact info
- **Acquisition:** Web scraping university directories
- **Cost:** Free

#### **Lab Websites**
- **Sources:** Direct links from Google Scholar, ORCID, institutional directories
- **Data:** Lab members, research focus, publications, funding acknowledgments, equipment, open positions
- **Coverage:** PIs with lab websites
- **Vault Directory:** `vault/lab-websites/`
- **ID Prefix:** `lbw_`
- **Key Insight:** Lab size (hiring = budget), equipment lists (tech stack), open positions (expansion), research focus
- **Acquisition:** Web scraping
- **Cost:** Free

#### **Conference Hotel Bookings (Partnership Data)**
- **Sources:** Hotel loyalty programs, conference hotel blocks
- **Data:** Researcher name, conference, hotel, dates
- **Coverage:** Requires partnership with hotels/conferences
- **Vault Directory:** `vault/conference-travel/`
- **ID Prefix:** `ctv_`
- **Key Insight:** Conference attendance confirmation, travel patterns, loyalty tiers
- **Acquisition:** Partnership with hotel chains (Marriott, Hilton)
- **Cost:** Negotiable (data partnership)

---

## Category 13: Equipment & Purchasing

#### **Equipment Grants (NSF MRI, NIH S10)**
- **Sources:** NSF Award Search, NIH RePORTER
- **Data:** Equipment type, cost, PI, institution, award date
- **Coverage:** Major equipment purchases ($50K+)
- **Vault Directory:** `vault/equipment-grants/`
- **ID Prefix:** `eqg_`
- **Key Insight:** Lab expansions, new capabilities, equipment needs, future service contracts
- **Acquisition:** NSF/NIH APIs (filter by program: MRI, S10)
- **Cost:** Free

#### **University Purchasing Records (FOIA Requests)**
- **Sources:** State university purchasing databases (public records)
- **Data:** Item purchased, vendor, cost, department, date
- **Coverage:** Public universities only
- **Vault Directory:** `vault/university-purchases/`
- **ID Prefix:** `upr_`
- **Key Insight:** What tools/software researchers buy, vendor preferences, budget levels
- **Acquisition:** FOIA requests to state universities
- **Cost:** Free (FOIA), time-intensive

---

## Category 14: Collaborations & Networks

#### **Co-Authorship Networks**
- **Sources:** Google Scholar, Scopus, Semantic Scholar
- **Data:** Already in scholar/ORCID profiles (related_authors field)
- **Vault Directory:** Computed from `vault/scholars/` and `vault/orcid-profiles/`
- **Key Insight:** Collaboration patterns, co-author centrality, interdisciplinary connections
- **Cost:** Free

#### **Shared Grant Networks**
- **Sources:** NIH RePORTER, NSF Awards (co-investigator fields)
- **Data:** Co-PIs, collaborators, consultants, co-investigators
- **Vault Directory:** Computed from `vault/nih-grants/`, `vault/nsf-awards/`
- **Key Insight:** Funding collaborations, multi-institutional projects, core facilities
- **Cost:** Free

#### **Email Domains (Institutional Affiliations)**
- **Sources:** Google Scholar, ORCID, PubMed (verified emails)
- **Data:** Email domain → institution mapping
- **Coverage:** Researchers with public emails
- **Vault Directory:** Extracted from other profiles
- **Key Insight:** Institution changes (job switches), multi-affiliations, email availability
- **Cost:** Free

---

## Category 15: Alternative Metrics (Altmetrics)

#### **Altmetric.com**
- **URL:** https://www.altmetric.com
- **API:** Yes (paid)
- **Data:** Altmetric scores, mentions (news, blogs, Twitter, policy docs), attention over time
- **Coverage:** Papers with DOIs
- **Vault Directory:** `vault/altmetric-data/`
- **ID Prefix:** `alt_`
- **Key Insight:** Social media buzz, policy impact, news coverage, public engagement
- **Freshness:** Real-time
- **Cost:** Free (basic), enterprise pricing for API

#### **PlumX Metrics**
- **URL:** https://plumanalytics.com
- **API:** Yes (via Elsevier)
- **Data:** Usage, captures, mentions, social media, citations
- **Coverage:** Papers, datasets, software
- **Vault Directory:** `vault/plumx-metrics/`
- **ID Prefix:** `plm_`
- **Key Insight:** Data/software impact, usage beyond citations, downloads
- **Freshness:** Updated daily
- **Cost:** Institutional subscription

---

## Category 16: Sentiment & Reputation

#### **RateMyProfessors**
- **URL:** https://www.ratemyprofessors.com
- **API:** None (requires scraping)
- **Data:** Professor ratings, difficulty, "would take again", reviews, tags (e.g., "tough grader", "caring")
- **Coverage:** US/Canada professors
- **Vault Directory:** `vault/ratemyprofessors/`
- **ID Prefix:** `rmp_`
- **Key Insight:** Teaching quality, student sentiment, personality signals
- **Freshness:** User-updated
- **Cost:** Free (scraping)

#### **Retraction Watch Database**
- **URL:** https://retractiondatabase.org
- **API:** Limited (database download)
- **Data:** Retracted papers, authors, reasons, journals, dates
- **Coverage:** 30K+ retractions
- **Vault Directory:** `vault/retractions/`
- **ID Prefix:** `ret_`
- **Key Insight:** Research integrity issues, high-risk researchers (fraud, errors), journal quality
- **Freshness:** Updated monthly
- **Cost:** Free (for research purposes)

#### **PubPeer (Post-Publication Peer Review)**
- **URL:** https://pubpeer.com
- **API:** None (scraping)
- **Data:** Paper comments, critiques, author responses
- **Coverage:** Papers with PubPeer comments
- **Vault Directory:** `vault/pubpeer-comments/`
- **ID Prefix:** `ppc_`
- **Key Insight:** Controversial papers, post-pub issues, defensive vs. responsive authors
- **Freshness:** Real-time
- **Cost:** Free

---

## Category 17: Unconventional / Creative Sources

#### **Strava (Fitness Tracking for Academics)**
- **URL:** https://www.strava.com
- **API:** Yes (Strava API)
- **Data:** Public activity locations, routes, clubs, achievements
- **Coverage:** Researchers who use Strava
- **Vault Directory:** `vault/strava-profiles/`
- **ID Prefix:** `str_`
- **Key Insight:** Work-life balance, conference city visits (tracking travel), university running clubs (social connections), health consciousness
- **Acquisition:** Public Strava profiles (privacy-respecting)
- **Cost:** Free (API rate limits)

#### **Goodreads (Reading Habits)**
- **URL:** https://www.goodreads.com
- **API:** Limited (deprecated)
- **Data:** Books read, ratings, reviews, to-read lists
- **Coverage:** Researchers on Goodreads
- **Vault Directory:** `vault/goodreads-profiles/`
- **ID Prefix:** `gdr_`
- **Key Insight:** Interests beyond research, methodology books = learning new skills, textbooks = teaching
- **Acquisition:** Scraping
- **Cost:** Free

#### **Chess.com / Lichess (Strategy Games)**
- **URL:** https://www.chess.com, https://lichess.org
- **API:** Yes (both have APIs)
- **Data:** Username, rating, games played, tactics training
- **Coverage:** Researchers who play chess online
- **Vault Directory:** `vault/chess-profiles/`
- **ID Prefix:** `chs_`
- **Key Insight:** Analytical thinking, strategic mindset, online handle linking (usernames often match GitHub/Twitter)
- **Cost:** Free

#### **Untappd (Beer Check-ins)**
- **URL:** https://untappd.com
- **API:** Yes (Untappd API)
- **Data:** Beer check-ins, locations, ratings, friends
- **Coverage:** Researchers who use Untappd
- **Vault Directory:** `vault/untappd-profiles/`
- **ID Prefix:** `unt_`
- **Key Insight:** Conference socializing (check-ins at conference cities), brewery locations = where they live/travel, social drinkers
- **Acquisition:** Public Untappd profiles
- **Cost:** Free

#### **Spotify Artist Pages (Researcher Musicians)**
- **URL:** https://open.spotify.com
- **API:** Yes (Spotify Web API)
- **Data:** Artist name, tracks, streams, playlists
- **Coverage:** Researchers who are also musicians (rare but interesting)
- **Vault Directory:** `vault/spotify-artists/`
- **ID Prefix:** `spf_`
- **Key Insight:** Creative outlets, interdisciplinary thinking, music + science (e.g., Brian May = astrophysicist + Queen guitarist)
- **Cost:** Free

#### **Etsy / Redbubble (Science Merch Creators)**
- **URL:** https://www.etsy.com, https://www.redbubble.com
- **API:** Limited (Etsy API requires approval)
- **Data:** Shop name, products, sales, reviews
- **Coverage:** Researchers selling science art, diagrams, educational materials
- **Vault Directory:** `vault/science-merch-creators/`
- **ID Prefix:** `smc_`
- **Key Insight:** Science communication, side income, design skills, audience engagement
- **Acquisition:** Search for science keywords + shop owner research
- **Cost:** Free (scraping)

#### **Patreon (Science Content Monetization)**
- **URL:** https://www.patreon.com
- **API:** Yes (Patreon API v2)
- **Data:** Creator name, tier prices, patron count, posts
- **Coverage:** Science YouTubers, podcasters, writers with Patreon
- **Vault Directory:** `vault/patreon-creators/`
- **ID Prefix:** `ptr_`
- **Key Insight:** Full-time science communicators, monetization success, superfan engagement
- **Cost:** Free (public data)

#### **Kickstarter / Indiegogo (Research-Related Crowdfunding)**
- **URL:** https://www.kickstarter.com, https://www.indiegogo.com
- **API:** Limited
- **Data:** Project name, creator, funding goal, backers, success
- **Coverage:** Researchers crowdfunding equipment, expeditions, outreach
- **Vault Directory:** `vault/crowdfunding-projects/`
- **ID Prefix:** `cfw_`
- **Key Insight:** Public engagement, grassroots funding, unconventional projects (e.g., #SciFund)
- **Acquisition:** Search + scraping
- **Cost:** Free

---

## Prioritization Framework

### Tier 1: Must-Have (Implement First)
1. **ORCID** - Authoritative, persistent IDs, verified career data
2. **Google Scholar** - Citations, h-index, co-authors (already have 67K)
3. **NIH RePORTER** - Funding = buying intent
4. **GitHub** - Code = technical skills, collaboration
5. **LinkedIn** - Job changes = buying opportunities

### Tier 2: High-Value (Implement Next)
6. **Semantic Scholar** - Free, comprehensive, AI-powered
7. **PubMed** - Biomedical focus, MeSH terms
8. **NSF Awards** - CS/engineering funding
9. **Conference Attendees** - In-person engagement
10. **arXiv / bioRxiv** - Preprints = early research signals

### Tier 3: Specialized (Niche But Valuable)
11. **ClinicalTrials.gov** - PIs running trials
12. **Patents (USPTO)** - Commercialization intent
13. **Scopus / Web of Science** - Publisher-verified metadata
14. **Twitter / Mastodon** - Public opinions, science communication
15. **YouTube** - Video content creators

### Tier 4: Engagement Signals
16. **Webinar Registrations** - Our own data
17. **Podcast Appearances** - Public intellectuals
18. **Substack / Medium** - Writers, thought leaders
19. **ResearchGate / Academia.edu** - Academic social networks
20. **Editorial Boards** - Influence in field

### Tier 5: Experimental / Creative
21. **Wikipedia** - Notability signals
22. **Altmetric / PlumX** - Social media buzz
23. **RateMyProfessors** - Teaching quality
24. **Retraction Watch** - Research integrity
25. **Strava / Goodreads / Chess.com** - Personal interests (fun!)

---

## Data Integration Strategy

### Phase 1: Core Academic Sources (Months 1-2)
- ORCID, Scholar, Semantic Scholar, OpenAlex
- **Goal:** 67K scholars + 10K ORCID profiles with full academic histories

### Phase 2: Funding & Career (Months 3-4)
- NIH, NSF, DOE, LinkedIn
- **Goal:** Identify researchers with grants, track job changes

### Phase 3: Code & Preprints (Months 5-6)
- GitHub, arXiv, bioRxiv, Zenodo
- **Goal:** Link technical skills, identify open science advocates

### Phase 4: Events & Engagement (Months 7-9)
- Conference attendees, webinars, podcasts, YouTube
- **Goal:** Track in-person/virtual engagement, identify science communicators

### Phase 5: Social & Media (Months 10-12)
- Twitter, Mastodon, press releases, news mentions
- **Goal:** Monitor public discourse, identify controversies, track media visibility

### Phase 6: Industry & Commercialization (Months 13-15)
- Patents, startups, company advisors, equipment grants
- **Goal:** Identify entrepreneurial researchers, commercialization intent

### Phase 7: Advanced & Experimental (Months 16+)
- Altmetrics, editorial boards, retractions, creative sources (Strava, Goodreads, etc.)
- **Goal:** Holistic researcher profiles, unconventional signals

---

## Success Metrics by Data Source

### Coverage Goals (Year 1)
- 67K+ scholars (Google Scholar)
- 10K+ ORCID profiles
- 5K+ GitHub profiles
- 3K+ LinkedIn profiles
- 1K+ NIH grants
- 500+ NSF awards
- 500+ arXiv authors
- 100+ conference attendance lists
- 50+ podcast guest lists

### Link Density Goals
- 90% of researcher-profiles have 3+ data source links
- 70% of researcher-profiles have 5+ data source links
- 50% of researcher-profiles have 7+ data source links
- 30% of researcher-profiles have 10+ data source links

### Query Capabilities Unlocked
- "Find all structural biologists with NIH funding ending in 6 months"
- "Show me researchers who changed jobs in the last year with active GitHub repos"
- "List podcast guests who are also conference speakers and have h-index > 20"
- "Find peripheral influencers (co-authors in different fields) for target researcher"
- "Identify researchers with both patents and DARPA grants (defense applications)"

---

## Legal & Ethical Considerations

### Data Access Rights
- **Public APIs:** ORCID, GitHub, PubMed, NIH, NSF (free, rate-limited)
- **Institutional Subscriptions:** Scopus, Web of Science (expensive, requires license)
- **Scraping (Public Data):** Google Scholar, LinkedIn, conference websites (respect robots.txt, rate limit)
- **Purchased Data:** Conference lists, Crunchbase, NewsAPI (pay per dataset/subscription)

### Privacy Considerations
- **Public Profiles Only:** No scraping of private social media posts
- **Researcher Consent:** For webinars/conferences we host, inform attendees data is used for outreach
- **GDPR Compliance:** Right to deletion, data portability, consent tracking (see `vault/contact-point-consents/`)
- **Sensitive Data Exclusion:** No health data, financial details, personal addresses (use institutional only)

### Ethical Use
- **Benefit Researchers:** Data used to connect researchers with relevant tools/collaborations
- **No Surveillance:** Not tracking personal activities, only professional/public data
- **Transparency:** Researchers can see what data we have (provide profile export)
- **Opt-Out:** Researchers can request removal from database

---

## Conclusion

**The One Big Happy Vault can integrate 50+ data sources, creating the most comprehensive researcher intelligence platform ever built.**

Every data source = new directory. Every researcher = hub connecting 10-50 data sources. Every query = cross-source insights (funding + code + conferences + social media).

This isn't just a CRM. It's a **research intelligence graph** that reveals:
- Who's running out of funding (re-bid opportunities)
- Who's changing jobs (buying windows)
- Who's the peripheral influencer for target researcher (Simon, Derek)
- Who's presenting at conferences (in-person outreach)
- Who's coding on GitHub (technical users)
- Who's podcasting (science communicators)
- Who's patenting (commercialization intent)

**Next Steps:**
1. Start with Tier 1 sources (ORCID, Scholar, NIH, GitHub, LinkedIn)
2. Build import scripts for each source
3. Link entities via ORCID ID, email, name+institution
4. Query with Dataview/SQLite for insights
5. Expand to Tier 2-5 sources

**The vault is waiting. Let's fill it with signals.** 🎯
