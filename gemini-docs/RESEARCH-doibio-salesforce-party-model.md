# Salesforce “Party” Deep Dive: Core vs. Industries `Party__c` vs. Data Cloud Pa
rty                                                                             
                                                                                
> A practical guide to understanding and using the Party models across Salesforc
e products—ready to drop into your repo.                                        
                                                                                
---                                                                             
                                                                                
## Table of Contents                                                            
                                                                                
- [Overview](#overview)                                                         
- [Party in Core Sales Cloud](#party-in-core-sales-cloud)                       
- [Party in Salesforce Industries / FSC (`Party__c`)](#party-in-salesforce-indus
tries--fsc-party__c)                                                            
  - [Key Objects](#key-objects)                                                 
  - [Common Patterns](#common-patterns)                                         
  - [Sample SOQL](#sample-soql)                                                 
  - [When to Use It](#when-to-use-it)                                           
- [Party in Data Cloud (Customer 360 DMOs)](#party-in-data-cloud-customer-360-dm
os)                                                                             
  - [Key DMOs](#key-dmos)                                                       
  - [Identity Resolution Flow](#identity-resolution-flow)                       
  - [Mapping Cheat Sheet](#mapping-cheat-sheet)                                 
- [Choosing an Approach](#choosing-an-approach)                                 
- [Design Cheats](#design-cheats)                                               
- [Mermaid Diagrams](#mermaid-diagrams)                                         
  - [Industries / FSC Party Model (Operational CRM)](#industries--fsc-party-mode
l-operational-crm)                                                              
  - [Data Cloud Party Subject Area (Analytical / Unification Layer)](#data-cloud
-party-subject-area-analytical--unification-layer)                              
- [Field & API Naming Conventions (`__c`, `__r`, Namespaces)](#field--api-naming
-conventions-__c-__r-namespaces)                                                
- [Gotchas & Best Practices](#gotchas--best-practices)                          
- [FAQ](#faq)                                                                   
- [Changelog](#changelog)                                                       
- [License](#license)                                                           
                                                                                
---                                                                             
                                                                                
## Overview                                                                     
                                                                                
**Party** is a neutral representation of a real‑world entity (a person or an org
anization). Salesforce exposes the concept in two main ways:                    
                                                                                
1. **Salesforce Industries / Financial Services Cloud (FSC)** delivers a **custo
m sObject** called **`Party__c`** (usually with a namespace, e.g., `vlocity_ins_
_Party__c`). It’s optimized for **operational CRM** use—modeling people/orgs and
 their **many‑to‑many relationships** (households, member-of, subsidiary, team r
oles, etc.).                                                                    
2. **Salesforce Data Cloud** implements **Party as a subject area** of **Data Mo
del Objects (DMOs)**—e.g., **Party**, **Party Identification**, **Contact Point 
Email/Phone/Address**, and **Contact Point Consent**—optimized for **identity re
solution, unification, segmentation, and activation**.                          
                                                                                
**Core Sales Cloud** by itself does _not_ include `Party__c`. Instead, you use p
rimitives like **Accounts/Contacts**, **Person Accounts**, **Account–Contact Rel
ationships**, and **Account hierarchies**. You can still use **Data Cloud Party*
* alongside Sales Cloud without adopting Industries.                            
                                                                                
---                                                                             
                                                                                
## Party in Core Sales Cloud                                                    
                                                                                
In a **vanilla Sales Cloud** org:                                               
                                                                                
- There is **no standard `Party` object** and **no `Party__c`** unless an Indust
ries/FSC package is installed.                                                  
- Use these features to cover common “party” needs:                             
  - **Person Accounts** (B2C person-as-account)                                 
  - **Account–Contact Relationship** (Contact to Multiple Accounts)             
  - **Account–Account** relationships (hierarchies)                             
- Optionally, add **Data Cloud** for cross‑system unification; this doesn’t chan
ge your operational objects but gives you **Unified Individual/Account** for act
ivation.                                                                        
                                                                                
> If you need rich many‑to‑many _operational_ modeling (households, groups, rela
tionship roles) **inside CRM**, consider installing **Industries/FSC** to get `P
arty__c` and its relationship objects.                                          
                                                                                
---                                                                             
                                                                                
## Party in Salesforce Industries / FSC (`Party__c`)                            
                                                                                
Industries packages (e.g., Communications/Media/Energy, Financial Services Cloud
) ship a **Party model** centered on **`Party__c`**. In packaged orgs, you’ll us
ually see a **namespace prefix** (e.g., `vlocity_ins__Party__c`).               
                                                                                
### Key Objects                                                                 
                                                                                
- **`Party__c`**: Neutral anchor for a real-world entity (person or organization
).                                                                              
- **Party Relationship** (custom object): Links one party to another with a **ro
le** (e.g., *Parent*, *Child*, *Spouse*, *Member*, *Subsidiary*).               
- **Party Relationship Group** (custom object): A **grouping** of parties (e.g.,
 *Household*, *Client Team*, *Syndicate*) with per-member roles.                
- **Profiles/Attributes** (various custom objects): Extended data about a party 
(e.g., *PartyProfile*, industry-specific add‑ons).                              
                                                                                
> Exact API names vary by package/namespace; replace `vlocity_ins__` with your o
rg’s prefix.                                                                    
                                                                                
### Common Patterns                                                             
                                                                                
- **One `Party__c` per entity** (person/company/household).                     
- **Model many‑to‑many relationships** through **Party Relationship**.          
- **Use Groups** for households/teams where a set of people/orgs share context a
nd roles.                                                                       
- **Link operational CRM records** (e.g., Accounts, Contacts, Person Accounts) t
o `Party__c` so analytics and relationship graphs travel across record types.   
                                                                                
### Sample SOQL                                                                 
                                                                                
```sql                                                                          
-- List Parties                                                                 
SELECT Id, Name, RecordTypeId                                                   
FROM vlocity_ins__Party__c                                                      
LIMIT 50;                                                                       
                                                                                
-- Relationships from one Party                                                 
SELECT Id, vlocity_ins__FromParty__c, vlocity_ins__ToParty__c, vlocity_ins__Role
__c                                                                             
FROM vlocity_ins__PartyRelationship__c                                          
WHERE vlocity_ins__FromParty__c = 'a1B...';                                     
                                                                                
-- Traverse custom relationship (__r) to get related Party names                
SELECT Id,                                                                      
       vlocity_ins__FromParty__r.Name,                                          
       vlocity_ins__ToParty__r.Name,                                            
       vlocity_ins__Role__c                                                     
FROM vlocity_ins__PartyRelationship__c                                          
LIMIT 50;                                                                       
                                                                                
-- Parties in a Group (Household/Team), with member roles                       
SELECT Id,                                                                      
       vlocity_ins__PartyRelationshipGroup__r.Name,                             
       vlocity_ins__Party__r.Name,                                              
       vlocity_ins__MemberRole__c                                               
FROM vlocity_ins__PartyRelationshipGroupMember__c                               
WHERE vlocity_ins__PartyRelationshipGroup__r.Name = 'The Ness Household';       
```                                                                             
                                                                                
### When to Use It                                                              
                                                                                
- You need **operational** relationship modeling in CRM (not just analytical uni
fication).                                                                      
- You have **households, groups, consortiums, subsidiaries**, or **multi‑account
 contact roles** that outgrow simple Account/Contact relationships.             
- You want to standardize **roles** and **relationship types** across B2B/B2C sc
enarios inside CRM processes (Sales, Service, Experience Cloud).                
                                                                                
---                                                                             
                                                                                
## Party in Data Cloud (Customer 360 DMOs)                                      
                                                                                
Data Cloud represents Party as a **subject area** composed of **DMOs** (warehous
e tables managed by Salesforce). You’ll typically work with:                    
                                                                                
### Key DMOs                                                                    
                                                                                
- **Party**: Canonical person/org record (“who”).                               
- **Party Identification**: External/system/government IDs over time (e.g., *CRM
 Contact Id*, *Loyalty Id*, *Driver’s License*). Critical for exact‑ID matching.
                                                                                
- **Contact Point Email / Phone / Address**: Channel endpoints with normalizatio
n helpers and statuses (primary, verified, bounced, E.164, etc.).               
- **Contact Point Consent**: Channel- and purpose-specific consent metadata.    
- **Unified Individual** / **Unified Account**: Golden profiles produced by iden
tity resolution & unification.                                                  
                                                                                
### Identity Resolution Flow                                                    
                                                                                
1. **Ingest & Map** sources to Party + related DMOs.                            
2. **Identity Resolution**:                                                     
   - **Exact ID** match using **Party Identification** (ID value + ID name + ID 
type).                                                                          
   - **Heuristics** like normalized email/phone, name/address as needed.        
3. **Unify** to **Unified Individual/Account** (survivor + merges).             
4. **Segment & Activate** to downstream channels (Marketing Cloud, ad networks, 
CRM personalization, etc.).                                                     
                                                                                
### Mapping Cheat Sheet                                                         
                                                                                
| Source Concept | Data Cloud DMO | Notes |                                     
|---|---|---|                                                                   
| Person/Org core row | **Party** | Minimal master attributes (name, type). |   
| External durable IDs | **Party Identification** | Populate **Identification Nu
mber**, **Name**, **Type**. |                                                   
| Email addresses | **Contact Point Email** | Track status (verified/bounced), p
rimary flags. |                                                                 
| Phone numbers | **Contact Point Phone** | Store in E.164; capture verification
. |                                                                             
| Postal addresses | **Contact Point Address** | Normalize components; maintain 
history. |                                                                      
| Consent/opt-in | **Contact Point Consent** | Channel + purpose specific. |    
| Golden profile | **Unified Individual / Account** | Output of unification—use 
for segments/activations. |                                                     
                                                                                
> Data Cloud **does not replace** your operational CRM objects. It sits alongsid
e them to build **cross‑system identity** and power segmentation/activation.    
                                                                                
---                                                                             
                                                                                
## Choosing an Approach                                                         
                                                                                
**You want operational many‑to‑many inside CRM?**                               
→ Install **Industries/FSC** → use **`Party__c`** + Party Relationships/Groups. 
                                                                                
**You want cross‑system identity, dedupe, and golden profiles (but keep current 
CRM objects)?**                                                                 
→ Adopt **Data Cloud Party DMOs** → configure identity resolution + unification.
                                                                                
**You want both?**                                                              
→ Use **Industries Party** for operational modeling **and** **Data Cloud Party**
 for unification. Map CRM Parties/relationships into Data Cloud for analytics/ac
tivation.                                                                       
                                                                                
---                                                                             
                                                                                
## Design Cheats                                                                
                                                                                
- **Start with a relationship catalog.** List the roles you actually need (e.g.,
 *Member*, *Owner*, *Guardian*, *Subsidiary*, *Partner*). Keep the list short an
d well‑defined.                                                                 
- **Prefer IDs over heuristics.** In Data Cloud, load every durable ID to **Part
y Identification**; it dramatically improves match precision.                   
- **Households vs. Groups.** If you need shared assets, preferences, or rollups,
 model a **Group** (Party Relationship Group) rather than ad‑hoc links.         
- **Consent lives with the channel.** Store consent at **Contact Point** (email/
phone) rather than just on the person.                                          
- **Namespacing matters.** In SOQL, always include your package namespace (e.g.,
 `vlocity_ins__`) and use `__r` to traverse custom relationships.               
                                                                                
---                                                                             
                                                                                
## Mermaid Diagrams                                                             
                                                                                
### Industries / FSC Party Model (Operational CRM)                              
                                                                                
```mermaid                                                                      
erDiagram                                                                       
    Party__c ||--o{ PartyRelationship__c : "FromParty"                          
    Party__c ||--o{ PartyRelationship__c : "ToParty"                            
    PartyRelationship__c }o--|| PartyRelationshipType__c : "Role/Type"          
    Party__c ||--o{ PartyRelationshipGroupMember__c : "Membership"              
    PartyRelationshipGroup__c ||--o{ PartyRelationshipGroupMember__c : "Has Memb
ers"                                                                            
    Account ||--o{ Party__c : "Linked (varies by package)"                      
    Contact ||--o{ Party__c : "Linked (varies by package)"                      
```                                                                             
                                                                                
> Note: Object API names are illustrative; replace with actual **namespaced** AP
I names in your org (e.g., `vlocity_ins__Party__c`).                            
                                                                                
### Data Cloud Party Subject Area (Analytical / Unification Layer)              
                                                                                
```mermaid                                                                      
erDiagram                                                                       
    Party ||--o{ PartyIdentification : "IDs"                                    
    Party ||--o{ ContactPointEmail : "Emails"                                   
    Party ||--o{ ContactPointPhone : "Phones"                                   
    Party ||--o{ ContactPointAddress : "Addresses"                              
    ContactPointEmail ||--o{ ContactPointConsent : "Consent by channel/purpose" 
    UnifiedIndividual ||--o{ Party : "Output of Unification (lineage)"          
    UnifiedAccount ||--o{ Party : "Output of Unification (B2B)"                 
```                                                                             
                                                                                
---                                                                             
                                                                                
## Field & API Naming Conventions (`__c`, `__r`, Namespaces)                    
                                                                                
- **`__c`**: Custom objects/fields (e.g., `Party__c`, `MemberRole__c`).         
- **`__r`**: Relationship names for custom lookups/master-detail (e.g., `Party__
r.Name`).                                                                       
- **Namespaces**: Managed packages prefix API names (e.g., `vlocity_ins__Party__
c`). The prefix indicates the **package**; `__c` still means **custom**.        
                                                                                
---                                                                             
                                                                                
## Gotchas & Best Practices                                                     
                                                                                
- **No `Party__c` in vanilla Sales Cloud.** You need an Industries/FSC package t
o get it.                                                                       
- **Enable the Party model.** In Industries, ensure the feature flag/setting is 
enabled before relying on related objects/triggers.                             
- **Be explicit with relationship types.** Don’t multiply role values; keep a ca
nonical set and document them.                                                  
- **Normalize contact points.** Email domains, E.164 phone numbers, and address 
components improve matching and downstream deliverability.                      
- **Plan for merges/survivors.** In Data Cloud, **Unified IDs** can change on me
rges/splits—decide how downstream systems will handle key churn.                
- **Reporting on groups.** Use group membership + roles to drive accurate househ
old/team rollups.                                                               
                                                                                
---                                                                             
                                                                                
## FAQ                                                                          
                                                                                
**Q: Why is it `Party__c` and not just `Party`?**                               
A: Because it’s a **custom object** (and often packaged). Salesforce reserves un
-suffixed API names for **standard** objects.                                   
                                                                                
**Q: Can I use the Party model in Sales Cloud without Industries?**             
A: Not the `Party__c` object. You can approximate with Person Accounts, Account–
Contact Relationships, and Account hierarchies—or adopt **Data Cloud** for unifi
cation (separate from `Party__c`).                                              
                                                                                
**Q: Do I need both Industries Party and Data Cloud Party?**                    
A: Only if you require both **operational** relationship modeling **and** **cros
s‑system identity/unification**.                                                
                                                                                
---                                                                             
                                                                                
## Changelog                                                                    
                                                                                
- **v1.0.0** — Initial draft: overview, comparisons, diagrams, SOQL examples, an
d implementation notes.                                                         
                                                                                
---                                                                             
                                                                                
## License                                                                      
                                                                                
MIT — see your repository’s LICENSE for details.