# Research Report: Salesforce Party Model Deep Dive                             
                                                                                
**Date**: October 29, 2025                                                      
**Author**: Research Analysis                                                   
**Subject**: Comprehensive analysis of the Salesforce Party Model across CIM, In
dustries/FSC, and Data Cloud                                                    
                                                                                
---                                                                             
                                                                                
## Executive Summary                                                            
                                                                                
The **Party Model** is the foundational identity architecture in Salesforce's ec
osystem, serving as the canonical representation of "who you're dealing with" ac
ross all clouds and products. This research examines the Party Model from three 
perspectives:                                                                   
                                                                                
1. **Cloud Information Model (CIM)** - The semantic canonical model (found in `c
fm/`)                                                                           
2. **Salesforce Industries/FSC** - Operational CRM implementation (`Party__c` cu
stom object)                                                                    
3. **Salesforce Data Cloud** - Analytical unification layer (Party DMOs)        
                                                                                
**Key Finding**: The Party Model solves the fundamental identity problem in ente
rprise systems by providing a neutral, abstract representation of people and org
anizations that can be specialized for different business contexts while maintai
ning a unified identity backbone.                                               
                                                                                
---                                                                             
                                                                                
## Table of Contents                                                            
                                                                                
1. [The Party Concept](#1-the-party-concept---philosophical-foundation)         
2. [CIM Party Architecture](#2-cim-party-architecture)                          
3. [Party Type Hierarchy](#3-party-type-hierarchy)                              
4. [Party Relationships](#4-party-relationships-model)                          
5. [Party Identification](#5-party-identification--identity-resolution)         
6. [Contact Points](#6-contact-points---communication-channels)                 
7. [Party vs Account](#7-party-vs-account---the-critical-distinction)           
8. [Operational Party](#8-operational-party-industriesfsc)                      
9. [Analytical Party](#9-analytical-party-data-cloud)                           
10. [Complete Entity Reference](#10-complete-entity-reference)                  
11. [Implementation Patterns](#11-implementation-patterns)                      
12. [Comparison Matrix](#12-comparison-matrix)                                  
13. [Recommendations](#13-recommendations-for-your-fs-crm-project)              
                                                                                
---                                                                             
                                                                                
## 1. The Party Concept - Philosophical Foundation                              
                                                                                
### 1.1 Why "Party"?                                                            
                                                                                
The term **Party** comes from legal and business terminology, representing "a pa
rty to a transaction" or "an interested party." In Salesforce's architecture, it
 solves a fundamental problem:                                                  
                                                                                
**The Problem**:                                                                
- Sales Cloud thinks in: Contact, Account, Lead                                 
- Service Cloud thinks in: Customer, Case Contact                               
- Marketing Cloud thinks in: Subscriber, Contact                                
- Commerce Cloud thinks in: Shopper, Customer                                   
                                                                                
**The Solution**: Universal Identity  **Party**  Individual, Organization, Hou
sehold                                                                          
                                                                                
### 1.2 Core Definition (from CIM)                                              
                                                                                
From `cfm/json/Party.json`:                                                     
```json                                                                         
{                                                                               
  "@id": "Party",                                                               
  "description": "A unified, in a system, definition of who you are dealing with
                  e.g. John Doe, Northern Trail Outfitters and can be of        
                  different types e.g. individual, business or unknown (uncatego
rized)."                                                                        
}                                                                               
```                                                                             
                                                                                
**Key Attributes**:                                                             
- **Neutral**: Not tied to any specific cloud or use case                       
- **Abstract**: Can represent any type of entity (person, company, household)   
- **Persistent**: Identity remains stable across contexts                       
- **Extensible**: Can be specialized via subtypes and roles                     
                                                                                
### 1.3 Party as Identity Backbone                                              
                                                                                
Think of Party as the **"WHO"** dimension:                                      
                                                                                
| Dimension | Concept | Example |                                               
|-----------|---------|---------|                                               
| **WHO** | Party (identity) | "John Doe, the person" |                         
| **HOW** | Account (relationship) | "John's billing account with us" |         
| **WHAT** | PartyRole (function) | "John as a customer, also a supplier" |     
| **WHERE** | ContactPoint (channel) | "John's email, phone, address" |         
| **WHEN** | Activity/Event | "John's purchase on 2025-01-15" |                 
                                                                                
The Party Model focuses exclusively on the **WHO** - establishing a stable, cano
nical identity that other systems can reference.                                
                                                                                
---                                                                             
                                                                                
## 2. CIM Party Architecture                                                    
                                                                                
### 2.1 Core Party Entity                                                       
                                                                                
From `cfm/json/Party.json`:                                                     
                                                                                
**Properties**:                                                                 
- `id` - Unique identifier                                                      
- `partyType` - Individual | Organization | Household | Uncategorized           
- `globalPartyId` - Cross-system master ID                                      
- `primaryAccountId` - Reference to primary Account                             
- `noMergeReasonId` - Why this party should not be merged                       
                                                                                
**Minimal by Design**: The base Party entity contains only essential identity me
tadata. All detailed information lives in subtypes and related entities.        
                                                                                
### 2.2 Subject Area Structure                                                  
                                                                                
The Party subject area in CIM (`cfm/src/subjectAreas/Party/`) contains 6 entity 
groups:                                                                         
                                                                                
| Entity Group | Purpose | Key Entities |                                       
|--------------|---------|--------------|                                       
| **Party** | Core identity | Party, Individual, Organization, Household, Global
Party |                                                                         
| **PartyRole** | Business roles | PartyRole, Customer, Seller, Competitor, Supp
lier, Lead |                                                                    
| **PartyRelationship** | Party-to-party links | PartyRelatedParty, PartyRelatio
nshipType |                                                                     
| **ContactPoint** | Communication channels | Email, Phone, Address, Social, App
 |                                                                              
| **Lead** | Pre-customer entities | Lead, LeadStatus, LeadSource |             
| **PartyConfiguration** | Setup & reference data | Types, Gender, Ethnicity, et
c. |                                                                            
                                                                                
### 2.3 Inheritance Hierarchy                                                   
                                                                                
```                                                                             
Party (Abstract Base)                                                           
                                                                                
 Individual (People)                                                            
    Contact (from Account subject area)                                         
    PrivateContact                                                              
                                                                                
 Organization (Companies)                                                       
    LegalEntity                                                                 
    BusinessBrand                                                               
                                                                                
 Household (Family Units)                                                       
                                                                                
 UncategorizedParty (Unknown Type)                                              
                                                                                
 GlobalParty (Cross-System Master)                                              
```                                                                             
                                                                                
**Critical Insight**: `Contact` in CIM is a subtype of `Individual`, which is a 
subtype of `Party`.                                                             
                                                                                
---                                                                             
                                                                                
## 3. Party Type Hierarchy                                                      
                                                                                
### 3.1 Individual - People                                                     
                                                                                
From `cfm/json/Individual.json` - **120+ properties**:                          
                                                                                
**Identity & Naming** (14 properties):                                          
- firstName, middleName, lastName, secondLastName                               
- personName (required), salutation, nameSuffix                                 
- preferredName, officialName, orderingName, mailingName                        
- mothersMaidenName                                                             
                                                                                
**Demographics** (20 properties):                                               
- birthDate, birthPlace, birthDateYear/Month/Day                                
- deathDate, deathPlace                                                         
- genderId, pronounId, ethnicityId, religionId                                  
- maritalStatusId, weddingAnniversaryDate                                       
- citizenshipCountryId, residenceCountryId                                      
                                                                                
**Employment & Financial** (11 properties):                                     
- occupation, currentEmployerName, employedSinceDate                            
- yearlyIncome, netWorth, taxBracketRange                                       
- consumerCreditScore                                                           
                                                                                
**Physical & Health** (8 properties):                                           
- personHeight, personWeight (with UOMs)                                        
- hospitalizationsLast5YearsCount                                               
- surgeriesLast5YearsCount                                                      
                                                                                
**Psychographics** (6 properties):                                              
- personLifeStageId, mainLifeStyleTypeId                                        
- mainLifeAttitudeTypeId, mainPersonalityTypeId                                 
- mainPersonalValueTypeId, mainDietaryHabitTypeId                               
                                                                                
**Risk & Behavior** (15 properties for Insurance/FS):                           
- isGoodDriver, majorCitationCount, minorCitationCount                          
- isGoodStudent, isHomeOwner                                                    
- isTobaccoConsume, isAlcoholConsumer, isDrugConsumer                           
                                                                                
**Privacy & Consent** (GDPR/CCPA - 14 properties):                              
- hasOptedOutProcessing, hasOptedOutProfiling                                   
- hasOptedOutTracking, hasOptedOutGeoTracking                                   
- shouldForget, sendIndividualData                                              
- doNotProcessFromUpdateDate, doForgetMeFromUpdateDate                          
                                                                                
**Related Collections**:                                                        
- PersonEducations[] - Educational history                                      
- PersonEmployments[] - Employment history                                      
- PersonLanguages[] - Languages with proficiency                                
- PersonLifeEvents[] - Major life events                                        
- PersonTrainings[] - Professional certifications                               
                                                                                
### 3.2 Organization - Companies                                                
                                                                                
From `cfm/json/Organization.json` - **40+ properties**:                         
                                                                                
**Identity** (3): businessName (required), legalName, dandBCompanyName          
                                                                                
**Legal Structure** (5): legalOrganizationTypeId, legalStatusId, incorporationDa
te, terminationDate, legalIncorporationJurisdiction                             
                                                                                
**Identifiers** (2): dUNSNumber, taxId                                          
                                                                                
**Industry Classification** (5): sICId, iSICId, nAICSId, primaryIndustryName, co
mpanyType                                                                       
                                                                                
**Financial** (6): annualRevenueAmount, marketCapitalizationAmount, fiscalYearEn
dMonthDate, dunnandBradstreetRating                                             
                                                                                
**Credit & Risk** (4): bankruptcyHistoryFlag, bankruptcyTypeId, bankruptcyDate  
                                                                                
**Public Company** (2): stockTickerSymbol, stockExchangeName                    
                                                                                
**Size & Scale** (2): employeeCount, businessSizeTypeId                         
                                                                                
### 3.3 Household - Family Units                                                
                                                                                
From `cfm/json/Household.json`:                                                 
                                                                                
**Properties**:                                                                 
- name (required) - e.g., "The Smith Household"                                 
- householdMemberCount                                                          
- householdFormedDate, householdDissolvedDate                                   
- businessAccountId                                                             
                                                                                
**Usage**: Financial services, insurance, retail B2C, non-profit family giving  
                                                                                
**Relationship**: Individual.primaryHouseholdId links to Household              
                                                                                
### 3.4 GlobalParty - Cross-System Master                                       
                                                                                
From `cfm/json/GlobalParty.json`:                                               
                                                                                
**Purpose**: "A unified, cross systems, definition of a Party"                  
                                                                                
**Usage Pattern**:                                                              
```                                                                             
GlobalParty: gp_12345 ("John Doe - Master Identity")                            
                                                                               
Party in CRM:       party_111  globalPartyId: gp_12345                         
Party in Marketing: party_222  globalPartyId: gp_12345                         
Party in Commerce:  party_333  globalPartyId: gp_12345                         
```                                                                             
                                                                                
Enables **cross-system identity resolution** without data duplication.          
                                                                                
---                                                                             
                                                                                
## 4. Party Relationships Model                                                 
                                                                                
### 4.1 PartyRelatedParty                                                       
                                                                                
From `cfm/json/PartyRelatedParty.json`:                                         
                                                                                
**Purpose**: "Relates any two parties together e.g. Jane and John Doe part of Th
e Doe Household"                                                                
                                                                                
**Properties**:                                                                 
- partyId (required) - The "from" party                                         
- relatedPartyId (required) - The "to" party                                    
- partyRelationshipTypeId (required) - Type of relationship                     
- relatedFromDate, relatedToDate (required) - Time bounds                       
                                                                                
**Relationship Types**:                                                         
- Family: Spouse, Parent, Child, Sibling, Guardian                              
- Business: Employee, Employer, Partner, Subsidiary                             
- Household: Member, Head of Household                                          
- Financial: Beneficiary, Trustee                                               
- Other: Friend, Emergency Contact, Referrer                                    
                                                                                
**Directionality**: Relationships are directional. For bidirectional (like "Spou
se"), create two records.                                                       
                                                                                
### 4.2 PartyRole                                                               
                                                                                
From `cfm/json/PartyRole.json`:                                                 
                                                                                
**Purpose**: "Trading roles a party may play at the same time i.e. Customer, Sup
plier, Seller, Competitor, Worker"                                              
                                                                                
**Key Subtypes**:                                                               
- Customer - Buying relationship                                                
- Seller - Selling relationship                                                 
- Supplier - Providing goods/services                                           
- Competitor - Competitive relationship                                         
- Lead - Prospective customer                                                   
                                                                                
**Multi-Role Support**: A single Party can have multiple PartyRole records simul
taneously.                                                                      
                                                                                
**Critical Distinction**:                                                       
- **PartyRelatedParty**: Relates two different parties (John  Jane)            
- **PartyRole**: Describes party's role with YOUR business (Acme as Customer)   
                                                                                
---                                                                             
                                                                                
## 5. Party Identification & Identity Resolution                                
                                                                                
### 5.1 PartyIdentification Entity                                              
                                                                                
From `cfm/json/PartyIdentification.json`:                                       
                                                                                
**Purpose**: "Set of ways to identify a party e.g. driving license, birth certif
icate"                                                                          
                                                                                
**Properties**:                                                                 
- partyId (required)                                                            
- partyIdentificationTypeId (required)                                          
- name (required) - Name of the ID                                              
- identificationNumber (required) - The actual ID value                         
- issuedDate, expiryDate                                                        
- issuedByAuthority, issuedAtLocation                                           
- verifiedDate, verifiedByUserId                                                
                                                                                
**Identification Types**:                                                       
- **Government**: Driver's License, Passport, SSN, Tax ID                       
- **System**: CRM Contact ID, Marketing Subscriber Key, Customer ID, Loyalty ID 
- **Business**: DUNS Number, Company Registration                               
- **Financial**: Bank Account, Credit Card Last 4                               
- **Healthcare**: Patient ID, Insurance Member ID                               
                                                                                
### 5.2 Identity Resolution in Data Cloud                                       
                                                                                
**The Challenge**: A single person exists in multiple systems:                  
```                                                                             
CRM:        ContactId = "003..."                                                
Marketing:  SubscriberKey = "sub_12345"                                         
E-commerce: CustomerId = "cust_67890"                                           
```                                                                             
                                                                                
**The Solution**: Map all to PartyIdentification                                
```                                                                             
Party: party_abc (John Doe)                                                     
     PartyIdentification: CRM Contact ID = "003..."                             
     PartyIdentification: Marketing Subscriber = "sub_12345"                    
     PartyIdentification: E-commerce Customer = "cust_67890"                    
```                                                                             
                                                                                
### 5.3 Identity Resolution Flow (3-Step)                                       
                                                                                
**Step 1: Exact ID Match** (using Party Identification)                         
- Highest confidence                                                            
- No fuzzy matching needed                                                      
- Handles name/email changes                                                    
                                                                                
**Step 2: Heuristic Match** (using Contact Point Email/Phone)                   
- Normalized email/phone matching                                               
- Medium confidence                                                             
                                                                                
**Step 3: Fuzzy Match** (using name + address)                                  
- Fuzzy name + normalized address                                               
- Lower confidence                                                              
                                                                                
**Priority**: Exact ID matching is always preferred.                            
                                                                                
---                                                                             
                                                                                
## 6. Contact Points - Communication Channels                                   
                                                                                
### 6.1 Contact Point Architecture                                              
                                                                                
A ContactPoint represents **how to reach a party** via a specific channel.      
                                                                                
**Key Types**:                                                                  
- ContactPointEmail - Email addresses                                           
- ContactPointPhone - Phone numbers                                             
- ContactPointAddress - Physical/mailing addresses                              
- ContactPointSocial - Social media profiles                                    
- ContactPointApp - App/messaging handles                                       
- ContactPointLocation - Geolocation coordinates                                
                                                                                
**Cardinality**: Many-to-One (many contact points  one Party)                  
                                                                                
### 6.2 ContactPointEmail                                                       
                                                                                
**Key Properties**:                                                             
- emailAddress (required)                                                       
- emailAddressDomain, emailAddressLocalPart                                     
- isPrimary, isVerified                                                         
- emailBounceStatus, emailBounceDate                                            
- isMarketingOptOut                                                             
- optInDate, optOutDate                                                         
                                                                                
**Normalization**: Lowercase, trimmed, `+` addressing supported                 
                                                                                
### 6.3 ContactPointPhone                                                       
                                                                                
**Key Properties**:                                                             
- telephoneNumber (required)                                                    
- phoneNumberE164 - Normalized format (`+15550100`)                             
- phoneCountryCode, phoneAreaCode                                               
- isPrimary, phoneType (Mobile/Home/Work)                                       
- isSMSCapable, isCallCapable, isWhatsAppCapable                                
- isVerified                                                                    
                                                                                
**Normalization**: E.164 format critical for matching                           
                                                                                
### 6.4 ContactPointAddress                                                     
                                                                                
**Key Properties**:                                                             
- streetAddress, city, stateProvince, postalCode, country                       
- addressType (Billing/Shipping/Mailing)                                        
- isPrimary, latitude, longitude                                                
- isVerified                                                                    
- validFromDate, validToDate                                                    
                                                                                
**Normalization**: USPS/international standards, geocoding                      
                                                                                
### 6.5 ContactPointConsent                                                     
                                                                                
**Purpose**: Tracks **channel-specific, purpose-specific consent**              
                                                                                
**Key Properties**:                                                             
- contactPointId - Specific ContactPoint                                        
- consentPurpose - Marketing, Transactional, Research                           
- consentChannel - Email, SMS, Phone, Postal                                    
- consentStatus - OptedIn, OptedOut, Pending                                    
- consentCaptureDate, consentCaptureSource                                      
                                                                                
**Example**:                                                                    
```                                                                             
ContactPointEmail: john@example.com                                             
     Marketing via Email  OptedIn                                              
     Transactional via Email  OptedIn                                          
     Research via Email  OptedOut                                              
```                                                                             
                                                                                
**GDPR/CCPA Compliance**: Supports purpose limitation, channel specificity, audi
t trail                                                                         
                                                                                
---                                                                             
                                                                                
## 7. Party vs Account - The Critical Distinction                               
                                                                                
### 7.1 The Conceptual Difference                                               
                                                                                
| Concept | Definition | Example |                                              
|---------|------------|---------|                                              
| **Party** | WHO you're dealing with | "Acme Corporation, the company" |       
| **Account** | HOW they interact with you | "Acme's billing account" |         
                                                                                
### 7.2 Why Both Are Needed                                                     
                                                                                
**Scenario**: Acme Corporation does business with you in multiple ways:         
                                                                                
```                                                                             
Party: Acme Corporation (One Party)                                             
     Account 1: Acme Billing Account                                            
     Account 2: Acme Service Account                                            
     Account 3: Acme Reseller Account                                           
     Account 4: Acme Development Account                                        
```                                                                             
                                                                                
**Benefits**:                                                                   
- Consolidated view: All accounts roll up to one Party                          
- Relationship flexibility                                                      
- Data integrity: Party identity remains stable                                 
- Hierarchy support                                                             
                                                                                
### 7.3 From CIM Account Entity                                                 
                                                                                
**Account Properties Linking to Party**:                                        
- partyId - **Required reference** to Party                                     
- partyRoleId - Optional role reference                                         
                                                                                
**Account-Specific Properties**:                                                
- accountNumber, accountBusinessTypeId                                          
- balanceAmount                                                                 
- useAsBillingAccount, useAsServiceAccount                                      
- primarySalesRepId                                                             
- sLATypeId, sLAExpirationDate                                                  
                                                                                
**Key Insight**: Account contains **relationship metadata and transactional stat
e**, Party contains **identity attributes**.                                    
                                                                                
---                                                                             
                                                                                
## 8. Operational Party (Industries/FSC)                                        
                                                                                
### 8.1 The `Party__c` Custom Object                                            
                                                                                
**Context**: Salesforce Industries packages provide a **`Party__c` custom object
** for operational CRM use.                                                     
                                                                                
**Key Characteristics**:                                                        
- Custom Object (`__c` suffix)                                                  
- Namespaced (e.g., `vlocity_ins__Party__c`)                                    
- Operational focus: Real-time CRM processes                                    
- Many-to-many relationships support                                            
                                                                                
### 8.2 Key Objects                                                             
                                                                                
| Object | Purpose |                                                            
|--------|---------|                                                            
| `Party__c` | Core entity |                                                    
| `PartyRelationship__c` | Pairwise relationships |                             
| `PartyRelationshipGroup__c` | Group/network |                                 
| `PartyRelationshipGroupMember__c` | Group membership |                        
                                                                                
### 8.3 Common Usage Patterns                                                   
                                                                                
**Pattern 1: Household Modeling** (Financial Services)                          
```                                                                             
PartyRelationshipGroup: "The Smith Family"                                      
     John Smith (role: "Head of Household")                                     
     Jane Smith (role: "Spouse")                                                
     Billy Smith (role: "Child")                                                
```                                                                             
                                                                                
**Pattern 2: Business Networks** (Commercial Banking)                           
```                                                                             
PartyRelationshipGroup: "Acme Corporate Structure"                              
     Acme Holdings (role: "Parent")                                             
     Acme USA (role: "Subsidiary")                                              
     John Doe (role: "CEO")                                                     
```                                                                             
                                                                                
### 8.4 When to Use Industries Party                                            
                                                                                
Use `Party__c` when you need:                                                   
- Operational relationship management in CRM                                    
- Households with shared assets                                                 
- Many-to-many relationships with roles                                         
- Real-time processes                                                           
- Industry-specific workflows (FSC, Insurance)                                  
                                                                                
---                                                                             
                                                                                
## 9. Analytical Party (Data Cloud)                                             
                                                                                
### 9.1 Data Cloud Party DMOs                                                   
                                                                                
**Key DMOs**:                                                                   
- **Party** - Core identity record                                              
- **Party Identification** - External/system IDs (Many  One)                   
- **Contact Point Email/Phone/Address** - Contact info (Many  One)             
- **Contact Point Consent** - Channel consents (Many  One CP)                  
- **Unified Individual** - Golden profile (output)                              
- **Unified Account** - Golden B2B profile (output)                             
                                                                                
### 9.2 Identity Resolution Architecture                                        
                                                                                
**The Process**:                                                                
                                                                                
```                                                                             
Step 1: INGEST                                                                  
    Source Systems  Data Streams  Party DMO                                   
                                                                                
Step 2: MAP                                                                     
    Map to: Party, Party Identification, Contact Points, Consent                
                                                                                
Step 3: RESOLVE                                                                 
    Identity Resolution Rulesets:                                               
        - Exact ID Match (Party Identification)                                 
        - Email Match (normalized)                                              
        - Phone Match (E.164)                                                   
        - Fuzzy Name + Address                                                  
                                                                                
Step 4: UNIFY                                                                   
    Create Unified Individual:                                                  
        - Survivor record selection                                             
        - Merge strategies                                                      
        - Lineage tracking                                                      
                                                                                
Step 5: ACTIVATE                                                                
    Unified Individual  Segment  Activation                                   
        - Marketing Cloud, Ads, Experience Cloud                                
```                                                                             
                                                                                
### 9.3 Unified Individual - The Golden Profile                                 
                                                                                
**Purpose**: Output of identity resolution - **single source of truth**         
                                                                                
**Properties**:                                                                 
- Aggregated from multiple Party/Individual records                             
- Survivor selection for each field (configurable)                              
- Lineage tracking                                                              
- Daily refresh                                                                 
                                                                                
**Example**:                                                                    
```                                                                             
Unified Individual: ui_12345 (John Doe)                                         
    Source Records:                                                             
         CRM Contact: "John Doe"                                                
         Marketing: "J. Doe"                                                    
         E-commerce: "Johnny Doe"                                               
                                                                                
    Survivor Fields:                                                            
        - Name: "John Doe" (from CRM)                                           
        - Email: john@work.com (most frequent)                                  
        - Phone: +1-555-0100 (most recent)                                      
```                                                                             
                                                                                
### 9.4 Activation Use Cases                                                    
                                                                                
1. **Marketing Cloud**: Personalized campaigns                                  
2. **Google Ads / Meta**: Custom audiences                                      
3. **Experience Cloud**: Website personalization                                
4. **Sales Cloud enrichment**: Update CRM                                       
5. **Service Cloud**: Omnichannel recognition                                   
                                                                                
---                                                                             
                                                                                
## 10. Complete Entity Reference                                                
                                                                                
### 10.1 Core Party Entities                                                    
                                                                                
1. Party, Individual, Organization, Household                                   
2. UncategorizedParty, GlobalParty                                              
3. PartyRole, Customer, Seller, Supplier, Competitor, Lead                      
4. PartyRelatedParty, PartyRelationshipType                                     
5. PartyIdentification, PartyIdentificationType                                 
6. ContactPoint, ContactPointEmail, ContactPointPhone                           
7. ContactPointAddress, ContactPointSocial, ContactPointApp                     
8. ContactPointLocation, ContactPointType                                       
                                                                                
### 10.2 Individual-Specific Entities                                           
                                                                                
- PersonEducation, PersonEmployment, PersonTraining                             
- PersonLifeEvent, PersonLifeEventType, PersonLifeStage                         
- PersonLanguage                                                                
- Gender, Pronoun, Ethnicity, Religion, MaritalStatus                           
- PersonalityType, PersonalValueType, LifeStyleType                             
- Occupation, EmploymentStatus                                                  
                                                                                
### 10.3 Organization-Specific Entities                                         
                                                                                
- LegalEntity, LegalOrganizationType, BusinessLegalStatus                       
- BusinessOwnership, BankruptcyType                                             
- SICCode, ISICCode, NAICSCode                                                  
- BusinessSizeType, BusinessActivity                                            
- BusinessBrand, BrandGrade, OrganizationMilestone                              
                                                                                
### 10.4 Lead & Privacy Entities                                                
                                                                                
- Lead, LeadStatus, LeadSource, LeadRating                                      
- DoNotProcessReason                                                            
- TaxExemptionCertificate                                                       
- ResidenceCaptureMethod                                                        
                                                                                
---                                                                             
                                                                                
## 11. Implementation Patterns                                                  
                                                                                
### 11.1 Pattern 1: CRM Identity Backbone                                       
                                                                                
**Architecture**:                                                               
```                                                                             
Party (Master Identity)                                                         
                                                                               
Account (Billing Relationship)                                                  
                                                                               
Opportunities, Cases, Orders                                                    
```                                                                             
                                                                                
**Benefits**: Account restructures don't break identity                         
                                                                                
### 11.2 Pattern 2: Cross-System Identity Resolution                            
                                                                                
**Architecture**:                                                               
```                                                                             
Source Systems  Data Cloud  Party DMOs  Unified Individual                   
```                                                                             
                                                                                
**Benefits**: Single view across all systems, no custom ETL                     
                                                                                
### 11.3 Pattern 3: Household-Based Marketing                                   
                                                                                
**Architecture**:                                                               
```                                                                             
Household Party                                                                 
     Parent 1                                                                   
     Parent 2                                                                   
     Children                                                                   
```                                                                             
                                                                                
**Benefits**: Family-level targeting, avoid duplicate mailings                  
                                                                                
### 11.4 Pattern 4: B2B Account-Based Marketing                                 
                                                                                
**Architecture**:                                                               
```                                                                             
Organization Party: "Acme Corp"                                                 
     CEO, CFO, IT Manager                                                       
     Multiple Accounts per department                                           
```                                                                             
                                                                                
**Benefits**: Multi-threaded sales, account-level scoring                       
                                                                                
### 11.5 Pattern 5: GDPR "Right to Be Forgotten"                                
                                                                                
**Implementation**:                                                             
1. Set Individual.shouldForget = true                                           
2. Cascade delete: Party Identifications, Contact Points                        
3. Anonymize transactional records                                              
4. Log deletion for audit                                                       
                                                                                
---                                                                             
                                                                                
## 12. Comparison Matrix                                                        
                                                                                
| Aspect | CIM Party | Industries Party | Data Cloud Party |                    
|--------|-----------|------------------|------------------|                    
| **Purpose** | Canonical model | Operational CRM | Analytical unification |    
| **Format** | JSON-LD | Custom object | Warehouse tables |                     
| **Use Case** | API design | Real-time CRM | Cross-system identity |           
| **Identity Resolution** | No (schema) | No (manual) | Yes (built-in) |        
| **Real-Time** | N/A | Yes | Daily batch |                                     
| **Households** | Subtype | Groups | Party + members |                         
| **Multi-Cloud** | Yes (design) | Single org | Yes (ingest) |                  
| **Cost** | Free (OSS) | Industries license | Data Cloud license |             
| **Best For** | Integration architects | FSC/Insurance | Marketing/Analytics | 
                                                                                
---                                                                             
                                                                                
## 13. Recommendations for Your FS-CRM Project                                  
                                                                                
### 13.1 Recommended Enhancements                                               
                                                                                
#### Enhancement 1: Add Party Abstraction                                       
                                                                                
**Implementation**:                                                             
```typescript                                                                   
interface Party {                                                               
  id: string;                                                                   
  type: 'party';                                                                
  partyType: 'Individual' | 'Organization' | 'Household';                       
  globalPartyId?: string;                                                       
}                                                                               
                                                                                
interface Contact extends Party {                                               
  partyType: 'Individual';                                                      
  firstName: string;                                                            
  lastName: string;                                                             
  // ... existing fields                                                        
}                                                                               
```                                                                             
                                                                                
#### Enhancement 2: Add Party Identification                                    
                                                                                
```typescript                                                                   
interface PartyIdentification {                                                 
  id: string;                                                                   
  type: 'party-identification';                                                 
  partyId: string;                                                              
  identificationType: string;                                                   
  identificationNumber: string;                                                 
}                                                                               
```                                                                             
                                                                                
#### Enhancement 3: Add Contact Points                                          
                                                                                
```typescript                                                                   
interface ContactPointEmail {                                                   
  id: string;                                                                   
  type: 'contact-point-email';                                                  
  partyId: string;                                                              
  emailAddress: string;                                                         
  isPrimary: boolean;                                                           
  isVerified: boolean;                                                          
}                                                                               
```                                                                             
                                                                                
#### Enhancement 4: Add Party Relationships                                     
                                                                                
```typescript                                                                   
interface PartyRelationship {                                                   
  id: string;                                                                   
  type: 'party-relationship';                                                   
  fromPartyId: string;                                                          
  toPartyId: string;                                                            
  relationshipType: string;                                                     
  relatedFromDate: string;                                                      
}                                                                               
```                                                                             
                                                                                
### 13.2 Migration Strategy                                                     
                                                                                
**Phase 1**: Add Party fields to existing entities                              
**Phase 2**: Extract Contact Points                                             
**Phase 3**: Add new Party subtypes (Organization)                              
**Phase 4**: Add Party Identification for cross-system linking                  
                                                                                
---                                                                             
                                                                                
## Conclusion                                                                   
                                                                                
The **Salesforce Party Model** is a sophisticated identity architecture that sol
ves the "who are we dealing with" problem across complex enterprise ecosystems. 
                                                                                
**Key Takeaways**:                                                              
                                                                                
1. **Party = WHO** (identity), separate from **Account = HOW** (relationship)   
2. **Party Identification** critical for cross-system identity resolution       
3. **Contact Points** provide channel-specific communication/consent            
4. **Three implementations** serve different needs: CIM (design), Industries (op
erational), Data Cloud (analytical)                                             
5. **Identity resolution** requires mapping to standard DMOs                    
6. **Households** are first-class entities                                      
7. **Privacy/consent** integrated at Individual and ContactPoint levels         
                                                                                
For your FS-CRM project, adopting Party abstractions would provide **CIM compati
bility**, **multi-system identity resolution**, and **household modeling** while
 maintaining your event-sourced, markdown-based architecture.                   
                                                                                
---                                                                             
                                                                                
**End of Report**                                                               
                                                                                
**Generated**: October 29, 2025                                                 
**Source Material**: `cfm/` (Cloud Information Model), `docs/salesforce-party-mo
del.md`, Web research                                                           
**Entities Analyzed**: 85+ Party-related entities including Party, Individual, O
rganization, Household, GlobalParty, PartyRole, PartyIdentification, PartyRelate
dParty, ContactPoint variations, and configuration entities