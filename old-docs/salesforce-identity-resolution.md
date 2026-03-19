Salesforce Data Cloud (Customer 360) Identity Resolution — Deep Dive
This document explains how deduplication works in Data Cloud (formerly Salesforce CDP) via Identity Resolution. It covers concepts, the UI, configuration patterns (deterministic + fuzzy), survivorship (reconciliation), real-time options, outputs (Unified DMOs), monitoring, limits, and rollout tips.

1) What Identity Resolution Does
Goal: unify person (and account/household) data from many systems into a Unified Profile (“golden profile”) you can segment and activate. Identity Resolution links source records that refer to the same real-world entity and then reconciles conflicting attributes into a single set of values. 
Trailhead

How it works (at a glance):

You create an Identity Resolution Ruleset that contains Match Rules and Reconciliation Rules.

Data Cloud runs the ruleset to produce Unified DMOs (e.g., Unified Individual) plus link/contact-point objects. 
Salesforce
+2
Salesforce
+2

2) Key Concepts & Data Model Objects (DMOs)
Match Rules: logic to decide which profiles “belong together” (deterministic matches like exact IDs/emails/phones, and fuzzy matches for names/addresses, etc.). Each rule has one or more criteria and thresholds. 
Salesforce

Reconciliation Rules: decide which value survives when sources conflict (e.g., Last Updated, Most Frequent, Source Priority). 
Salesforce

Unified Objects produced by a run (common for Individuals):

Unified Individual (the golden profile)

Individual Link (links from unified profile to the original sources)

Contact Point (unified emails/phones) 
Salesforce

Implicit deterministic key: if records share the same Individual ID, Data Cloud unifies them even if other match rules aren’t met (implicit match rule). 
Salesforce

3) Where to Configure It in the UI
App Launcher → Data Cloud → Identity Resolution

Click New → Create New Ruleset → choose the entity (e.g., Individual).

Define Match Rules (deterministic & fuzzy), then define Reconciliation Rules.

Preview/Simulate to validate groupings, then Activate to generate Unified Profiles. 
Trailhead

Tip: You can later use Unified Individual as the primary DMO in Profile Data Graphs (for Personalization/activation) so downstream use always sees the reconciled profile. 
Salesforce

4) Typical Configuration Patterns
A. Deterministic “hard keys”
Same Individual/Party/Customer ID across systems → unify directly.

Exact email (normalized), exact phone (E.164), loyalty/member ID, account/customer number.
Use these as first-pass anchors; they create high-confidence clusters. (See Identity Resolution rulesets & implicit matching behavior.) 
Salesforce
+1

B. Fuzzy “soft keys”
Name + postal address with fuzzy similarity

Name + phone (last 7–10 digits)

Email local-part variants (e.g., dots in Gmail)
Configure these as additional match rules to catch near-duplicates your deterministic rules miss. (Configured under Match Rules in the ruleset.) 
Salesforce

C. Reconciliation (“survivorship”) strategy
Prioritize fields by:

Source Priority (e.g., ERP > CRM > web);

Last Updated (newest data wins) for volatile fields;

Most Frequent for stable “crowd-consistent” attributes like country/state. 
Salesforce

5) Real-Time vs Batch
Batch: the classic mode—ruleset runs consolidate profiles on a schedule or on demand. (Trailhead/module workflows.) 
Trailhead

Real-Time Identity Resolution: continuously updates unified profiles as events/records arrive, enabling instant personalization and agent experiences. 
Salesforce

For real-time use cases, pair a web/stream data stream mapped to Individual + Engagement DMOs, then create a real-time data graph with Unified Individual. 
Trailhead

6) Outputs You Can Use (Downstream)
Unified Individual + linked contact points become your canonical audience keys for segmentation, activations, and Personalization.

When activating audiences, note the ID semantics: “Unified Individual” activations include Individual ID (not Unified Individual ID) and related contact points for targeting/delivery. 
Salesforce

7) Implementation Walk-Through (Example)
Ingest & Map: onboard CRM, commerce, support, and web signup data to DMOs (Individual, Contact Point, etc.). Trailhead modules cover mapping & unification techniques. 
Trailhead

Create Ruleset: in Identity Resolution, add rules:

Rule 1 (Deterministic): Individual/Party ID equals → match.

Rule 2 (Deterministic): Normalized Email equals → match.

Rule 3 (Fuzzy): Name ≈ and Street ≈ and Postal ≈ → match. (Fine-tune sensitivity.) 
Salesforce
+1

Reconcile:

Email/Phone: Source Priority (Marketing Cloud > CRM > Web)

Address: Most Frequent

First/Last Name: Last Updated 
Salesforce

Preview/Simulate: inspect clusters before activation, then Activate ruleset to produce Unified Individuals and links. 
Trailhead

Use it: build a Profile Data Graph on Unified Individual, then segment/activate. 
Salesforce

8) Governance, Monitoring, and Limits
What gets created: Unified Individual, Individual Link, unified Contact Points—verify counts after a run and monitor for unexpected cluster sizes. 
Salesforce

Limits & guidelines: consult Data Cloud Limits and Guidelines (object volumes, rule considerations, feature availability) during design to avoid surprises at scale. 
Salesforce

Operational cadence: for batch, schedule runs after major ingestion windows; for real-time, set alerts/dashboards on unified profile growth and match rates. (General practice informed by Salesforce docs/blogs.) 
Salesforce

9) How This Differs from Core CRM Duplicate Management
Core CRM stops users/imports from creating dupes (Matching + Duplicate Rules; Duplicate Jobs scan existing data).

Data Cloud unifies identities across systems and produces golden profiles for activation/personalization. Use both: CRM rules for day-to-day prevention; Data Cloud for cross-system unification. 
Salesforce
+1

10) Best-Practice Checklist
Normalize critical fields on ingest (emails lowercased/trimmed; phones E.164; addresses standardized). Then your deterministic rules hit more often. (General practice + ruleset docs.) 
Salesforce

Anchor on strong keys first (Individual/Party IDs, hashed emails, loyalty IDs) and add fuzzy rules to catch long-tail dupes. 
Salesforce

Design survivorship per attribute (not one-size-fits-all). Stable vs volatile fields should use different reconciliation strategies. 
Salesforce

Iterate with Preview: tune thresholds, then activate. Revisit after real data lands. 
Trailhead

Plan real-time where it matters: cart/agent experiences, fraud, service routing—use Real-Time Identity Resolution. 
Salesforce

Mind limits & naming: align rulesets with source domains, set clear versioning, and consult the Limits and Guidelines doc during scale-up. 
Salesforce

11) Learn More / Official References
Identity Resolution Rulesets (create, configure, preview). 
Salesforce

Match Rules overview. 
Salesforce

Reconciliation (survivorship) rules. 
Salesforce

Unified Profiles (concept & workflow). 
Trailhead
+1

Using Unified Individual in Data Graphs/Personalization. 
Salesforce

Real-Time Identity Resolution (overview & use cases). 
Salesforce
+1

Data Cloud limits & what gets created. 
Salesforce

Appendix: Quick “Starter” Ruleset (Individual)
Match Rules

IF IndividualID = IndividualID THEN MATCH (implicit/deterministic) 
Salesforce

IF NormalizedEmail = NormalizedEmail THEN MATCH 
Salesforce

IF Fuzzy(Name) AND Fuzzy(Street+Postal) THEN MATCH 
Salesforce

Reconciliation

Email: Source Priority (MarketingCloud > CRM > Web)

MobilePhone: Last Updated

Mailing Address: Most Frequent 
Salesforce
