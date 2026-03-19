# Salesforce Core Entities — One‑Page Cheat Sheet                               
                                                                                
A concise guide to the most important **standard objects** and platform concepts
 you’ll touch in most Salesforce orgs.                                          
Use this as a quick reference or a starting point for your own data dictionary. 
                                                                                
---                                                                             
                                                                                
## Table of Contents                                                            
- [Core CRM](#core-crm)                                                         
- [Sales Process Helpers](#sales-process-helpers)                               
- [Service (Service Cloud)](#service-service-cloud)                             
- [Activities & Content](#activities--content)                                  
- [Relationships & Roles](#relationships--roles)                                
- [Security & Sharing](#security--sharing)                                      
- [Analytics & Automation](#analytics--automation)                              
- [Platform & Integration](#platform--integration)                              
- [Suggested Learning Order](#suggested-learning-order)                         
- [Abbreviated Dictionary](#abbreviated-dictionary)                             
                                                                                
---                                                                             
                                                                                
## Core CRM                                                                     
                                                                                
| Object | Purpose | Typical Key Relationships |                                
|---|---|---|                                                                   
| **Account** | Companies/households you do business with. | Has many Contacts, 
Opportunities, Cases, Assets, Contracts. |                                      
| **Contact** | People associated to Accounts. | Belongs to Account; can have Ro
les on Opportunities and Cases. |                                               
| **Lead** | Unqualified person/company to pursue. | Converts into Account + Con
tact + (optional) Opportunity. |                                                
| **Opportunity** | A potential deal with stages, amount, close date. | Can have
 Line Items (Products), Contact Roles, Quotes, Orders. |                        
                                                                                
---                                                                             
                                                                                
## Sales Process Helpers                                                        
                                                                                
| Object | Purpose | Typical Key Relationships |                                
|---|---|---|                                                                   
| **Campaign** | Marketing initiative for attribution. | Has Campaign Members (L
eads/Contacts); touches Opportunities. |                                        
| **Campaign Member** | A Lead/Contact’s participation in a Campaign. | Junction
 between Campaign and Lead/Contact. |                                           
| **Product2** | Sellable item/service catalog entry. | Priced via PricebookEntr
y; used on OpportunityLineItem/QuoteLineItem. |                                 
| **Pricebook** | A price list (standard or custom). | Contains PricebookEntries
 for Products. |                                                                
| **PricebookEntry** | Product + Price + Currency within a Pricebook. | Used by 
OpportunityLineItem/QuoteLineItem. |                                            
| **OpportunityLineItem** | Products on an Opportunity. | References Opportunity
 and PricebookEntry. |                                                          
| **Quote** | Snapshot proposal for an Opportunity. | QuoteLineItems reference P
roducts and Prices. |                                                           
| **QuoteLineItem** | Products listed on a Quote. | References Quote and Pricebo
okEntry. |                                                                      
| **Order** | Confirmed purchase from a customer. | May be created from Opportun
ity/Quote; has Order Products. |                                                
| **Contract** | Formal agreement tied to an Account. | May relate to Orders, En
titlements, Assets. |                                                           
| **Asset** | Items a customer owns. | Belongs to Account/Contact; may relate to
 Cases. |                                                                       
                                                                                
---                                                                             
                                                                                
## Service (Service Cloud)                                                      
                                                                                
| Object | Purpose | Typical Key Relationships |                                
|---|---|---|                                                                   
| **Case** | Customer issue/ticket. | Linked to Account/Contact, Assets, Entitle
ments, Knowledge. |                                                             
| **Knowledge (Article)** | Support articles/FAQs. | Referenced from Cases; sear
chable. |                                                                       
| **Entitlement** | SLA package for a customer. | Tied to Accounts/Contacts/Asse
ts; drives Milestones. |                                                        
| **Milestone** | SLA checkpoints and timers. | Belongs to an Entitlement proces
s. |                                                                            
| **Service Contract** | Longer-term service agreement. | May relate to Entitlem
ents and Cases. |                                                               
| **Work Order** | Field service work package. | Part of Field Service; has Work
 Order Line Items. |                                                            
                                                                                
---                                                                             
                                                                                
## Activities & Content                                                         
                                                                                
| Object | Purpose |                                                            
|---|---|                                                                       
| **Task** | To-dos/action items. |                                             
| **Event** | Meetings/appointments. |                                          
| **EmailMessage** | Logged inbound/outbound emails. |                          
| **Note** | Rich text notes. |                                                 
| **ContentDocument (File)** | Versioned file stored in Salesforce; linked via C
ontentDocumentLink. |                                                           
                                                                                
---                                                                             
                                                                                
## Relationships & Roles                                                        
                                                                                
| Object | Purpose |                                                            
|---|---|                                                                       
| **AccountContactRelation** | Many-to-many link between Accounts and Contacts (
B2B2C). |                                                                       
| **OpportunityContactRole** | A Contact’s role on a deal (e.g., Decision Maker)
. |                                                                             
| **CaseTeamMember / OpportunityTeamMember** | Who’s collaborating on a Case/Opp
ortunity with access/attribution. |                                             
                                                                                
---                                                                             
                                                                                
## Security & Sharing                                                           
                                                                                
| Entity | Purpose |                                                            
|---|---|                                                                       
| **User** | People who sign in. |                                              
| **Profile** | Baseline object/field permissions and login settings. |         
| **Permission Set / Permission Set Group** | Additive permissions layered on to
p of Profiles. |                                                                
| **Role** | Visibility via role hierarchy. |                                   
| **Public Group / Queue** | Sharing targets & record assignment pools. |       
| **RecordType** | Different processes/page layouts per object. |               
| **Territory2** | Territory-based access and assignment (Enterprise). |        
                                                                                
---                                                                             
                                                                                
## Analytics & Automation                                                       
                                                                                
| Entity | Purpose |                                                            
|---|---|                                                                       
| **Report** | Tabular/summary/matrix/joined analytics. |                       
| **Dashboard** | Visual collection of report components. |                     
| **Flow** | Click-based automation for UI, record, or scheduled flows. |       
| **Apex** | Classes/triggers for custom logic when needed. |                   
| **Approval Process** | Structured multi-step approvals. |                     
                                                                                
---                                                                             
                                                                                
## Platform & Integration                                                       
                                                                                
| Entity | Purpose |                                                            
|---|---|                                                                       
| **Custom Object / Field** | Extend the data model to your business. |         
| **External Object** | Virtual tables for external data via Salesforce Connect.
 |                                                                              
| **Connected App** | OAuth and API integration configuration. |                
| **Named Credential** | Store and use external service endpoints and auth secur
ely. |                                                                          
| **Lightning App / Record Page / Layout** | Compose the UI for users. |        
                                                                                
---                                                                             
                                                                                
## Suggested Learning Order                                                     
                                                                                
1. **Account, Contact, Lead, Opportunity**                                      
2. **Task/Event, Campaign, Product → Pricebook → OpportunityLineItem**          
3. **Case** (if you support customers)                                          
4. **User, Profile, Permission Set, Role, RecordType**                          
5. **Reports/Dashboards, Flow**                                                 
                                                                                
---                                                                             
                                                                                
## Abbreviated Dictionary                                                       
                                                                                
- **Account** — Company/household. Anchor for most B2B data.                    
- **Contact** — Person at an Account.                                           
- **Lead** — Unqualified person/company; converts to Account + Contact (+ Opport
unity).                                                                         
- **Opportunity** — Potential revenue event; progresses through stages to closed
/won or lost.                                                                   
- **Campaign / Campaign Member** — Marketing initiative and its participants.   
- **Product2 / Pricebook / PricebookEntry** — Catalog, price lists, and priced p
roduct entries.                                                                 
- **OpportunityLineItem** — A product added to an Opportunity.                  
- **Quote / QuoteLineItem** — Proposal snapshot of products/prices for a deal.  
- **Order** — Confirmed purchase record.                                        
- **Contract** — Legal/business agreement with an Account.                      
- **Asset** — Customer-owned item (for install base, support, renewals).        
- **Case** — Support ticket.                                                    
- **Knowledge** — Article for solutions/FAQs.                                   
- **Entitlement / Milestone** — SLA and its time checkpoints.                   
- **Task / Event / EmailMessage** — Activities and communications.              
- **Note / ContentDocument (File)** — Notes and files.                          
- **AccountContactRelation** — Many-to-many Account–Contact link.               
- **OpportunityContactRole** — Role a Contact plays on a deal.                  
- **Team Member (Case/Opportunity)** — Collaborators with access.               
- **User / Profile / Permission Set / Role** — Identity and access model.       
- **RecordType** — Process/layout variants per object.                          
- **Territory2** — Territory management for access/routing.                     
- **Report / Dashboard** — Analytics.                                           
- **Flow / Apex / Approval Process** — Automation and custom logic.             
- **Custom Object / Field** — Your bespoke data.                                
- **External Object** — Reference external data as if native.                   
- **Connected App / Named Credential** — Integration and auth.                  
- **Lightning App / Record Page / Layout** — UI composition.                    
                                                                                
---                                                                             
                                                                                
> Tip: Clone this file as your org’s seed “data model map,” then add your **Cust
om Objects**, **Record Types**, and key **Flows** at the bottom so new teammates
 can ramp quickly.