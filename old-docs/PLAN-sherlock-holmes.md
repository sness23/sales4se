# IMPLEMENTATION PLAN: Sherlock Holmes Intelligence System

## Executive Summary

This document provides a complete, step-by-step implementation plan for building the Sherlock Holmes intelligence system described in `VISION-sherlock-holmes.md`. The plan is organized into 5 major phases over 12 months, with each phase broken down into actionable sprints with clear deliverables, technical specifications, and success criteria.

**Target Timeline:** 12 months from start to self-serve platform
**Team Size Assumption:** 2-3 engineers + 1 domain scientist
**Tech Stack:** TypeScript, Node.js, SQLite, event-sourced architecture (existing FS-CRM), Python (for scientific tools), Cohere/OpenAI for LLMs

---

## Phase 1: Manual Proof of Concept (Months 1-2)

**Goal:** Validate the hypothesis that researchers value unsolicited AI-generated scientific reports about their work.

### Sprint 1.1: Target Identification & Tool Setup (Week 1-2)

**Objectives:**
- Manually identify 10 target researchers
- Set up basic tool execution infrastructure
- Create first report template

**Tasks:**

1. **Manual Target Research (Week 1)**
   - [ ] Review recent papers in Nature Structural Biology, bioRxiv
   - [ ] Focus on: protein structure prediction, membrane proteins, antibody design
   - [ ] Create spreadsheet with:
     - Researcher name, institution, email
     - Paper titles (last 6 months)
     - PDB IDs mentioned in papers
     - Research focus keywords
     - Estimated challenge/problem statement
   - [ ] Select 10 targets with clear structural biology needs

2. **Tool Infrastructure Setup (Week 1-2)**
   - [ ] Set up GPU server/cloud instance (AWS p3.2xlarge or similar)
   - [ ] Install baseline tools:
     - ESM3 (from Meta)
     - AlphaFold2 (DeepMind)
     - ColabFold (fast version)
     - PyMOL for visualization
   - [ ] Create `tools/` directory structure:
     ```
     tools/
       esm3/
         run.py
         requirements.txt
       alphafold/
         run.sh
       visualization/
         generate_report_images.py
     ```
   - [ ] Write tool wrapper scripts that take PDB ID or sequence as input
   - [ ] Test each tool on a known structure (e.g., 1ABC)

3. **Report Template Design (Week 2)**
   - [ ] Create Markdown template: `templates/scientific-report-v1.md`
   - [ ] Sections:
     - Executive Summary
     - Background (researcher's work)
     - Methods (tools used)
     - Results (comparative analysis)
     - Discussion (novel insights)
     - Suggested Next Steps
     - References
   - [ ] Design simple HTML/PDF generator (Pandoc or similar)
   - [ ] Create 3 visualization templates:
     - Structure comparison (overlay)
     - Prediction confidence heatmap
     - Binding site analysis

**Deliverables:**
- Spreadsheet with 10 target researchers
- Working tool execution scripts for ESM3 + AlphaFold2
- Report template (Markdown + HTML/PDF output)

**Success Criteria:**
- Can run ESM3 on a sequence in <10 minutes
- Can generate PDF report with visualizations
- 10 targets identified with clear research problems

### Sprint 1.2: First 5 Reports (Week 3-4)

**Objectives:**
- Manually generate 5 reports
- Send to researchers
- Track initial responses

**Tasks:**

1. **Report Generation (Week 3)**
   - [ ] For each target (do first 5):
     - Download structures from PDB
     - Run ESM3 structure prediction
     - Run AlphaFold2 for comparison
     - Generate PyMOL visualizations
     - Manually write report narrative (with LLM assistance)
     - Review with domain scientist
     - Generate final PDF
   - [ ] Time each step to identify bottlenecks

2. **Delivery Infrastructure (Week 3)**
   - [ ] Set up professional email address: `research@doi.bio`
   - [ ] Create email template for cold outreach:
     ```
     Subject: Insights on your recent work on [Protein X]

     Dr. [Name],

     I came across your recent publication on [Topic] and was intrigued
     by your work on [specific challenge]. We've been developing AI tools
     for macromolecular structure analysis and thought you might find
     this preliminary analysis interesting.

     [Attach PDF report]

     We ran several structure prediction and analysis tools on your
     published structures and noticed [1-2 key insights]. No strings
     attached—we thought this might be useful for your research.

     If you find this valuable and would like similar analyses in the
     future, let me know.

     Best,
     [Your name]
     Research Team, doi.bio
     ```
   - [ ] Set up tracking:
     - Email delivery confirmation (SendGrid or similar)
     - Link tracking for PDF downloads
     - Response tracking spreadsheet

3. **Send & Monitor (Week 4)**
   - [ ] Send first 5 emails (stagger over 1 week)
   - [ ] Track:
     - Email open rate
     - PDF download/view
     - Replies (positive, neutral, negative)
     - Requests for more info
   - [ ] Document all feedback verbatim

**Deliverables:**
- 5 complete scientific reports (PDF)
- 5 emails sent to researchers
- Tracking spreadsheet with responses

**Success Criteria:**
- At least 2/5 researchers open the email
- At least 1/5 researchers respond positively
- Zero spam complaints
- Reports pass domain scientist quality review

### Sprint 1.3: Second Batch & Analysis (Week 5-8)

**Objectives:**
- Generate 5 more reports
- Analyze feedback from first batch
- Refine report template and approach

**Tasks:**

1. **Iterate on Template (Week 5)**
   - [ ] Incorporate feedback from first 5 responses
   - [ ] A/B test two approaches:
     - **Approach A:** Technical deep-dive (for academics)
     - **Approach B:** Executive summary with actionable insights (for biotech)
   - [ ] Update report template based on learnings

2. **Second Batch (Week 5-6)**
   - [ ] Generate 5 more reports for remaining targets
   - [ ] Include 1-2 additional tools if relevant:
     - RoseTTAFold
     - ProteinMPNN (if design-focused)
   - [ ] Send emails with refined messaging

3. **Quantitative Analysis (Week 7-8)**
   - [ ] Compile results from all 10 reports:
     - Response rate
     - Sentiment analysis of replies
     - Time spent on report generation
     - Most valued insights (based on feedback)
   - [ ] Calculate:
     - Cost per report (compute + human time)
     - Estimated conversion rate
     - Required scale to hit revenue targets
   - [ ] Create decision matrix: Go/No-Go on Phase 2

4. **Phase 1 Retrospective (Week 8)**
   - [ ] Team meeting: What worked? What didn't?
   - [ ] Document learnings in `docs/LEARNINGS-phase1.md`
   - [ ] Make Go/No-Go decision on Phase 2

**Deliverables:**
- 5 more reports (total: 10)
- Analysis document with metrics
- Go/No-Go recommendation for Phase 2
- `docs/LEARNINGS-phase1.md`

**Success Criteria:**
- Response rate ≥20% (2/10 researchers engage)
- At least 1 researcher expresses interest in paid service
- Zero negative feedback (spam, complaints)
- Proof that reports provide genuine scientific value

---

## Phase 2: Semi-Automated Detection (Months 3-4)

**Goal:** Automate target identification while keeping report generation human-in-the-loop.

### Sprint 2.1: Data Ingestion Infrastructure (Week 9-12)

**Objectives:**
- Build PubMed ingestion pipeline
- Build PDB activity monitoring
- Store signals in event log

**Tasks:**

1. **New Entity Schemas (Week 9)**
   - [ ] Create `vault/_schemas/Signal.schema.json`:
     ```json
     {
       "$schema": "http://json-schema.org/draft-07/schema#",
       "type": "object",
       "properties": {
         "id": { "type": "string", "pattern": "^sig_[0-9A-Z]{26}$" },
         "type": { "const": "signal" },
         "name": { "type": "string" },
         "source": {
           "type": "string",
           "enum": ["pubmed", "pdb", "website_visit", "patent", "github"]
         },
         "source_id": { "type": "string" },
         "contact_id": { "type": "string", "pattern": "^con_[0-9A-Z]{26}$" },
         "account_id": { "type": "string", "pattern": "^acc_[0-9A-Z]{26}$" },
         "signal_type": {
           "type": "string",
           "enum": ["research_interest", "technical_challenge", "funding_event", "structure_submission"]
         },
         "content": { "type": "string" },
         "confidence": { "type": "number", "minimum": 0, "maximum": 1 },
         "detected_at": { "type": "string", "format": "date-time" },
         "metadata": { "type": "object" }
       },
       "required": ["id", "type", "name", "source", "source_id", "signal_type", "content", "confidence", "detected_at"]
     }
     ```
   - [ ] Create `vault/_schemas/ToolRun.schema.json`:
     ```json
     {
       "$schema": "http://json-schema.org/draft-07/schema#",
       "type": "object",
       "properties": {
         "id": { "type": "string", "pattern": "^run_[0-9A-Z]{26}$" },
         "type": { "const": "tool_run" },
         "name": { "type": "string" },
         "tool_name": { "type": "string" },
         "tool_version": { "type": "string" },
         "target_structure": { "type": "string" },
         "target_sequence": { "type": "string" },
         "contact_id": { "type": "string", "pattern": "^con_[0-9A-Z]{26}$" },
         "signal_id": { "type": "string", "pattern": "^sig_[0-9A-Z]{26}$" },
         "status": {
           "type": "string",
           "enum": ["queued", "running", "completed", "failed"]
         },
         "results_url": { "type": "string", "format": "uri" },
         "started_at": { "type": "string", "format": "date-time" },
         "completed_at": { "type": "string", "format": "date-time" },
         "error": { "type": "string" }
       },
       "required": ["id", "type", "name", "tool_name", "status"]
     }
     ```
   - [ ] Create `vault/_schemas/InsightReport.schema.json`

2. **Update Core CLI (Week 9)**
   - [ ] Add to `src/index.ts`:
     ```typescript
     const KIND_DIR = {
       // ... existing entities ...
       signal: "signals",
       "tool-run": "tool-runs",
       "insight-report": "insight-reports"
     }
     ```
   - [ ] Add ID prefixes to `idFor()`:
     ```typescript
     case "signal": return `sig_${ulid()}`
     case "tool-run": return `run_${ulid()}`
     case "insight-report": return `rpt_${ulid()}`
     ```
   - [ ] Create CLI commands:
     ```bash
     node dist/index.js new signal --source pubmed --source-id "PMID:123456" "Membrane protein folding challenge"
     node dist/index.js new tool-run --tool esm3 --contact con_01xxx --signal sig_01xxx "ESM3 analysis of 1ABC"
     ```

3. **Update Database Schema (Week 10)**
   - [ ] Add to `src/lib/database.ts:createTables()`:
     ```sql
     CREATE TABLE signals (
       id TEXT PRIMARY KEY,
       name TEXT NOT NULL,
       source TEXT NOT NULL,
       source_id TEXT NOT NULL,
       contact_id TEXT,
       account_id TEXT,
       signal_type TEXT NOT NULL,
       content TEXT NOT NULL,
       confidence REAL NOT NULL,
       detected_at TEXT NOT NULL,
       metadata TEXT,
       created_at TEXT DEFAULT CURRENT_TIMESTAMP,
       updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (contact_id) REFERENCES contacts(id),
       FOREIGN KEY (account_id) REFERENCES accounts(id)
     );

     CREATE TABLE tool_runs (
       id TEXT PRIMARY KEY,
       name TEXT NOT NULL,
       tool_name TEXT NOT NULL,
       tool_version TEXT,
       target_structure TEXT,
       target_sequence TEXT,
       contact_id TEXT,
       signal_id TEXT,
       status TEXT NOT NULL,
       results_url TEXT,
       started_at TEXT,
       completed_at TEXT,
       error TEXT,
       created_at TEXT DEFAULT CURRENT_TIMESTAMP,
       updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (contact_id) REFERENCES contacts(id),
       FOREIGN KEY (signal_id) REFERENCES signals(id)
     );

     CREATE TABLE insight_reports (
       id TEXT PRIMARY KEY,
       name TEXT NOT NULL,
       contact_id TEXT,
       signal_id TEXT,
       tool_run_ids TEXT,
       report_url TEXT,
       delivered_at TEXT,
       opened BOOLEAN DEFAULT 0,
       opened_at TEXT,
       responded BOOLEAN DEFAULT 0,
       responded_at TEXT,
       response_sentiment TEXT,
       created_at TEXT DEFAULT CURRENT_TIMESTAMP,
       updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (contact_id) REFERENCES contacts(id),
       FOREIGN KEY (signal_id) REFERENCES signals(id)
     );
     ```
   - [ ] Add cases to `CRMDatabase.applyCreate()`, `applyUpdate()`, `applyDelete()`

4. **PubMed Ingestion Service (Week 10-11)**
   - [ ] Create `src/services/pubmed-ingestion.ts`:
     ```typescript
     export class PubMedIngestionService {
       async fetchRecentPapers(query: string, days: number): Promise<Paper[]>
       async extractSignals(paper: Paper): Promise<Signal[]>
       async createContact(author: Author): Promise<string> // returns contact_id
       async createAccount(institution: Institution): Promise<string>
       async logSignal(signal: Signal): Promise<void>
     }
     ```
   - [ ] Use E-utilities API (https://www.ncbi.nlm.nih.gov/home/develop/api/)
   - [ ] Query examples:
     - "structural biology AND (AlphaFold OR ESM OR structure prediction)"
     - "membrane protein AND (folding OR structure)"
     - "antibody design AND computational"
   - [ ] Rate limiting: 3 requests/second (NCBI requirement)

5. **PDB Activity Monitoring (Week 11)**
   - [ ] Create `src/services/pdb-monitor.ts`
   - [ ] Query PDB GraphQL API for new structure depositions
   - [ ] Focus on structures with:
     - Recent deposition date (last 7 days)
     - Specific methods (X-ray, cryo-EM)
     - Authors with publication history
   - [ ] Create signals for new depositions

6. **Signal Detection with LLMs (Week 11-12)**
   - [ ] Create `src/services/signal-detector.ts`:
     ```typescript
     export class SignalDetector {
       async analyzePaper(paper: Paper): Promise<{
         hasSignal: boolean
         signalType: SignalType
         confidence: number
         content: string
         suggestedTools: string[]
       }>
     }
     ```
   - [ ] LLM prompt template:
     ```
     You are a scientific research analyst specializing in macromolecular
     structural biology. Analyze this research paper and determine if the
     authors would benefit from advanced AI structure prediction tools.

     Paper Title: {title}
     Abstract: {abstract}
     Keywords: {keywords}

     Questions:
     1. Is this paper focused on protein structure, folding, or design?
     2. What structural biology challenge do the authors face?
     3. Would tools like ESM3, AlphaFold, or RoseTTAFold add value?
     4. What specific structures or sequences should we analyze?

     Output JSON:
     {
       "has_signal": true/false,
       "signal_type": "research_interest|technical_challenge|...",
       "confidence": 0.0-1.0,
       "content": "Brief summary of the detected need",
       "suggested_tools": ["esm3", "alphafold2"],
       "target_structures": ["PDB:1ABC"],
       "reasoning": "Why we think this is relevant"
     }
     ```
   - [ ] Use Cohere or OpenAI API
   - [ ] Threshold: Only create signals if confidence > 0.7

7. **Background Worker (Week 12)**
   - [ ] Create `src/services/ingestion-worker.ts`
   - [ ] Runs on schedule (every 6 hours):
     ```typescript
     async function runIngestionCycle() {
       // 1. Fetch papers from PubMed (last 6 hours)
       const papers = await pubmedService.fetchRecentPapers(query, 0.25)

       // 2. For each paper, detect signals
       for (const paper of papers) {
         const analysis = await signalDetector.analyzePaper(paper)
         if (analysis.hasSignal) {
           // 3. Create/find contact and account
           const contactId = await ensureContact(paper.authors[0])
           const accountId = await ensureAccount(paper.institution)

           // 4. Create signal event
           await eventLog.createEvent({
             type: 'create',
             entity_type: 'signal',
             data: {
               source: 'pubmed',
               source_id: paper.pmid,
               contact_id: contactId,
               account_id: accountId,
               signal_type: analysis.signalType,
               content: analysis.content,
               confidence: analysis.confidence,
               detected_at: new Date().toISOString(),
               metadata: {
                 paper_title: paper.title,
                 suggested_tools: analysis.suggestedTools,
                 target_structures: analysis.targetStructures
               }
             }
           })
         }
       }
     }
     ```
   - [ ] Add npm script: `"ingestion:worker": "tsx src/services/ingestion-worker.ts"`
   - [ ] Set up cron job or systemd timer for production

**Deliverables:**
- New entity types: Signal, ToolRun, InsightReport (schemas + DB tables)
- PubMed ingestion service (functional)
- PDB monitoring service
- LLM-based signal detection
- Background worker running every 6 hours
- At least 50 signals detected in first week

**Success Criteria:**
- Can ingest 100+ papers per day from PubMed
- Signal detection accuracy >70% (human review of 20 samples)
- Zero false positives sent to comms-app
- Signals stored in event log and queryable via API

### Sprint 2.2: Comms-App Integration (Week 13-14)

**Objectives:**
- Create Sherlock Holmes channels in comms-app
- Stream signals to channels
- Human review workflow

**Tasks:**

1. **Create Channels (Week 13)**
   - [ ] Add channels to `channelsDb`:
     ```sql
     INSERT INTO channels (id, name, description) VALUES
       ('sherlock-all', '#sherlock-all', 'All detected signals'),
       ('sherlock-protein-folding', '#sherlock-protein-folding', 'Protein folding signals'),
       ('sherlock-drug-discovery', '#sherlock-drug-discovery', 'Drug discovery signals'),
       ('sherlock-antibody', '#sherlock-antibody', 'Antibody design signals'),
       ('sherlock-high-priority', '#sherlock-high-priority', 'High-confidence signals (>0.85)');
     ```
   - [ ] Seed with `scripts/seed-sherlock-channels.ts`

2. **Signal Broadcasting (Week 13)**
   - [ ] Update `src/api.ts` WebSocket handler:
     ```typescript
     // When new signal created, broadcast to appropriate channel
     eventLog.on('event:created', async (event) => {
       if (event.entity_type === 'signal') {
         const signal = event.data

         // Determine channel
         let channelId = 'sherlock-all'
         if (signal.confidence > 0.85) {
           channelId = 'sherlock-high-priority'
         } else if (signal.metadata?.keywords?.includes('folding')) {
           channelId = 'sherlock-protein-folding'
         }
         // ... more routing logic

         // Broadcast to channel
         broadcast({
           type: 'new-signal',
           channel: channelId,
           signal: {
             id: signal.id,
             name: signal.name,
             source: signal.source,
             confidence: signal.confidence,
             content: signal.content,
             contact_name: await getContactName(signal.contact_id),
             suggested_tools: signal.metadata?.suggested_tools || []
           }
         })
       }
     })
     ```

3. **Rich Signal Messages (Week 13)**
   - [ ] Design signal message format in comms-app:
     ```markdown
     🔍 **New Signal Detected** (Confidence: 87%)

     **Researcher:** Dr. Jane Smith (UCSF)
     **Paper:** "Membrane protein folding dynamics" (PMID:12345678)
     **Challenge:** Predicting transmembrane domain stability

     **Suggested Tools:** ESM3, AlphaFold2, ProteinMPNN
     **Target:** PDB:7XYZ

     > "We observed challenges in predicting the stability of the
     > transmembrane domain under different pH conditions..."

     [View Full Paper](https://pubmed.ncbi.nlm.nih.gov/12345678)
     [View Contact](http://localhost:9000/contacts/con_01xxx)

     **Actions:**
     - ✅ Approve Report (run tools + generate report)
     - 🔍 Review Contact (check publication history)
     - ❌ Dismiss Signal
     ```
   - [ ] Add action buttons in comms-app UI

4. **Human Review Workflow (Week 14)**
   - [ ] Add AI assistance in comms-app:
     ```
     User: %co analyze this signal's contact
     AI: Dr. Jane Smith has published 12 papers on membrane proteins
         in the last 3 years, primarily in Nature and PNAS. Her lab
         at UCSF focuses on GPCR structure determination using cryo-EM.
         High-value target. Suggested approach: Run ESM3 + AlphaFold3
         comparison on PDB:7XYZ, focus on pH-dependent stability predictions.
     ```
   - [ ] Implement approval actions:
     ```typescript
     // When user clicks "Approve Report"
     async function approveSignal(signalId: string, selectedTools: string[]) {
       // 1. Create tool run events
       for (const tool of selectedTools) {
         await eventLog.createEvent({
           type: 'create',
           entity_type: 'tool_run',
           data: {
             tool_name: tool,
             signal_id: signalId,
             contact_id: signal.contact_id,
             target_structure: signal.metadata.target_structures[0],
             status: 'queued'
           }
         })
       }

       // 2. Update signal status
       await eventLog.createEvent({
         type: 'update',
         entity_type: 'signal',
         entity_id: signalId,
         data: { status: 'approved' }
       })

       // 3. Notify tool orchestration service
       await toolOrchestrator.queueRuns(signalId)
     }
     ```

5. **Dashboard View (Week 14)**
   - [ ] Add stats view in comms-app sidebar:
     ```
     📊 Sherlock Stats (Last 7 Days)
     - Signals Detected: 156
     - Approved: 23
     - Reports Generated: 18
     - Pending Review: 34
     - Response Rate: 22%
     ```

**Deliverables:**
- 5 Sherlock Holmes channels in comms-app
- Real-time signal streaming to channels
- Approval workflow UI
- AI-assisted signal review

**Success Criteria:**
- Signals appear in comms-app within 5 seconds of detection
- Team can approve/dismiss signals with 1 click
- AI provides useful context for 90% of signals

### Sprint 2.3: Tool Orchestration (Week 15-16)

**Objectives:**
- Automate tool execution based on approved signals
- Queue management for GPU compute
- Result storage

**Tasks:**

1. **Tool Orchestration Service (Week 15)**
   - [ ] Create `src/services/tool-orchestrator.ts`:
     ```typescript
     export class ToolOrchestrator {
       private queue: ToolRun[] = []
       private running: Map<string, ChildProcess> = new Map()

       async queueRun(toolRun: ToolRun): Promise<void>
       async startNextRun(): Promise<void>
       async monitorRun(runId: string): Promise<void>
       async handleCompletion(runId: string, results: any): Promise<void>
       async handleFailure(runId: string, error: Error): Promise<void>
     }
     ```
   - [ ] Queue logic:
     - FIFO for equal priority
     - High-priority signals jump queue
     - Max 2 concurrent GPU jobs
     - Timeout: 30 minutes per tool

2. **Tool Wrappers (Week 15)**
   - [ ] Standardize tool interfaces:
     ```typescript
     interface ToolWrapper {
       name: string
       version: string
       run(input: ToolInput): Promise<ToolOutput>
       estimateTime(input: ToolInput): number // seconds
       estimateCost(input: ToolInput): number // dollars
     }

     interface ToolInput {
       sequence?: string
       structure?: string // PDB ID or file path
       parameters?: Record<string, any>
     }

     interface ToolOutput {
       success: boolean
       results_path: string // local file path
       results_url?: string // S3 or similar
       visualizations: string[] // image paths
       metrics: Record<string, number>
       error?: string
     }
     ```
   - [ ] Implement wrappers:
     - `tools/esm3/wrapper.ts`
     - `tools/alphafold/wrapper.ts`
     - `tools/rosettafold/wrapper.ts`

3. **Result Storage (Week 16)**
   - [ ] Set up S3 bucket or local storage:
     ```
     results/
       {run_id}/
         input.pdb
         esm3_output.pdb
         alphafold_output.pdb
         comparison.png
         metrics.json
         logs.txt
     ```
   - [ ] Update tool run events with results:
     ```typescript
     await eventLog.createEvent({
       type: 'update',
       entity_type: 'tool_run',
       entity_id: runId,
       data: {
         status: 'completed',
         completed_at: new Date().toISOString(),
         results_url: `https://results.doi.bio/${runId}/`,
         metadata: {
           execution_time: 847, // seconds
           cost: 0.23, // dollars
           metrics: results.metrics
         }
       }
     })
     ```

4. **Monitoring & Notifications (Week 16)**
   - [ ] Send updates to comms-app:
     ```
     🚀 Tool Run Started: ESM3 on PDB:7XYZ (Signal: sig_01xxx)
     ⏱️ Estimated time: 12 minutes

     [5 minutes later]
     ✅ Tool Run Completed: ESM3 on PDB:7XYZ
     💰 Cost: $0.18 | ⏱️ Time: 8m 32s
     📊 Confidence: 0.92 | RMSD: 1.2Å
     [View Results](https://results.doi.bio/run_01xxx)

     [If failure]
     ❌ Tool Run Failed: AlphaFold on PDB:7XYZ
     Error: Out of memory (structure too large)
     Retrying with reduced batch size...
     ```

**Deliverables:**
- Tool orchestration service (queuing + execution)
- Standardized tool wrappers for 3 tools
- Result storage system
- Real-time monitoring in comms-app

**Success Criteria:**
- Can run 10 tool executions per day
- <5% failure rate
- Results available within 15 minutes of approval
- All results stored with proper metadata

---

## Phase 3: Automated Report Generation (Months 5-6)

**Goal:** Use LLMs to auto-generate report drafts, with human editing and approval.

### Sprint 3.1: LLM Report Generator (Week 17-20)

**Objectives:**
- Build LLM-powered report generation
- Multi-tool result synthesis
- Scientific narrative creation

**Tasks:**

1. **Report Generator Service (Week 17-18)**
   - [ ] Create `src/services/report-generator.ts`:
     ```typescript
     export class ReportGenerator {
       async generateReport(
         signal: Signal,
         toolRuns: ToolRun[],
         contact: Contact
       ): Promise<ReportDraft>

       async synthesizeResults(toolRuns: ToolRun[]): Promise<Synthesis>
       async writeNarrative(synthesis: Synthesis, context: Context): Promise<string>
       async generateVisualizations(toolRuns: ToolRun[]): Promise<string[]>
       async formatPDF(report: ReportDraft): Promise<Buffer>
     }

     interface ReportDraft {
       id: string
       signal_id: string
       contact_id: string
       sections: {
         executive_summary: string
         background: string
         methods: string
         results: string
         discussion: string
         next_steps: string
       }
       visualizations: string[]
       confidence_score: number
       requires_human_review: boolean
       draft_quality_issues: string[]
     }
     ```

2. **Result Synthesis (Week 17)**
   - [ ] Implement cross-tool comparison:
     ```typescript
     async synthesizeResults(toolRuns: ToolRun[]): Promise<Synthesis> {
       // Collect all metrics
       const metrics = toolRuns.map(run => ({
         tool: run.tool_name,
         confidence: run.metadata.metrics.confidence,
         rmsd: run.metadata.metrics.rmsd,
         plddt: run.metadata.metrics.plddt
       }))

       // LLM prompt for synthesis
       const prompt = `
       You are a computational biologist analyzing structure prediction results.

       Tool Results:
       ${JSON.stringify(metrics, null, 2)}

       Compare these results and identify:
       1. Consensus predictions (where tools agree)
       2. Divergent predictions (where tools disagree)
       3. Novel insights (unique to one tool)
       4. Confidence assessment (overall reliability)
       5. Key findings for the researcher

       Output structured JSON with your analysis.
       `

       return await llm.complete(prompt)
     }
     ```

3. **Narrative Generation (Week 18)**
   - [ ] LLM prompt for each section:
     ```typescript
     // Executive Summary
     const executiveSummaryPrompt = `
     Write a 2-3 sentence executive summary for this structure analysis report.

     Researcher: ${contact.name} (${account.name})
     Research Focus: ${signal.content}
     Key Finding: ${synthesis.keyFindings[0]}

     Tone: Professional, concise, emphasize value/novelty.
     Avoid: Jargon, hype, overclaiming.
     `

     // Background
     const backgroundPrompt = `
     Write a background section (2 paragraphs) that:
     1. Summarizes the researcher's recent work on ${signal.metadata.paper_title}
     2. Identifies the specific structural challenge they face
     3. Explains how AI tools can help

     Research Paper Abstract: ${signal.metadata.abstract}

     Tone: Respectful of their expertise, collaborative not condescending.
     `

     // Methods
     const methodsPrompt = `
     Write a methods section describing the tools used:
     ${toolRuns.map(r => `- ${r.tool_name} (${r.tool_version})`).join('\n')}

     For each tool, briefly explain:
     - What it does
     - Why it's relevant to their research
     - Key parameters used

     Tone: Accessible to structural biologists, not just AI experts.
     `
     ```

4. **Visualization Generation (Week 19)**
   - [ ] Create `src/services/visualization-generator.ts`:
     ```typescript
     export class VisualizationGenerator {
       async generateStructureOverlay(
         structures: string[],
         labels: string[]
       ): Promise<string> // PNG path

       async generateConfidenceHeatmap(
         structure: string,
         confidenceScores: number[]
       ): Promise<string>

       async generateComparisonTable(
         toolRuns: ToolRun[]
       ): Promise<string>
     }
     ```
   - [ ] Use PyMOL Python API for structure visualizations
   - [ ] Use matplotlib for charts/heatmaps

5. **PDF Generation (Week 19)**
   - [ ] Implement with Pandoc or Puppeteer:
     ```typescript
     async formatPDF(report: ReportDraft): Promise<Buffer> {
       // 1. Render Markdown to HTML with custom CSS
       const html = await renderHTML(report)

       // 2. Inject visualizations
       const htmlWithImages = await injectImages(html, report.visualizations)

       // 3. Convert to PDF with Puppeteer
       const browser = await puppeteer.launch()
       const page = await browser.newPage()
       await page.setContent(htmlWithImages)
       const pdf = await page.pdf({
         format: 'A4',
         printBackground: true,
         margin: { top: '1cm', bottom: '1cm', left: '1.5cm', right: '1.5cm' }
       })
       await browser.close()

       return pdf
     }
     ```
   - [ ] Professional styling (LaTeX-inspired)

6. **Quality Checks (Week 20)**
   - [ ] Automated quality assessment:
     ```typescript
     async assessReportQuality(report: ReportDraft): Promise<QualityReport> {
       const issues: string[] = []

       // Check for common issues
       if (report.sections.executive_summary.length > 500) {
         issues.push("Executive summary too long")
       }

       if (report.sections.discussion.includes("AI predicts")) {
         issues.push("Overclaiming AI capabilities")
       }

       if (report.visualizations.length < 2) {
         issues.push("Insufficient visualizations")
       }

       // LLM-based quality check
       const llmAssessment = await llm.complete(`
         Review this scientific report draft for:
         1. Factual accuracy
         2. Appropriate tone
         3. Clarity and conciseness
         4. Scientific rigor

         Report: ${JSON.stringify(report.sections)}

         Output: List any issues or "APPROVED" if high quality.
       `)

       return {
         overall_score: calculateScore(issues, llmAssessment),
         requires_human_review: issues.length > 0 || llmAssessment !== "APPROVED",
         issues: [...issues, ...parseIssues(llmAssessment)]
       }
     }
     ```

**Deliverables:**
- LLM-powered report generator (all sections)
- Multi-tool result synthesis
- Visualization generator (structure overlays, heatmaps)
- PDF formatter
- Quality assessment system

**Success Criteria:**
- Can generate complete report draft in <5 minutes
- 80% of reports pass quality checks
- 20% require only minor human edits
- Reports are scientifically accurate (validated by domain scientist)

### Sprint 3.2: Human Review & Editing (Week 21-22)

**Objectives:**
- Build editing interface in comms-app
- Version control for report drafts
- Approval workflow

**Tasks:**

1. **Draft Review UI (Week 21)**
   - [ ] Add to comms-app:
     ```
     📄 Report Draft Ready for Review

     Signal: Dr. Jane Smith - Membrane Protein Folding
     Tools: ESM3, AlphaFold2
     Quality Score: 8.2/10
     Issues: 1 minor

     [View Draft PDF] [View in Editor]

     Quality Checks:
     ✅ Executive summary length: OK
     ✅ Scientific accuracy: High
     ⚠️ Visualization quality: Could add one more overlay
     ✅ Tone: Professional
     ✅ No overclaiming: OK

     Actions:
     - ✏️ Edit Draft
     - ✅ Approve & Send
     - 🔄 Regenerate Section
     - ❌ Reject (low quality)
     ```

2. **Inline Editor (Week 21)**
   - [ ] Rich text editor for report sections (TipTap or similar)
   - [ ] Side-by-side: Markdown source + PDF preview
   - [ ] AI editing assistance:
     ```
     User: %co make the executive summary more concise
     AI: [regenerates with instruction: "Keep to 2 sentences, focus on key finding"]

     User: %co add a sentence about therapeutic implications
     AI: [inserts paragraph in Discussion section]
     ```

3. **Version Control (Week 22)**
   - [ ] Store report drafts as events:
     ```typescript
     await eventLog.createEvent({
       type: 'create',
       entity_type: 'insight_report',
       data: {
         signal_id: signalId,
         contact_id: contactId,
         tool_run_ids: toolRunIds,
         version: 1,
         status: 'draft',
         sections: reportDraft.sections,
         visualizations: reportDraft.visualizations
       }
     })

     // After edit
     await eventLog.createEvent({
       type: 'update',
       entity_type: 'insight_report',
       entity_id: reportId,
       data: {
         version: 2,
         sections: editedSections,
         edited_by: userId,
         edit_summary: "Made executive summary more concise"
       }
     })
     ```
   - [ ] View diff between versions

4. **Batch Approval (Week 22)**
   - [ ] Allow approving multiple reports at once:
     ```
     📦 Batch Review (5 reports)

     [✓] Dr. Jane Smith - Membrane Protein (Score: 8.2)
     [✓] Dr. John Doe - Antibody Design (Score: 7.8)
     [ ] Dr. Sarah Lee - Protein Folding (Score: 6.5) ⚠️ Needs review
     [✓] Dr. Mike Chen - Drug Discovery (Score: 8.9)
     [✓] Dr. Lisa Wang - Cryo-EM (Score: 8.1)

     [Approve Selected (4)] [Review All]
     ```

**Deliverables:**
- Draft review UI in comms-app
- Inline editor with AI assistance
- Version control for drafts
- Batch approval workflow

**Success Criteria:**
- Human can review and edit report in <10 minutes
- AI editing assistant reduces manual edits by 50%
- Can batch approve 10 reports in <30 minutes

### Sprint 3.3: Delivery System (Week 23-24)

**Objectives:**
- Automated email delivery
- Tracking (opens, clicks, responses)
- Response handling

**Tasks:**

1. **Email Service (Week 23)**
   - [ ] Set up SendGrid or similar:
     ```typescript
     export class EmailDeliveryService {
       async sendReport(
         report: InsightReport,
         contact: Contact
       ): Promise<DeliveryResult>

       async trackOpen(reportId: string): Promise<void>
       async trackClick(reportId: string, link: string): Promise<void>
       async handleResponse(reportId: string, email: Email): Promise<void>
     }
     ```
   - [ ] Email template with tracking:
     ```html
     <html>
       <body>
         <p>Dear Dr. {{contact.name}},</p>

         <p>I came across your recent work on {{paper_title}} and thought
         you might find this analysis interesting.</p>

         <p>We ran several AI structure prediction tools on your published
         structures and identified {{key_finding}}.</p>

         <p><a href="{{report_url}}?track={{report_id}}">View Full Report (PDF)</a></p>

         <p>If you find this valuable, I'd be happy to discuss how we can
         support your research with on-demand compute.</p>

         <p>Best regards,<br>
         {{sender_name}}<br>
         Research Team, doi.bio</p>

         <img src="{{tracking_pixel_url}}" width="1" height="1" />
       </body>
     </html>
     ```

2. **Tracking Infrastructure (Week 23)**
   - [ ] Tracking pixel endpoint:
     ```typescript
     app.get('/track/open/:reportId', (req, res) => {
       const { reportId } = req.params

       eventLog.createEvent({
         type: 'update',
         entity_type: 'insight_report',
         entity_id: reportId,
         data: {
           opened: true,
           opened_at: new Date().toISOString()
         }
       })

       // Return 1x1 transparent pixel
       res.sendFile('tracking-pixel.png')
     })
     ```
   - [ ] Link tracking:
     ```typescript
     app.get('/track/click/:reportId/:link', (req, res) => {
       const { reportId, link } = req.params

       // Log click event
       eventLog.createEvent({
         type: 'create',
         entity_type: 'activity',
         data: {
           type: 'report_click',
           subject: 'Report link clicked',
           related_to_id: reportId,
           description: `Clicked: ${link}`
         }
       })

       // Redirect to actual link
       res.redirect(decodeURIComponent(link))
     })
     ```

3. **Response Handling (Week 24)**
   - [ ] Email webhook (SendGrid inbound parse):
     ```typescript
     app.post('/webhooks/email/inbound', async (req, res) => {
       const { from, subject, text, inReplyTo } = req.body

       // Extract report ID from In-Reply-To header
       const reportId = extractReportId(inReplyTo)

       if (reportId) {
         // Log response
         await eventLog.createEvent({
           type: 'update',
           entity_type: 'insight_report',
           entity_id: reportId,
           data: {
             responded: true,
             responded_at: new Date().toISOString(),
             response_text: text
           }
         })

         // Sentiment analysis
         const sentiment = await analyzeSentiment(text)

         await eventLog.createEvent({
           type: 'update',
           entity_type: 'insight_report',
           entity_id: reportId,
           data: { response_sentiment: sentiment }
         })

         // Notify in comms-app
         broadcast({
           type: 'report-response',
           channel: 'sherlock-high-priority',
           message: `📧 Response from ${from}: "${text.substring(0, 100)}..." (Sentiment: ${sentiment})`
         })

         // If positive sentiment, create opportunity
         if (sentiment === 'positive') {
           await createOpportunityFromResponse(reportId, from, text)
         }
       }

       res.sendStatus(200)
     })
     ```

4. **Analytics Dashboard (Week 24)**
   - [ ] Add to comms-app:
     ```
     📊 Sherlock Analytics (Last 30 Days)

     Reports Sent: 47
     Open Rate: 68% (32/47)
     Click Rate: 43% (20/47)
     Response Rate: 19% (9/47)

     Sentiment Breakdown:
     😊 Positive: 6 (67%)
     😐 Neutral: 2 (22%)
     😞 Negative: 1 (11%)

     Opportunities Created: 4
     Expected Revenue: $12,400

     Top Performing:
     1. Membrane Protein Reports: 85% open rate
     2. Antibody Design: 72% open rate
     3. Cryo-EM: 58% open rate
     ```

**Deliverables:**
- Email delivery service with templates
- Tracking system (opens, clicks, responses)
- Response handling with sentiment analysis
- Analytics dashboard in comms-app

**Success Criteria:**
- Can send 50 emails per day
- Open rate >50%
- Click rate >30%
- Response rate >15%
- Automatic opportunity creation for positive responses

---

## Phase 4: Multi-Channel Intelligence (Months 7-12)

**Goal:** Expand beyond PubMed to multiple data sources, scale to 1000+ reports/month.

### Sprint 4.1: Patent Monitoring (Month 7)

**Objectives:**
- Ingest patent filings
- Detect structural biology patents
- Identify commercial opportunities

**Tasks:**

1. **Patent API Integration**
   - [ ] USPTO API (US patents)
   - [ ] EPO OPS API (European patents)
   - [ ] WIPO API (international patents)

2. **Patent Signal Detection**
   - [ ] Focus on IPC classes:
     - C07K (peptides, proteins)
     - C12N (microorganisms, enzymes)
     - G01N (investigating chemical properties)
   - [ ] LLM analysis of patent claims
   - [ ] Higher value signals (companies vs. academics)

3. **Commercial Opportunity Scoring**
   - [ ] Estimate company size from patent assignee
   - [ ] Score based on:
     - Patent portfolio size
     - Funding (if available)
     - Technology relevance
     - Competitive landscape

**Deliverables:**
- Patent ingestion service
- Commercial opportunity scoring
- Integration with Sherlock channels

### Sprint 4.2: Website Analytics (Month 8)

**Objectives:**
- Track visitors to doi.bio website
- Identify engaged prospects
- Retarget with reports

**Tasks:**

1. **Website Tracking**
   - [ ] Implement analytics (Plausible or similar)
   - [ ] Track:
     - Pages visited
     - Time on site
     - Resources downloaded
     - Demo requests

2. **Visitor Identification**
   - [ ] IP-to-company lookup (Clearbit or similar)
   - [ ] Email capture (newsletter, downloads)
   - [ ] Cookie-based tracking

3. **Behavior-Based Signals**
   - [ ] Create signals for:
     - Visited tool pages (e.g., /tools/esm3)
     - Downloaded whitepapers
     - Watched demo videos
     - Spent >5 minutes on pricing page

4. **Retargeting**
   - [ ] If visitor matches research profile:
     - Send targeted report based on pages visited
     - Example: Visited /tools/alphafold → Send AlphaFold-focused report

**Deliverables:**
- Website analytics integration
- Visitor identification system
- Behavior-based signal generation
- Retargeting campaigns

### Sprint 4.3: Common Crawl Analysis (Month 9)

**Objectives:**
- Analyze web-scale data for structural biology mentions
- Identify researchers not on PubMed
- Discover emerging research areas

**Tasks:**

1. **Common Crawl Querying**
   - [ ] Use Athena or BigQuery to query Common Crawl
   - [ ] Search for:
     - Lab websites mentioning structural biology tools
     - University department pages
     - Conference proceedings
     - Blog posts about protein structure

2. **Entity Extraction**
   - [ ] Extract researcher names, emails, institutions
   - [ ] NER (Named Entity Recognition) with LLMs
   - [ ] Deduplicate against existing contacts

3. **Research Area Trends**
   - [ ] Identify emerging topics:
     - New tools being discussed
     - Hot research areas
     - Underserved niches
   - [ ] Update tool monitoring priorities

**Deliverables:**
- Common Crawl query pipeline
- Entity extraction and deduplication
- Trend analysis reports

### Sprint 4.4: Grant Database Mining (Month 10)

**Objectives:**
- Track NIH/NSF grants in structural biology
- Identify funded researchers (high intent)
- Time outreach to grant cycles

**Tasks:**

1. **Grant API Integration**
   - [ ] NIH RePORTER API
   - [ ] NSF Awards API
   - [ ] UK Research and Innovation API

2. **Funded Researcher Detection**
   - [ ] Query for grants with keywords:
     - "structural biology"
     - "protein structure"
     - "AlphaFold"
     - "cryo-EM"
   - [ ] Extract PI (Principal Investigator) info
   - [ ] Identify new grants (last 90 days)

3. **Grant Cycle Targeting**
   - [ ] High intent: Researchers who just got funded
   - [ ] Timing: Reach out 2-3 months after grant start
   - [ ] Message: "Congrats on your NIH grant! Here's how we can help with the structural biology component"

**Deliverables:**
- Grant database integration
- Funded researcher tracking
- Grant cycle-based outreach

### Sprint 4.5: GitHub & arXiv Monitoring (Month 11)

**Objectives:**
- Track open-source tool releases
- Identify tool developers as potential partners
- Monitor research preprints

**Tasks:**

1. **GitHub Monitoring**
   - [ ] Track repos tagged: `protein-structure`, `alphafold`, `structural-biology`
   - [ ] Detect new tool releases
   - [ ] Identify active contributors (potential hires or partners)

2. **arXiv Ingestion**
   - [ ] Query arXiv API:
     - cs.LG (machine learning)
     - q-bio.BM (biomolecules)
     - physics.bio-ph (biological physics)
   - [ ] Prioritize preprints with code/GitHub links

3. **Tool Developer Outreach**
   - [ ] Approach: Partnership vs. customer acquisition
   - [ ] Offer: "We'd love to feature your tool on our platform"
   - [ ] Benefit: More users for their tool, compute revenue for us

**Deliverables:**
- GitHub monitoring service
- arXiv ingestion (preprints)
- Tool developer partnership pipeline

### Sprint 4.6: Scale Infrastructure (Month 12)

**Objectives:**
- Scale to 1000 reports/month
- Optimize costs
- Improve quality

**Tasks:**

1. **Compute Optimization**
   - [ ] GPU spot instances (AWS, GCP)
   - [ ] Batch processing during off-peak hours
   - [ ] Result caching (don't re-run same structure)

2. **LLM Cost Reduction**
   - [ ] Use smaller models for routine tasks
   - [ ] Cache common prompts
   - [ ] Fine-tune models on report generation task

3. **Quality Improvements**
   - [ ] A/B test report variations
   - [ ] Track which formats get best response rates
   - [ ] Continuously update templates

4. **Team Scaling**
   - [ ] Hire domain scientists for review
   - [ ] Train them on approval workflow
   - [ ] Target: 1 scientist can review 20 reports/day

**Deliverables:**
- Scaled compute infrastructure (handle 50 tool runs/day)
- Optimized LLM usage (50% cost reduction)
- Improved quality metrics (25% better response rate)
- Team of 3 reviewers

---

## Phase 5: Self-Serve Platform (Month 12+)

**Goal:** Allow researchers to request analyses themselves, with automated prioritization.

### Sprint 5.1: Customer Portal (Month 12-13)

**Objectives:**
- Build web portal for researchers
- Self-service analysis requests
- Tiered pricing

**Tasks:**

1. **Portal UI**
   - [ ] Landing page: `https://insights.doi.bio`
   - [ ] Features:
     - Upload sequence or PDB ID
     - Select tools to run
     - View results online
     - Download PDF report

2. **Authentication**
   - [ ] Supabase auth (existing system)
   - [ ] OAuth (Google, ORCID)
   - [ ] Institutional SSO (for university customers)

3. **Pricing Tiers**
   - [ ] Implement from VISION doc:
     - Curious: $49/run
     - Researcher: $299/month (10 runs)
     - Lab: $1,499/month (50 runs)
     - Enterprise: Custom

4. **Payment Processing**
   - [ ] Stripe integration
   - [ ] Usage tracking
   - [ ] Invoicing for enterprise

**Deliverables:**
- Customer portal (web app)
- Authentication + payment system
- Self-service analysis requests

### Sprint 5.2: Automated Prioritization (Month 13-14)

**Objectives:**
- Automatically score and prioritize incoming signals
- Human review only for edge cases
- Scale to 10,000 reports/month

**Tasks:**

1. **Prioritization Model**
   - [ ] Train ML model on historical data:
     - Features: Confidence, source, research area, publication history
     - Label: Response rate (did they engage?)
   - [ ] Score signals 0-100
   - [ ] Auto-approve if score >85

2. **Quality Assurance**
   - [ ] Random sampling: 5% of auto-approved reports reviewed by human
   - [ ] Monitor response rates by approval method
   - [ ] Rollback to human review if quality drops

3. **Feedback Loop**
   - [ ] Continuously retrain model on new data
   - [ ] A/B test: Auto-approved vs. human-reviewed
   - [ ] Optimize for conversion rate

**Deliverables:**
- Automated prioritization model
- QA sampling system
- Continuous improvement pipeline

### Sprint 5.3: Enterprise Features (Month 14-16)

**Objectives:**
- Support large biotech/pharma customers
- Custom tools, SLAs, dedicated support

**Tasks:**

1. **Custom Tool Integration**
   - [ ] Allow customers to bring their own tools
   - [ ] Containerized execution (Docker)
   - [ ] Private result storage

2. **Dedicated Instances**
   - [ ] On-prem deployment option
   - [ ] VPC peering for cloud customers
   - [ ] Data sovereignty compliance

3. **SLA & Support**
   - [ ] 1-hour turnaround for priority analyses
   - [ ] Dedicated Slack channel
   - [ ] Quarterly business reviews

**Deliverables:**
- Enterprise tier features
- On-prem deployment guide
- SLA monitoring dashboard

---

## Success Metrics by Phase

### Phase 1 (Manual PoC)
- **Objective:** Validate value proposition
- **Metrics:**
  - Response rate: ≥20%
  - Positive sentiment: ≥60%
  - Spam complaints: 0
- **Go/No-Go Criteria:** If response rate <15%, pivot approach

### Phase 2 (Semi-Automated)
- **Objective:** Scale detection, prove tool orchestration
- **Metrics:**
  - Signals detected: 50/day
  - Detection accuracy: >70%
  - Reports generated: 50/month
  - Open rate: >50%
  - Click rate: >30%

### Phase 3 (Automated Reports)
- **Objective:** Reduce human time, improve quality
- **Metrics:**
  - Reports generated: 200/month
  - Human editing time: <10 min/report
  - Response rate: >15%
  - Opportunities created: 10/month
  - Revenue: $5,000/month

### Phase 4 (Multi-Channel)
- **Objective:** Diversify sources, scale volume
- **Metrics:**
  - Data sources active: 8+
  - Reports generated: 1,000/month
  - Response rate: >18%
  - Opportunities: 50/month
  - Revenue: $50,000/month

### Phase 5 (Self-Serve)
- **Objective:** Product-market fit, sustainable growth
- **Metrics:**
  - Self-service customers: 100+
  - Reports generated: 10,000/month
  - Automated approval: 80%
  - Response rate (outbound): >20%
  - Conversion rate (inbound): >5%
  - Revenue: $200,000/month
  - Team size: 5 people (was 3)

---

## Technical Architecture Summary

### Core Components

1. **Ingestion Layer** (`src/services/ingestion/`)
   - PubMed, PDB, patents, websites, Common Crawl, GitHub, arXiv
   - Rate limiting, deduplication
   - Outputs: Raw papers, structures, profiles

2. **Signal Detection** (`src/services/signal-detector.ts`)
   - LLM-based analysis
   - Pattern matching
   - Confidence scoring
   - Outputs: Signal events

3. **Tool Orchestration** (`src/services/tool-orchestrator.ts`)
   - Queue management
   - GPU cluster coordination
   - Result storage
   - Outputs: ToolRun events with results

4. **Report Generation** (`src/services/report-generator.ts`)
   - Multi-tool synthesis
   - LLM narrative generation
   - Visualization creation
   - PDF formatting
   - Outputs: InsightReport events

5. **Delivery System** (`src/services/email-delivery.ts`)
   - Email sending (SendGrid)
   - Tracking (opens, clicks, responses)
   - Sentiment analysis
   - Outputs: Activity events, Opportunity events

6. **Portal** (new React app: `insights-app/`)
   - Customer-facing UI
   - Authentication (Supabase)
   - Payment (Stripe)
   - Self-service requests

### Data Model

**New Entity Types:**
- `signal` — Detected research opportunity
- `tool_run` — AI tool execution
- `insight_report` — Generated report

**Entity Relationships:**
```
Signal → ToolRun(s) → InsightReport → Opportunity
  ↓
Contact → Account
```

**Event Flow:**
```
1. Ingestion → Signal event
2. Signal approved → ToolRun event(s)
3. ToolRun completed → Report event
4. Report sent → Activity event
5. Response received → Update Report event
6. Positive response → Opportunity event
```

---

## Resource Requirements

### Team (Phased)

**Phase 1-2 (Months 1-4):**
- 1 Full-stack engineer (backend + infra)
- 1 ML/AI engineer (LLM integration)
- 1 Domain scientist (report review)

**Phase 3-4 (Months 5-12):**
- +1 Frontend engineer (comms-app, portal)
- +1 Domain scientist (scale review)

**Phase 5 (Month 12+):**
- +1 Backend engineer (scale infra)
- +1 DevOps/SRE (production reliability)

**Total Team at Scale:** 7 people

### Infrastructure

**Phase 1-2:**
- 1x GPU server (NVIDIA A100 or similar) — $2,000/month
- LLM API costs (Cohere/OpenAI) — $500/month
- Total: $2,500/month

**Phase 3:**
- 2x GPU servers — $4,000/month
- LLM API — $1,500/month
- Total: $5,500/month

**Phase 4:**
- 5x GPU servers (spot instances) — $6,000/month
- LLM API — $3,000/month
- Database (managed Postgres) — $500/month
- Total: $9,500/month

**Phase 5:**
- 10x GPU servers — $10,000/month
- LLM API — $5,000/month
- CDN + storage — $1,000/month
- Total: $16,000/month

### Budget Summary (12 Months)

| Phase | Duration | Team Cost | Infra Cost | Total |
|-------|----------|-----------|------------|-------|
| 1 | 2 months | $60k | $5k | $65k |
| 2 | 2 months | $60k | $11k | $71k |
| 3 | 2 months | $60k | $11k | $71k |
| 4 | 6 months | $180k | $57k | $237k |
| 5 | (ongoing) | $35k/mo | $16k/mo | $51k/mo |
| **Total (12 mo)** | — | **$360k** | **$84k** | **$444k** |

**Expected Revenue (12 months):**
- Phase 1-2: $0
- Phase 3: $30k (6 opportunities × $5k each)
- Phase 4: $300k (50 opps/mo × $1k avg × 6 mo)
- Phase 5: $400k (100 customers × $4k/yr)
- **Total (12 mo):** $730k

**ROI:** 64% positive in Year 1

---

## Risk Mitigation

### Risk 1: Low Response Rates
**Mitigation:**
- A/B test messaging in Phase 1
- Iterate based on feedback
- Focus on value, not volume
- Fallback: Pivot to inbound marketing (content, SEO)

### Risk 2: Tool Execution Costs Too High
**Mitigation:**
- Start with fast, cheap tools (ESMFold, not AlphaFold3)
- Use spot instances
- Cache results aggressively
- Charge for premium tools upfront

### Risk 3: Report Quality Issues
**Mitigation:**
- Always have human review in Phase 1-3
- Progressive automation with quality gates
- Monitor response rates as quality proxy
- Hire domain experts, not just engineers

### Risk 4: Spam/Reputation Damage
**Mitigation:**
- Low volume initially (<10 emails/week)
- Only high-confidence signals
- Clear opt-out links
- Monitor spam complaint rate
- Use dedicated sending domain (not main domain)

### Risk 5: Ethical Concerns (Unsolicited Analysis)
**Mitigation:**
- Only analyze public data
- Offer opt-out prominently
- Emphasize value, not surveillance
- Transparent about methods
- Respect GDPR/privacy laws

---

## Next Steps (Immediate)

To begin implementation **today**:

1. **Create new branches:**
   ```bash
   git checkout -b feature/sherlock-schemas
   git checkout -b feature/sherlock-ingestion
   ```

2. **Implement Phase 1, Sprint 1.1:**
   - [ ] Create Signal, ToolRun, InsightReport schemas
   - [ ] Update KIND_DIR, idFor() in src/index.ts
   - [ ] Add database tables in src/lib/database.ts
   - [ ] Run `npm run build && npm run reseed`

3. **Manual PoC (Week 1):**
   - [ ] Identify 10 target researchers (manual spreadsheet)
   - [ ] Set up GPU instance (AWS p3.2xlarge)
   - [ ] Install ESM3, AlphaFold2
   - [ ] Create report template

4. **Generate first report (Week 2):**
   - [ ] Pick 1 target
   - [ ] Run tools
   - [ ] Write report manually (with LLM help)
   - [ ] Send email
   - [ ] Wait for response

**First milestone:** 1 report sent + 1 response received → Proves concept

Would you like me to start implementing the schema changes and database updates right now?
