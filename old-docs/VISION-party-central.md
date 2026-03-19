# FS-CRM Vision: Party-Centric Architecture with Marketing Cloud DNA

> **Mission**: Transform FS-CRM into a consent-first, Marketing Cloud-inspired CRM where **Party** is the universal identity foundation, enabling compliant, personalized communication at scale.

---

## Table of Contents

- [Executive Summary](#executive-summary)
- [The "Why": Marketing Cloud First](#the-why-marketing-cloud-first)
- [Core Philosophy: Party as Universal Identity](#core-philosophy-party-as-universal-identity)
- [Marketing Cloud DNA: What We're Modeling](#marketing-cloud-dna-what-were-modeling)
- [Consent-First Architecture](#consent-first-architecture)
- [Party-Centric Data Model](#party-centric-data-model)
- [Contact Point Architecture](#contact-point-architecture)
- [Preference Center & Communication Management](#preference-center--communication-management)
- [Email Marketing Capabilities](#email-marketing-capabilities)
- [GDPR/CCPA Compliance by Design](#gdprccpa-compliance-by-design)
- [Identity Resolution & Unification](#identity-resolution--unification)
- [Questions for You](#questions-for-you)
- [Implementation Roadmap](#implementation-roadmap)
- [Success Metrics](#success-metrics)
- [Technical Architecture](#technical-architecture)
- [Appendices](#appendices)

---

## Executive Summary

**Problem**: Today's FS-CRM treats Contacts as the identity anchor, but this breaks down when:
- One person has multiple email addresses, phones, or addresses
- You need channel-specific consent (email ` SMS ` phone)
- GDPR/CCPA requires granular opt-in/opt-out tracking with audit trails
- Marketing campaigns require preference centers and communication limits
- Cross-system identity resolution demands a neutral "Party" concept

**Solution**: Redesign FS-CRM around **Party** as the universal identity layer, inspired by Salesforce Marketing Cloud's consent and Contact Point architecture. **Party separates WHO from HOW you reach them**, enabling:

1. **Consent-first marketing**: Every communication channel tracks explicit opt-in/opt-out with legal basis
2. **Channel-specific contact points**: Email, Phone, Address, Social, App as first-class entities
3. **Preference center**: Self-service portal for managing communication preferences
4. **GDPR/CCPA compliance**: Right to be forgotten, data export, processing restrictions built-in
5. **Identity resolution**: Link multiple identifiers (CRM ID, Loyalty ID, Cookie ID) to one Party

**Outcome**: A CRM that models people the way marketing teams think about themidentity-first, consent-aware, channel-flexible, privacy-compliant.

---

## The "Why": Marketing Cloud First

### Your Use Case: Email Marketing & Consent

You said:
> "these people are right now [marketing targets], and we want to make sure we have all the consent and things tracked and done right. we will be emailing them and marketing to them"

This tells me:
- **Primary use case**: Email marketing campaigns
- **Critical requirement**: Consent tracking (GDPR/CCPA compliance)
- **Future-proofing**: Multi-channel expansion (SMS, push, ads)
- **Data quality**: Need to dedupe and unify identities

### Why Marketing Cloud Architecture?

Marketing Cloud (and its successor, Marketing Cloud Engagement on Data Cloud) pioneered:

1. **Contact Point Consent**: Granular opt-in/opt-out at the email/phone/channel level
2. **Data Use Purpose**: Track consent per purpose ("newsletters", "promotions", "transactional")
3. **Legal Basis**: GDPR Article 6 compliance (Consent, Legitimate Interest, Contract, etc.)
4. **Preference Center**: Self-service UI for customers to manage communication preferences
5. **Communication Limits**: Frequency caps, exclusion lists, suppression logic
6. **Journey Builder Integration**: Use consent data to gate messaging across channels

By adopting this model, FS-CRM becomes a **consent-first CRM** that can power compliant marketing without bolting consent on as an afterthought.

---

## Core Philosophy: Party as Universal Identity

### The Problem with Contact-First Design

Today's FS-CRM:
```
Contact {
  id: "con_xyz",
  email: "jane@example.com",   // What if she has 3 emails?
  phone: "+1-555-1234",          // What if she opts out SMS but not email?
  mailing_address: {...}         // What if this is outdated?
}
```

**Issues**:
- Email/phone embedded in Contact ’ no way to model multiple emails per person
- No channel-specific consent ’ can't honor "email yes, SMS no"
- No audit trail ’ can't prove when consent was captured
- No identity resolution ’ duplicate Contacts for same person with different emails

### The Party-First Solution

```
Party {
  id: "pty_abc",
  party_type: "Individual",
  global_party_id: "...",        // Optional: cross-system unification ID
  primary_account_id: "acc_xyz"  // Business relationship
}

Individual {
  id: "ind_123",
  party_id: "pty_abc",
  person_name: "Jane Doe",
  first_name: "Jane",
  last_name: "Doe",
  birth_date: "1985-03-15",

  // GDPR/CCPA flags (on the person)
  has_opted_out_processing: false,
  has_opted_out_profiling: false,
  has_opted_out_tracking: false,
  should_forget: false,
  do_not_process_from_update_date: null,
  do_not_market_from_update_date: null,
  do_forget_me_from_update_date: null
}

ContactPointEmail {
  id: "cpe_001",
  party_id: "pty_abc",
  email_address: "jane@example.com",
  email_domain: "example.com",
  is_primary: true,
  is_verified: true,
  bounced_date: null,
  bounce_reason: null
}

ContactPointEmail {
  id: "cpe_002",
  party_id: "pty_abc",
  email_address: "jane.doe@work.com",
  email_domain: "work.com",
  is_primary: false,
  is_verified: true
}

ContactPointConsent {
  id: "cpc_001",
  contact_point_id: "cpe_001",           // jane@example.com
  contact_point_type: "Email",
  data_use_purpose: "Marketing",         // or "Newsletters", "Promotions", "Transactional"
  consent_status: "OptIn",               // OptIn, OptOut, NotCaptured, Pending
  consent_captured_source: "Web Form",
  consent_captured_date_time: "2025-01-15T10:30:00Z",
  consent_giver_id: "pty_abc",           // Who gave consent
  legal_basis: "Consent",                // GDPR Article 6: Consent, Legitimate Interest, Contract, etc.
  opt_out_date_time: null,
  double_opt_in_date_time: "2025-01-15T10:32:00Z"
}

ContactPointConsent {
  id: "cpc_002",
  contact_point_id: "cpe_002",           // jane.doe@work.com
  contact_point_type: "Email",
  data_use_purpose: "Transactional",     // Work email only for receipts/invoices
  consent_status: "OptIn",
  legal_basis: "Contract"                // Part of purchase agreement
}
```

**Benefits**:
- **One Party, multiple emails**: Jane has 2 email addresses with different consent rules
- **Channel-specific consent**: Personal email for marketing, work email for transactional only
- **Audit trail**: Timestamp, source, legal basis all tracked
- **GDPR compliance**: If Jane invokes "right to be forgotten", set `should_forget = true` on Individual and cascade delete across all Contact Points
- **Preference center**: Jane can manage consent per email per purpose via self-service UI

---

## Marketing Cloud DNA: What We're Modeling

### 1. Contact Point Consent (Core Object)

The heart of Marketing Cloud's consent management:

```typescript
interface ContactPointConsent {
  id: string;                           // cpc_01...
  contact_point_id: string;             // FK to ContactPointEmail/Phone/Address
  contact_point_type: "Email" | "Phone" | "SMS" | "Address" | "Social" | "App";
  party_id: string;                     // FK to Party (the person)

  // What is consent for?
  data_use_purpose_id: string;          // FK to DataUsePurpose lookup
  data_use_purpose: string;             // "Marketing", "Newsletters", "Promotions", "Transactional", "Service Alerts"

  // Consent state
  consent_status: "OptIn" | "OptOut" | "Pending" | "NotCaptured";
  engagement_channel_type_id?: string;  // FK to EngagementChannelType (e.g., "Email Newsletter")

  // Legal compliance (GDPR Article 6)
  legal_basis: "Consent" | "Contract" | "Legal Obligation" | "Vital Interest" | "Public Task" | "Legitimate Interest";
  legal_basis_id?: string;              // FK to DataUseLegalBasis lookup

  // Audit trail
  consent_captured_source: string;      // "Web Form", "Phone Call", "In-Store Kiosk", "Email Link", "API"
  consent_captured_date_time: string;   // ISO 8601 timestamp
  consent_captured_level: "Contact Point" | "Party";
  consent_giver_id: string;             // FK to Party (who gave consent)

  // Opt-in/out tracking
  double_opt_in_date_time?: string;     // For confirmed opt-in (email verification)
  opt_in_date_time?: string;
  opt_out_date_time?: string;

  // Effective period
  effective_from_date: string;
  effective_to_date?: string;

  // Business context
  business_unit_id?: string;            // Marketing Cloud Business Unit
  brand_id?: string;                    // Multi-brand consent

  // Metadata
  name?: string;                        // "Jane Doe - jane@example.com - Marketing Emails"
  owner_id?: string;                    // CRM user who captured consent
  created_at: string;
  updated_at: string;
}
```

**Key Insights**:
- Consent is **per Contact Point** (not per Party) ’ Jane can opt in via personal email, opt out via work email
- Consent is **per Purpose** ’ Jane might say yes to newsletters, no to promotions
- **Legal Basis** matters for GDPR ’ "Consent" requires opt-in, "Legitimate Interest" allows marketing unless opted out
- **Audit trail** required for compliance audits

### 2. Data Use Purpose (Lookup Table)

Define WHY you're contacting someone:

```typescript
interface DataUsePurpose {
  id: string;
  name: string;                         // "Marketing Emails", "Service Alerts", "Product Updates", "Billing Notices"
  description: string;
  canonical_name: string;               // Standardized: "Marketing", "Transactional", "Service", "Research"
  legal_basis: string;                  // Default legal basis for this purpose
  is_active: boolean;
}
```

**Examples**:
- **Marketing**: Newsletters, promotions, product announcements (requires Consent or Legitimate Interest)
- **Transactional**: Order confirmations, password resets, receipts (Legal Obligation or Contract)
- **Service**: Account updates, security alerts (Contract or Vital Interest)
- **Research**: Surveys, feedback requests (Consent or Legitimate Interest)

### 3. Contact Point Type Consent (Aggregate View)

Marketing Cloud also tracks consent at the **channel type** level (all emails, all phones):

```typescript
interface ContactPointTypeConsent {
  id: string;
  party_id: string;
  contact_point_type: "Email" | "Phone" | "Address" | "Social";
  data_use_purpose_id: string;
  consent_status: "OptIn" | "OptOut";
  effective_from_date: string;
  effective_to_date?: string;
}
```

**Use case**: "I don't want ANY marketing emails" ’ sets ContactPointTypeConsent for Email + Marketing to OptOut, overriding individual email consents.

### 4. Preference Center (Self-Service UI)

A web page (or API) where customers manage their preferences:

**UI Features**:
- **List all Contact Points**: "Manage emails: jane@example.com, jane.doe@work.com"
- **Per-purpose toggles**: "Marketing Emails [ON] Promotional SMS [OFF] Service Alerts [ON]"
- **Communication frequency**: "Weekly digest | Daily updates"
- **Unsubscribe all**: One-click opt-out from all marketing
- **Data rights**: "Download my data" | "Delete my account"

**Technical Requirements**:
- Public URL with secure token (e.g., `https://example.com/preferences?token=...`)
- Update ContactPointConsent records via API
- Send confirmation email on preference changes
- Audit log every change

### 5. Suppression Lists & Communication Limits

Marketing Cloud features to prevent over-messaging:

```typescript
interface CommunicationLimit {
  party_id: string;
  channel_type: "Email" | "SMS";
  max_sends_per_day: number;            // e.g., 2 emails per day
  max_sends_per_week: number;
  max_sends_per_month: number;
  exclude_transactional: boolean;       // Don't count order confirmations
}

interface SuppressionList {
  id: string;
  name: string;                         // "Bounced Emails", "Opted Out - All Marketing", "VIP List"
  type: "Bounce" | "OptOut" | "Manual" | "Compliance";
  contact_points: string[];             // Array of ContactPointEmail IDs
}
```

**Use cases**:
- **Bounce suppression**: Auto-exclude emails that bounced 3+ times
- **Fatigue management**: Don't send more than 2 marketing emails per day
- **VIP exclusion**: Never include executives in promotional campaigns

---

## Consent-First Architecture

### The Consent Decision Engine

Before sending any communication, check:

```typescript
async function canSend(
  partyId: string,
  contactPointId: string,
  contactPointType: "Email" | "Phone" | "SMS",
  purpose: string
): Promise<{ allowed: boolean; reason?: string }> {

  // 1. Check Party-level blocks (GDPR rights)
  const individual = await getIndividual(partyId);
  if (individual.should_forget) {
    return { allowed: false, reason: "Party requested to be forgotten" };
  }
  if (individual.has_opted_out_processing) {
    return { allowed: false, reason: "Party opted out of all processing" };
  }
  if (individual.do_not_market_from_update_date && purpose === "Marketing") {
    return { allowed: false, reason: "Party opted out of marketing" };
  }

  // 2. Check Contact Point status
  const contactPoint = await getContactPoint(contactPointId);
  if (contactPoint.bounced_date && contactPoint.bounce_type === "Hard") {
    return { allowed: false, reason: "Email hard bounced" };
  }
  if (!contactPoint.is_verified && purpose === "Marketing") {
    return { allowed: false, reason: "Email not verified (no double opt-in)" };
  }

  // 3. Check Contact Point Consent
  const consent = await getContactPointConsent(contactPointId, purpose);
  if (!consent || consent.consent_status === "OptOut") {
    return { allowed: false, reason: `No consent for ${purpose}` };
  }
  if (consent.consent_status === "Pending") {
    return { allowed: false, reason: "Consent pending verification" };
  }

  // 4. Check Contact Point Type Consent (channel-level override)
  const typeConsent = await getContactPointTypeConsent(partyId, contactPointType, purpose);
  if (typeConsent?.consent_status === "OptOut") {
    return { allowed: false, reason: `Opted out of all ${contactPointType} for ${purpose}` };
  }

  // 5. Check Suppression Lists
  const suppressed = await isInSuppressionList(contactPointId);
  if (suppressed) {
    return { allowed: false, reason: "Contact point in suppression list" };
  }

  // 6. Check Communication Limits
  const limitsExceeded = await checkCommunicationLimits(partyId, contactPointType);
  if (limitsExceeded) {
    return { allowed: false, reason: "Communication frequency limit exceeded" };
  }

  // 7. All checks passed
  return { allowed: true };
}
```

**Integration Points**:
- **Email API**: Call `canSend()` before queueing message
- **Campaign Builder**: Filter audience by consent before sending batch
- **Journey Builder**: Use consent as entry/exit criteria for automation
- **Reporting**: Track "suppressed due to consent" vs "suppressed due to bounce" metrics

### Consent Capture Workflows

**1. Web Form Submission (Single Opt-In)**:
```
User fills form ’ Submit ’ Create Party + Individual + ContactPointEmail ’
Create ContactPointConsent (status: "OptIn", source: "Web Form", captured_date: NOW) ’
Send welcome email
```

**2. Double Opt-In (Email Verification)**:
```
User fills form ’ Create ContactPointConsent (status: "Pending") ’
Send verification email with link ’ User clicks link ’
Update consent (status: "OptIn", double_opt_in_date: NOW) ’
Add to marketing audience
```

**3. Opt-Out Link in Email**:
```
User clicks unsubscribe ’ Landing page with options:
  - "Unsubscribe from newsletters only" ’ Update consent for "Newsletters" purpose
  - "Unsubscribe from all marketing" ’ Update ContactPointTypeConsent for Email + Marketing
  - "Never email me again" ’ Update all ContactPointConsent for this email to OptOut
’ Confirmation page ’ Send "you've been unsubscribed" email (transactional, ignores consent)
```

**4. Preference Center Update**:
```
User accesses preference center ’ Shows all Contact Points + current consent states ’
User toggles preferences ’ Update ContactPointConsent records ’
Audit log change (who, what, when) ’ Send confirmation email
```

### Consent Expiration & Re-Consent

Some jurisdictions require periodic re-consent:

```typescript
interface ConsentExpirationPolicy {
  data_use_purpose: string;
  expires_after_months: number;         // e.g., 24 months for marketing
  warning_before_expiry_days: number;   // Send reminder 30 days before expiration
  auto_expire: boolean;                 // Auto-set to OptOut after expiration?
}

// Cron job: Check for expiring consent
async function checkExpiringConsent() {
  const expiring = await db.query(`
    SELECT * FROM contact_point_consent
    WHERE consent_status = 'OptIn'
    AND consent_captured_date_time < NOW() - INTERVAL '24 months'
    AND data_use_purpose = 'Marketing'
  `);

  for (const consent of expiring) {
    // Send re-consent email
    await sendReConsentEmail(consent.contact_point_id, consent.party_id);
    // Mark as Pending
    await updateConsent(consent.id, { consent_status: "Pending" });
  }
}
```

---

## Party-Centric Data Model

### Entity Hierarchy

```
Party (Universal Identity)
   Individual (Person-specific attributes)
      PartyIdentification (External IDs: CRM, Loyalty, Cookie, Driver's License)
      ContactPointEmail (jane@example.com, jane.doe@work.com)
         ContactPointConsent (per email, per purpose)
      ContactPointPhone (+1-555-1234, +1-555-5678)
         ContactPointConsent (per phone, per purpose)
      ContactPointAddress (123 Main St, 456 Oak Ave)
      ContactPointSocial (@janedoe, facebook.com/janedoe)
      ContactPointApp (iOS push token, Android push token)
   Organization (Company-specific attributes)
      PartyIdentification (DUNS, Tax ID, External CRM ID)
      ContactPointEmail (info@company.com)
      ContactPointPhone (+1-800-123-4567)
      ContactPointAddress (Corporate HQ)
   Household (Group of Individuals sharing address/finances)
       PartyRelationship (links Individuals to Household)
       ContactPointAddress (shared family address)

PartyRelationship (links Parties: Parent, Child, Spouse, Member, Subsidiary)
DataUsePurpose (lookup: Marketing, Transactional, Service, Research)
DataUseLegalBasis (lookup: Consent, Contract, Legal Obligation, Legitimate Interest)
ContactPointTypeConsent (channel-level consent: all emails, all phones)
SuppressionList (bounce lists, opt-out lists, VIP lists)
CommunicationLimit (per-party frequency caps)
```

### Core Entities (Detailed)

#### Party

```typescript
interface Party {
  id: string;                           // pty_01...
  type: "Party";
  party_type: "Individual" | "Organization" | "Household" | "Uncategorized";
  global_party_id?: string;             // Cross-system unification ID (Data Cloud)
  primary_account_id?: string;          // FK to Account (business relationship)
  no_merge_reason?: string;             // Why shouldn't this Party be merged?

  // Metadata
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}
```

#### Individual

```typescript
interface Individual {
  id: string;                           // ind_01...
  type: "Individual";
  party_id: string;                     // FK to Party (required)

  // Core identity
  person_name: string;                  // Full name (required)
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  preferred_name?: string;              // "Jane" instead of "Jennifer"
  salutation?: string;                  // Mr., Ms., Dr., etc.
  name_suffix?: string;                 // Jr., III, PhD

  // Demographics
  birth_date?: string;                  // ISO 8601 date
  gender?: "Male" | "Female" | "Non-Binary" | "Prefer Not to Say";
  pronoun?: "He/Him" | "She/Her" | "They/Them" | "Other";
  primary_language?: string;            // en, es, fr, etc.

  // Contact
  photo_url?: string;
  website_url?: string;

  // Privacy & Consent (GDPR/CCPA)
  has_opted_out_processing: boolean;    // GDPR Article 21: Right to object
  has_opted_out_profiling: boolean;     // No behavioral targeting
  has_opted_out_tracking: boolean;      // No cookies/analytics
  has_opted_out_geo_tracking: boolean;  // No location tracking
  has_opted_out_solicit: boolean;       // No marketing
  should_forget: boolean;               // GDPR Article 17: Right to be forgotten
  can_store_pii_elsewhere: boolean;     // Can data leave primary system?
  send_individual_data: boolean;        // GDPR Article 20: Right to data portability

  // Privacy update timestamps
  do_not_process_from_update_date?: string;
  do_not_process_reason?: string;       // "Accuracy Questioned", "Processing Unlawful", etc.
  do_not_market_from_update_date?: string;
  do_not_profile_from_update_date?: string;
  do_not_track_update_date?: string;
  do_not_track_location_update_date?: string;
  do_forget_me_from_update_date?: string;
  do_extract_my_data_update_date?: string;

  // Compliance
  over_age_number?: number;             // 13, 16, 18 (COPPA, GDPR age gates)
  residence_country?: string;           // Determines jurisdiction (GDPR, CCPA, etc.)
  residence_capture_method?: "User Provided" | "IP Geolocation" | "Billing Address";

  // Household
  primary_household_id?: string;        // FK to Household

  // Metadata
  created_at: string;
  updated_at: string;
}
```

#### ContactPointEmail

```typescript
interface ContactPointEmail {
  id: string;                           // cpe_01...
  type: "ContactPointEmail";
  party_id: string;                     // FK to Party (required)

  // Email attributes
  email_address: string;                // jane@example.com (required, unique)
  email_domain: string;                 // example.com (computed)
  email_mailbox: string;                // jane (computed)

  // Status
  is_primary: boolean;                  // Default email for this Party
  is_verified: boolean;                 // Email ownership confirmed (double opt-in)
  verified_date?: string;

  // Deliverability
  bounce_type?: "Hard" | "Soft" | "Technical";
  bounced_date?: string;
  bounce_reason?: string;               // "Mailbox full", "Invalid address", etc.
  bounce_count: number;                 // Auto-suppress after 3 hard bounces

  // Engagement
  last_opened_date?: string;
  last_clicked_date?: string;
  last_sent_date?: string;
  open_count: number;
  click_count: number;

  // Metadata
  best_time_to_contact?: string;        // "9am-5pm EST"
  best_day_to_contact?: string;         // "Weekdays"
  external_source_id?: string;          // Imported from external system
  created_at: string;
  updated_at: string;
}
```

#### ContactPointPhone

```typescript
interface ContactPointPhone {
  id: string;                           // cpp_01...
  type: "ContactPointPhone";
  party_id: string;                     // FK to Party (required)

  // Phone attributes
  telephone_number: string;             // Raw input (required)
  formatted_e164_phone_number: string;  // +15551234567 (E.164 standard)
  formatted_national_phone_number: string; // (555) 123-4567
  formatted_international_phone_number: string; // +1 555-123-4567
  phone_country_code: string;           // +1
  area_code: string;                    // 555
  extension_number?: string;            // x1234

  // Type
  primary_phone_type: "Mobile" | "Home" | "Work" | "Fax" | "Other";
  is_primary: boolean;
  is_sms_capable: boolean;              // Can receive SMS?
  is_fax_capable: boolean;

  // Status
  is_verified: boolean;
  verified_date?: string;

  // Engagement
  last_called_date?: string;
  last_sms_sent_date?: string;

  // Metadata
  best_time_to_contact?: string;
  device_id?: string;                   // Mobile device identifier
  created_at: string;
  updated_at: string;
}
```

#### ContactPointAddress

```typescript
interface ContactPointAddress {
  id: string;                           // cpa_01...
  type: "ContactPointAddress";
  party_id: string;                     // FK to Party (required)

  // Address components
  address_line_1?: string;              // 123 Main St
  address_line_2?: string;              // Apt 4B
  address_line_3?: string;
  address_line_4?: string;
  city_name?: string;
  state_province_name?: string;
  postal_code_text?: string;
  country_name?: string;

  // Geolocation
  geo_latitude?: number;
  geo_longitude?: number;

  // Type
  is_primary: boolean;
  is_used_for_billing: boolean;
  is_used_for_shipping: boolean;

  // Status
  is_verified: boolean;                 // Address validation service confirmed
  verified_date?: string;

  // Metadata
  contact_phone_id?: string;            // FK to ContactPointPhone (delivery contact)
  created_at: string;
  updated_at: string;
}
```

#### ContactPointConsent

```typescript
interface ContactPointConsent {
  id: string;                           // cpc_01...
  type: "ContactPointConsent";
  party_id: string;                     // FK to Party (required)
  contact_point_id: string;             // FK to ContactPointEmail/Phone/Address (required)
  contact_point_type: "Email" | "Phone" | "SMS" | "Address" | "Social" | "App";

  // What is consent for?
  data_use_purpose_id: string;          // FK to DataUsePurpose
  data_use_purpose: string;             // Denormalized: "Marketing", "Newsletters", "Transactional"
  engagement_channel_type?: string;     // "Email Newsletter", "Promotional SMS", "Direct Mail"

  // Consent state
  consent_status: "OptIn" | "OptOut" | "Pending" | "NotCaptured";

  // Legal basis (GDPR Article 6)
  legal_basis: "Consent" | "Contract" | "Legal Obligation" | "Vital Interest" | "Public Task" | "Legitimate Interest";
  legal_basis_id?: string;              // FK to DataUseLegalBasis

  // Capture details
  consent_captured_source: string;      // "Web Form", "Phone Call", "Email Link", "API", "In-Person"
  consent_captured_date_time: string;   // ISO 8601 timestamp (required)
  consent_captured_level: "Contact Point" | "Party";
  consent_giver_id: string;             // FK to Party (who gave consent, usually same as party_id)

  // Opt-in/out tracking
  double_opt_in_date_time?: string;     // Email verification timestamp
  opt_in_date_time?: string;
  opt_out_date_time?: string;

  // Effective period
  effective_from_date: string;
  effective_to_date?: string;           // Consent expiration (if applicable)

  // Business context
  business_unit_id?: string;            // Multi-BU consent isolation
  brand_id?: string;                    // Multi-brand consent

  // Metadata
  name?: string;                        // Human-readable: "Jane Doe - jane@example.com - Marketing"
  owner_id?: string;                    // CRM user who captured consent
  external_source_id?: string;
  created_at: string;
  updated_at: string;
}
```

#### DataUsePurpose (Lookup)

```typescript
interface DataUsePurpose {
  id: string;                           // dup_01...
  type: "DataUsePurpose";
  name: string;                         // "Marketing Emails" (required, unique)
  canonical_name: string;               // "Marketing" (standardized)
  description?: string;
  legal_basis_default: string;          // Default legal basis for this purpose
  requires_double_opt_in: boolean;      // Marketing should require verification
  consent_expiry_months?: number;       // Auto-expire consent after X months (e.g., 24 for marketing)
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
```

**Seed Data**:
```json
[
  { "name": "Marketing Emails", "canonical_name": "Marketing", "legal_basis_default": "Consent", "requires_double_opt_in": true, "consent_expiry_months": 24 },
  { "name": "Promotional SMS", "canonical_name": "Marketing", "legal_basis_default": "Consent", "requires_double_opt_in": true },
  { "name": "Product Newsletters", "canonical_name": "Marketing", "legal_basis_default": "Legitimate Interest" },
  { "name": "Transactional Emails", "canonical_name": "Transactional", "legal_basis_default": "Contract", "requires_double_opt_in": false },
  { "name": "Service Alerts", "canonical_name": "Service", "legal_basis_default": "Contract" },
  { "name": "Account Notifications", "canonical_name": "Service", "legal_basis_default": "Contract" },
  { "name": "Surveys & Feedback", "canonical_name": "Research", "legal_basis_default": "Legitimate Interest" }
]
```

#### PartyIdentification

```typescript
interface PartyIdentification {
  id: string;                           // pid_01...
  type: "PartyIdentification";
  party_id: string;                     // FK to Party (required)

  // Identification details
  identification_number: string;        // "12345678" (required)
  party_identification_type: string;    // "CRM Contact ID", "Loyalty Number", "Cookie ID", "Driver's License", "Passport"
  identification_name?: string;         // "Salesforce Contact ID"
  issuing_authority?: string;           // "State of California DMV"
  issuing_country?: string;

  // Validity
  issued_date?: string;
  expiry_date?: string;
  is_verified: boolean;

  // Usage
  is_primary: boolean;                  // Primary identifier for this Party

  // Metadata
  created_at: string;
  updated_at: string;
}
```

**Use cases**:
- **Cross-system identity**: Link CRM Contact ID to Marketing Cloud Subscriber ID to Web Cookie ID
- **Exact-match identity resolution**: Data Cloud uses PartyIdentification for deterministic matching
- **Government IDs**: Store passport/driver's license for KYC compliance (insurance, banking)

---

## Contact Point Architecture

### Why Contact Points Matter

**Traditional CRM**:
```
Contact.email = "jane@example.com"
```
L Problem: What if Jane has 3 emails? What if one bounces? What if she opts out from one but not others?

**Contact Point Architecture**:
```
Party.id = "pty_abc"
ContactPointEmail[0] = { email: "jane@example.com", is_primary: true, is_verified: true }
ContactPointEmail[1] = { email: "jane.doe@work.com", is_primary: false, is_verified: true }
ContactPointEmail[2] = { email: "old_email@aol.com", is_primary: false, bounced_date: "2024-12-01" }
```
 Solution: Each email is a separate entity with its own status, consent, and engagement history.

### Contact Point Types

| Type | Description | Key Attributes | Use Cases |
|------|-------------|----------------|-----------|
| **Email** | Email address | `email_address`, `is_verified`, `bounced_date` | Newsletters, promotions, transactional emails |
| **Phone** | Phone number | `formatted_e164_phone_number`, `is_sms_capable` | SMS campaigns, phone calls |
| **Address** | Mailing address | `address_line_1`, `city_name`, `postal_code_text` | Direct mail, shipping |
| **Social** | Social media handle | `social_handle`, `social_network` (Twitter, LinkedIn) | Social ads, influencer targeting |
| **App** | App push token | `push_token`, `platform` (iOS, Android) | Mobile push notifications |

### Contact Point Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Created: User provides email
    Created --> Pending: Send verification email
    Pending --> Verified: User clicks verification link
    Pending --> Expired: 7 days no verification
    Verified --> Bounced: Email delivery fails
    Bounced --> Verified: Bounce resolved (soft bounce)
    Bounced --> Invalid: 3+ hard bounces
    Verified --> [*]: Party deleted
    Invalid --> [*]: Permanently suppressed
```

### Contact Point Status Flags

```typescript
// ContactPointEmail status logic
const emailStatus = {
  isActive: !bounced_date || bounce_type === "Soft",
  isVerified: is_verified && verified_date,
  isPrimary: is_primary,
  isDeliverable: !bounced_date || (bounce_type === "Soft" && bounce_count < 3),
  needsVerification: !is_verified && created_at > 7 days ago,
  isSuppressed: bounce_count >= 3 && bounce_type === "Hard"
};

// Marketing send eligibility
const canSendMarketing =
  emailStatus.isActive &&
  emailStatus.isVerified &&
  emailStatus.isDeliverable &&
  !emailStatus.isSuppressed &&
  hasConsent(email.id, "Marketing");
```

### Normalization & Validation

**Email Normalization**:
```typescript
function normalizeEmail(email: string): { address: string; domain: string; mailbox: string } {
  const [mailbox, domain] = email.toLowerCase().trim().split('@');
  return {
    address: `${mailbox}@${domain}`,
    domain,
    mailbox
  };
}

// Deduplication: jane@example.com == JANE@Example.com
```

**Phone Normalization (E.164)**:
```typescript
import { parsePhoneNumberFromString } from 'libphonenumber-js';

function normalizePhone(phone: string, defaultCountry: string = 'US'): {
  e164: string;
  national: string;
  international: string;
  countryCode: string;
  areaCode: string;
} {
  const parsed = parsePhoneNumberFromString(phone, defaultCountry);
  if (!parsed || !parsed.isValid()) {
    throw new Error(`Invalid phone: ${phone}`);
  }

  return {
    e164: parsed.format('E.164'),                // +15551234567
    national: parsed.format('NATIONAL'),         // (555) 123-4567
    international: parsed.format('INTERNATIONAL'), // +1 555-123-4567
    countryCode: `+${parsed.countryCallingCode}`,
    areaCode: parsed.nationalNumber.slice(0, 3)
  };
}

// Deduplication: (555) 123-4567 == +1-555-123-4567 == 555.123.4567
```

**Address Validation**:
```typescript
// Integrate with address validation service (SmartyStreets, Google Maps Geocoding API)
async function validateAddress(address: ContactPointAddress): Promise<{
  is_valid: boolean;
  standardized_address?: ContactPointAddress;
  geo_latitude?: number;
  geo_longitude?: number;
}> {
  const response = await smartyStreetsAPI.verify(address);
  return {
    is_valid: response.valid,
    standardized_address: response.standardized,
    geo_latitude: response.metadata.latitude,
    geo_longitude: response.metadata.longitude
  };
}
```

---

## Preference Center & Communication Management

### Preference Center UI

**Public URL**: `https://your-crm.com/preferences?token={secure_token}`

**Page Sections**:

1. **Your Contact Information**
   ```
   Email Addresses:
    jane@example.com (Primary) [Verified ]
    jane.doe@work.com [Verified ]

   Phone Numbers:
    +1 (555) 123-4567 (Mobile, Primary) [SMS Capable]
   ```

2. **Communication Preferences**
   ```
   Marketing Emails
    Product Updates & Announcements
    Promotional Offers & Discounts
    Monthly Newsletter

   Frequency: [Weekly Digest ¼]

   SMS Messages
    Flash Sales & Limited-Time Offers
    Order Status Updates

   Direct Mail
    Catalogs & Brochures
   ```

3. **Transactional Communications** (cannot opt out)
   ```
   These messages are required for your account:
    Order Confirmations
    Shipping Notifications
    Password Reset Emails
    Security Alerts
   ```

4. **Privacy Rights** (GDPR/CCPA)
   ```
   [Download My Data] - Export all personal data as JSON
   [Delete My Account] - Permanently remove all data (cannot be undone)
   [Stop Processing My Data] - Pause all non-essential processing
   ```

5. **Quick Actions**
   ```
   [Unsubscribe from All Marketing] - One-click opt-out
   [Manage Individual Emails] - Per-email consent settings
   ```

### Preference Center API

**Endpoints**:

```typescript
// Get preference center data
GET /api/preferences?token={secure_token}
Response: {
  party: { id, person_name, ... },
  contact_points: [
    { type: "Email", email_address: "jane@example.com", is_primary: true, is_verified: true },
    { type: "Phone", formatted_national_phone_number: "(555) 123-4567", is_sms_capable: true }
  ],
  consents: [
    { contact_point_id: "cpe_001", data_use_purpose: "Marketing", consent_status: "OptIn" },
    { contact_point_id: "cpe_001", data_use_purpose: "Newsletters", consent_status: "OptIn" }
  ],
  communication_limits: {
    max_emails_per_day: 2,
    max_sms_per_week: 1
  }
}

// Update consent
POST /api/preferences/consent
Body: {
  token: "{secure_token}",
  contact_point_id: "cpe_001",
  data_use_purpose: "Marketing",
  consent_status: "OptOut"
}
Response: { success: true, updated_at: "2025-10-29T10:30:00Z" }

// Unsubscribe from all marketing
POST /api/preferences/unsubscribe-all
Body: { token: "{secure_token}" }
Response: { success: true, contact_points_updated: 2 }

// Download data (GDPR Article 20)
POST /api/preferences/export-data
Body: { token: "{secure_token}" }
Response: { download_url: "https://..." }

// Delete account (GDPR Article 17)
POST /api/preferences/delete-account
Body: { token: "{secure_token}", confirmation: "DELETE" }
Response: { success: true, deletion_scheduled: "2025-11-05T00:00:00Z" }
```

### Secure Token Generation

```typescript
import jwt from 'jsonwebtoken';

function generatePreferenceCenterToken(partyId: string): string {
  return jwt.sign(
    { party_id: partyId, purpose: "preference_center" },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
}

// Include token in every marketing email footer:
// <a href="https://your-crm.com/preferences?token={token}">Manage Preferences</a>
```

### Communication Frequency Management

```typescript
interface CommunicationLimit {
  id: string;
  party_id: string;
  channel_type: "Email" | "SMS" | "Phone" | "DirectMail";
  max_sends_per_day?: number;
  max_sends_per_week?: number;
  max_sends_per_month?: number;
  exclude_transactional: boolean;       // Don't count order confirmations
  created_at: string;
  updated_at: string;
}

// Check before sending
async function checkFrequencyLimit(partyId: string, channelType: string): Promise<boolean> {
  const limit = await getCommunicationLimit(partyId, channelType);
  if (!limit) return true; // No limit set

  const sentToday = await countSentMessages(partyId, channelType, "today", limit.exclude_transactional);
  if (limit.max_sends_per_day && sentToday >= limit.max_sends_per_day) {
    return false; // Daily limit exceeded
  }

  const sentThisWeek = await countSentMessages(partyId, channelType, "week", limit.exclude_transactional);
  if (limit.max_sends_per_week && sentThisWeek >= limit.max_sends_per_week) {
    return false;
  }

  return true;
}
```

---

## Email Marketing Capabilities

### Campaign Management

```typescript
interface Campaign {
  id: string;
  name: string;
  description?: string;
  campaign_type: "Email" | "SMS" | "DirectMail" | "Multi-Channel";
  status: "Draft" | "Scheduled" | "Sending" | "Completed" | "Paused";

  // Audience
  target_party_ids?: string[];          // Explicit list
  segment_query?: string;               // SQL query for dynamic segment
  suppression_list_ids?: string[];      // Exclude these Contact Points

  // Content
  subject_line?: string;
  from_name?: string;
  from_email?: string;
  reply_to_email?: string;
  html_body?: string;
  plain_text_body?: string;

  // Sending
  scheduled_send_date_time?: string;
  send_immediately: boolean;
  test_send_email?: string;

  // Consent
  required_consent_purpose: string;     // e.g., "Marketing"
  required_legal_basis?: string;

  // Tracking
  track_opens: boolean;
  track_clicks: boolean;

  // Metadata
  created_by: string;
  created_at: string;
  sent_at?: string;
  completed_at?: string;
}

interface CampaignSend {
  id: string;
  campaign_id: string;
  party_id: string;
  contact_point_id: string;             // Which email was used
  send_status: "Queued" | "Sent" | "Delivered" | "Bounced" | "Opened" | "Clicked";
  sent_at?: string;
  delivered_at?: string;
  opened_at?: string;
  first_click_at?: string;
  bounce_type?: "Hard" | "Soft";
  bounce_reason?: string;
  suppression_reason?: string;          // If not sent: "No consent", "Bounced email", etc.
}
```

### Segmentation Engine

**Dynamic Segments** (SQL-based):
```sql
-- Example: "Active customers who haven't purchased in 90 days"
SELECT DISTINCT p.id as party_id, cpe.id as contact_point_id
FROM parties p
JOIN individuals i ON i.party_id = p.id
JOIN contact_point_emails cpe ON cpe.party_id = p.id
JOIN contact_point_consents cpc ON cpc.contact_point_id = cpe.id
LEFT JOIN orders o ON o.party_id = p.id
WHERE p.party_type = 'Individual'
  AND cpe.is_primary = true
  AND cpe.is_verified = true
  AND cpe.bounced_date IS NULL
  AND cpc.data_use_purpose = 'Marketing'
  AND cpc.consent_status = 'OptIn'
  AND (o.order_date IS NULL OR o.order_date < NOW() - INTERVAL '90 days')
  AND i.has_opted_out_processing = false
  AND i.do_not_market_from_update_date IS NULL
```

**Pre-Built Segments**:
```typescript
const segments = {
  "All Marketing Opt-Ins": `
    SELECT party_id, contact_point_id FROM contact_point_consents
    WHERE data_use_purpose = 'Marketing' AND consent_status = 'OptIn'
  `,
  "Verified Emails Only": `
    SELECT party_id, id as contact_point_id FROM contact_point_emails
    WHERE is_verified = true AND bounced_date IS NULL
  `,
  "VIP Customers": `
    SELECT DISTINCT party_id FROM orders
    WHERE total_amount > 10000 AND order_date > NOW() - INTERVAL '1 year'
  `,
  "Newsletter Subscribers": `
    SELECT party_id, contact_point_id FROM contact_point_consents
    WHERE data_use_purpose = 'Newsletters' AND consent_status = 'OptIn'
  `
};
```

### Email Sending Workflow

```typescript
async function sendCampaign(campaignId: string) {
  const campaign = await getCampaign(campaignId);

  // 1. Build audience
  let audience: { party_id: string; contact_point_id: string }[];
  if (campaign.target_party_ids) {
    audience = await getContactPointsForParties(campaign.target_party_ids);
  } else if (campaign.segment_query) {
    audience = await db.query(campaign.segment_query);
  }

  // 2. Apply suppressions
  for (const suppressionListId of campaign.suppression_list_ids || []) {
    const suppressedContactPoints = await getSuppressionList(suppressionListId);
    audience = audience.filter(a => !suppressedContactPoints.includes(a.contact_point_id));
  }

  // 3. Filter by consent
  audience = await Promise.all(audience.map(async (a) => {
    const canSend = await canSendEmail(
      a.party_id,
      a.contact_point_id,
      campaign.required_consent_purpose
    );
    return canSend.allowed ? a : null;
  })).then(results => results.filter(Boolean));

  // 4. Queue sends
  for (const { party_id, contact_point_id } of audience) {
    await createCampaignSend({
      campaign_id: campaignId,
      party_id,
      contact_point_id,
      send_status: "Queued"
    });
  }

  // 5. Process queue (async)
  await processSendQueue(campaignId);
}

async function processSendQueue(campaignId: string) {
  const queuedSends = await getCampaignSends(campaignId, "Queued");

  for (const send of queuedSends) {
    try {
      // Send email via provider (SendGrid, Mailgun, etc.)
      const result = await emailProvider.send({
        to: send.contact_point_email_address,
        from: campaign.from_email,
        subject: campaign.subject_line,
        html: renderTemplate(campaign.html_body, send.party_data),
        tracking: {
          campaign_id: campaignId,
          send_id: send.id
        }
      });

      // Update send status
      await updateCampaignSend(send.id, {
        send_status: "Sent",
        sent_at: new Date().toISOString()
      });

      // Log activity
      await createActivity({
        type: "Email Sent",
        party_id: send.party_id,
        campaign_id: campaignId,
        contact_point_id: send.contact_point_id,
        metadata: { message_id: result.messageId }
      });

    } catch (error) {
      // Handle bounce or failure
      await updateCampaignSend(send.id, {
        send_status: "Bounced",
        bounce_reason: error.message
      });

      // Update Contact Point
      if (error.type === "HardBounce") {
        await updateContactPointEmail(send.contact_point_id, {
          bounced_date: new Date().toISOString(),
          bounce_type: "Hard",
          bounce_reason: error.message,
          bounce_count: sql`bounce_count + 1`
        });
      }
    }
  }
}
```

### Email Templates & Personalization

```typescript
// Handlebars-style templates
const emailTemplate = `
<html>
<body>
  <h1>Hi {{individual.first_name}},</h1>

  <p>We noticed you haven't placed an order in the last 90 days. Here's a special offer just for you:</p>

  <p><strong>20% off your next purchase</strong> with code <code>COMEBACK20</code></p>

  <p><a href="{{preferences_url}}">Manage your email preferences</a></p>

  <p style="font-size: 10px; color: #666;">
    You're receiving this because you opted in to marketing emails on {{consent.consent_captured_date_time | date}}.
    To unsubscribe, <a href="{{unsubscribe_url}}">click here</a>.
  </p>
</body>
</html>
`;

function renderTemplate(template: string, data: {
  individual: Individual;
  party: Party;
  consent: ContactPointConsent;
  preferences_url: string;
  unsubscribe_url: string;
}): string {
  return Handlebars.compile(template)(data);
}
```

### Open & Click Tracking

```typescript
// Webhook from email provider (SendGrid, Mailgun)
POST /api/webhooks/email-events
Body: {
  event: "open" | "click" | "bounce" | "spam",
  campaign_id: "cmp_123",
  send_id: "snd_456",
  timestamp: "2025-10-29T10:30:00Z",
  user_agent: "Mozilla/5.0...",
  ip_address: "192.168.1.1",
  link_url: "https://example.com/product/123"  // for clicks
}

async function handleEmailEvent(event) {
  switch (event.event) {
    case "open":
      await updateCampaignSend(event.send_id, {
        send_status: "Opened",
        opened_at: event.timestamp
      });
      await incrementEngagement(event.contact_point_id, "open_count");
      break;

    case "click":
      await updateCampaignSend(event.send_id, {
        send_status: "Clicked",
        first_click_at: event.timestamp
      });
      await incrementEngagement(event.contact_point_id, "click_count");
      await createActivity({
        type: "Email Link Clicked",
        party_id: event.party_id,
        campaign_id: event.campaign_id,
        metadata: { link_url: event.link_url }
      });
      break;

    case "bounce":
      await handleBounce(event);
      break;
  }
}
```

---

## GDPR/CCPA Compliance by Design

### Right to Be Forgotten (GDPR Article 17)

```typescript
async function forgetIndividual(partyId: string) {
  // 1. Mark Individual for deletion
  await updateIndividual(partyId, {
    should_forget: true,
    do_forget_me_from_update_date: new Date().toISOString()
  });

  // 2. Anonymize or delete Personal Data
  await anonymizeIndividual(partyId);
  await deleteContactPoints(partyId);
  await deletePartyIdentifications(partyId);
  await deleteConsents(partyId);

  // 3. Retain compliance records (audit trail)
  await createComplianceLog({
    party_id: partyId,
    action: "Right to Be Forgotten",
    executed_at: new Date().toISOString(),
    executed_by: "system",
    details: "All personal data anonymized or deleted"
  });

  // 4. Optionally cascade to related records
  await anonymizeActivities(partyId);  // Replace name with "Deleted User"
  await anonymizeOrders(partyId);       // Keep order history but remove PII
}

async function anonymizeIndividual(partyId: string) {
  await updateIndividual(partyId, {
    person_name: "Deleted User",
    first_name: null,
    last_name: null,
    birth_date: null,
    photo_url: null,
    website_url: null
  });
}
```

### Right to Data Portability (GDPR Article 20)

```typescript
async function exportIndividualData(partyId: string): Promise<object> {
  const party = await getParty(partyId);
  const individual = await getIndividual(partyId);
  const contactPoints = await getContactPoints(partyId);
  const consents = await getConsents(partyId);
  const identifications = await getPartyIdentifications(partyId);
  const activities = await getActivities(partyId);
  const orders = await getOrders(partyId);

  return {
    export_date: new Date().toISOString(),
    party: party,
    individual: individual,
    contact_points: contactPoints,
    consents: consents,
    identifications: identifications,
    activities: activities,
    orders: orders,
    metadata: {
      format: "JSON",
      schema_version: "1.0.0"
    }
  };
}

// Endpoint
POST /api/preferences/export-data
Response: {
  download_url: "https://your-crm.com/downloads/{secure_token}.json",
  expires_at: "2025-11-05T00:00:00Z"
}
```

### Consent Audit Trail

```typescript
interface ConsentAuditLog {
  id: string;
  consent_id: string;                   // FK to ContactPointConsent
  party_id: string;
  contact_point_id: string;

  // What changed
  action: "Created" | "Updated" | "Deleted";
  old_consent_status?: string;
  new_consent_status?: string;

  // Who changed it
  changed_by_party_id?: string;         // Self-service preference center
  changed_by_user_id?: string;          // CRM admin
  change_source: "Preference Center" | "Web Form" | "API" | "Admin Portal" | "Email Link";

  // When changed
  changed_at: string;

  // Context
  ip_address?: string;
  user_agent?: string;

  // Metadata
  created_at: string;
}

// Log every consent change
async function updateConsent(consentId: string, updates: Partial<ContactPointConsent>) {
  const oldConsent = await getConsent(consentId);
  await db.update("contact_point_consents", consentId, updates);

  await createConsentAuditLog({
    consent_id: consentId,
    party_id: oldConsent.party_id,
    contact_point_id: oldConsent.contact_point_id,
    action: "Updated",
    old_consent_status: oldConsent.consent_status,
    new_consent_status: updates.consent_status,
    changed_at: new Date().toISOString(),
    change_source: updates.change_source || "API"
  });
}
```

### Jurisdiction Detection

```typescript
// Determine which privacy laws apply
function getApplicablePrivacyLaws(individual: Individual): string[] {
  const laws: string[] = [];

  // GDPR (EU/EEA)
  const gdprCountries = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];
  if (individual.residence_country && gdprCountries.includes(individual.residence_country)) {
    laws.push("GDPR");
  }

  // CCPA (California)
  if (individual.residence_country === "US" && individual.residence_state === "CA") {
    laws.push("CCPA");
  }

  // PIPEDA (Canada)
  if (individual.residence_country === "CA") {
    laws.push("PIPEDA");
  }

  // LGPD (Brazil)
  if (individual.residence_country === "BR") {
    laws.push("LGPD");
  }

  return laws;
}

// Enforce stricter rules for GDPR subjects
function requiresDoubleOptIn(individual: Individual, purpose: string): boolean {
  const laws = getApplicablePrivacyLaws(individual);
  return laws.includes("GDPR") && purpose === "Marketing";
}
```

---

## Identity Resolution & Unification

### The Identity Graph

```
Party: pty_abc (Jane Doe)
   PartyIdentification: Salesforce Contact ID = "003..."
   PartyIdentification: Marketing Cloud Subscriber Key = "jane@example.com"
   PartyIdentification: Website Cookie ID = "abc123xyz"
   PartyIdentification: Loyalty Program Number = "LOYAL-54321"
   ContactPointEmail: jane@example.com
   ContactPointEmail: jane.doe@work.com
   ContactPointPhone: +1-555-1234
   ContactPointAddress: 123 Main St, Big City, CA

Unified Profile:
- All activities across systems linked to one Party
- Cross-device tracking via Cookie ID + Email
- Multi-channel attribution (email open ’ web visit ’ purchase)
```

### Identity Resolution Rules

**1. Exact ID Match (Deterministic)**:
```typescript
// Use PartyIdentification for cross-system matching
async function resolveByIdentification(
  idType: string,
  idNumber: string
): Promise<Party | null> {
  const identification = await db.query(`
    SELECT party_id FROM party_identifications
    WHERE party_identification_type = $1 AND identification_number = $2
  `, [idType, idNumber]);

  return identification ? await getParty(identification.party_id) : null;
}
```

**2. Email Match (High Confidence)**:
```typescript
async function resolveByEmail(email: string): Promise<Party | null> {
  const normalized = normalizeEmail(email);
  const contactPoint = await db.query(`
    SELECT party_id FROM contact_point_emails
    WHERE email_address = $1 AND is_verified = true
  `, [normalized.address]);

  return contactPoint ? await getParty(contactPoint.party_id) : null;
}
```

**3. Phone Match (Medium Confidence)**:
```typescript
async function resolveByPhone(phone: string): Promise<Party | null> {
  const normalized = normalizePhone(phone);
  const contactPoint = await db.query(`
    SELECT party_id FROM contact_point_phones
    WHERE formatted_e164_phone_number = $1 AND is_verified = true
  `, [normalized.e164]);

  return contactPoint ? await getParty(contactPoint.party_id) : null;
}
```

**4. Heuristic Match (Low Confidence, requires review)**:
```typescript
async function findDuplicateCandidates(party: Party): Promise<Party[]> {
  const individual = await getIndividual(party.id);
  const emails = await getContactPointEmails(party.id);

  // Fuzzy match on name + email domain
  const candidates = await db.query(`
    SELECT DISTINCT p.id FROM parties p
    JOIN individuals i ON i.party_id = p.id
    JOIN contact_point_emails cpe ON cpe.party_id = p.id
    WHERE p.id != $1
    AND (
      similarity(i.person_name, $2) > 0.8
      OR cpe.email_domain IN ($3)
    )
  `, [party.id, individual.person_name, emails.map(e => e.email_domain)]);

  return candidates;
}
```

### Merge Strategy

```typescript
async function mergeParties(winningPartyId: string, losingPartyId: string) {
  // 1. Move all Contact Points to winner
  await db.update("contact_point_emails", { party_id: losingPartyId }, { party_id: winningPartyId });
  await db.update("contact_point_phones", { party_id: losingPartyId }, { party_id: winningPartyId });
  await db.update("contact_point_addresses", { party_id: losingPartyId }, { party_id: winningPartyId });

  // 2. Move all Identifications
  await db.update("party_identifications", { party_id: losingPartyId }, { party_id: winningPartyId });

  // 3. Move all Consents
  await db.update("contact_point_consents", { party_id: losingPartyId }, { party_id: winningPartyId });

  // 4. Move all Activities/Orders/etc.
  await db.update("activities", { party_id: losingPartyId }, { party_id: winningPartyId });
  await db.update("orders", { party_id: losingPartyId }, { party_id: winningPartyId });

  // 5. Merge Individual data (keep most complete)
  const winningIndividual = await getIndividual(winningPartyId);
  const losingIndividual = await getIndividual(losingPartyId);
  const mergedIndividual = mergeIndividualData(winningIndividual, losingIndividual);
  await updateIndividual(winningPartyId, mergedIndividual);

  // 6. Delete losing Party
  await deleteIndividual(losingPartyId);
  await deleteParty(losingPartyId);

  // 7. Audit log
  await createMergeLog({
    winning_party_id: winningPartyId,
    losing_party_id: losingPartyId,
    merged_at: new Date().toISOString()
  });
}
```

---

## Questions for You

I've designed this around your stated goals (email marketing, consent tracking, Marketing Cloud inspiration), but I need your input on:

### 1. **Current State & Scope**

- **How many people are in your database right now?** (order of magnitude: hundreds? thousands? millions?)
- **Are you actively sending marketing emails today?** If so, with what tool? (Mailchimp? SendGrid? HubSpot?)
- **Do you have existing consent records?** (opt-in dates, sources, etc.) or are you starting fresh?
- **Are these B2C individuals, B2B contacts, or both?**

### 2. **Geographic & Regulatory Context**

- **Where are your contacts located?** (US only? EU? Global?)
- **Which privacy laws apply to you?** (GDPR? CCPA? Both? Neither?)
- **Do you need double opt-in for email?** (GDPR requires it for marketing; US CAN-SPAM doesn't)
- **Do you have a Data Protection Officer or legal team to consult?**

### 3. **Use Case Priorities**

Rank these from 1 (most critical) to 7 (nice to have):
- [ ] **Email marketing campaigns** (newsletters, promotions)
- [ ] **Transactional emails** (order confirmations, receipts)
- [ ] **SMS marketing**
- [ ] **Preference center** (self-service consent management)
- [ ] **Direct mail** (physical postcards/catalogs)
- [ ] **Multi-channel campaigns** (email + SMS + ads)
- [ ] **Identity resolution** (dedupe, cross-system unification)

### 4. **Technical Integration**

- **What email provider do you want to use?** (SendGrid? Mailgun? AWS SES? Postmark? Mailchimp?)
- **Do you need webhook support for bounces/opens/clicks?**
- **Will you build your own email templates or use a template builder?**
- **Do you need A/B testing for subject lines?**
- **Do you need landing page tracking? (form submissions, web events)**

### 5. **Preference Center Requirements**

- **Should preferences be public (anyone with link) or authenticated (login required)?**
- **Do users need to manage preferences for multiple brands/business units?**
- **Do you want frequency controls?** ("Daily digest" vs "Real-time" vs "Weekly summary")
- **Do you need industry-specific purposes?** (e.g., for healthcare: "Appointment Reminders", "Lab Results", "Marketing")

### 6. **Data Model Extensions**

Should we also model:
- [ ] **Households** (family relationships, shared addresses)
- [ ] **Organizations** (B2B accounts with multiple contacts)
- [ ] **Surveys & Feedback** (track consent for research communications)
- [ ] **Events & Webinars** (event registration, attendance tracking)
- [ ] **Loyalty Programs** (points, tiers, rewards)
- [ ] **Purchase History** (orders, products, RFM segmentation)

### 7. **Migration Path**

- **Do you have existing Contact records to migrate?**
- **If yes, how will you handle consent backfill?** (assume opt-in? require re-opt-in? mark as "NotCaptured"?)
- **Should existing Contacts automatically get a Party + Individual?** (one-to-one mapping initially)
- **Do you need to preserve historical activities/orders linked to old Contacts?**

### 8. **Team & Timeline**

- **Who will manage consent & campaigns?** (marketing team? sales ops? yourself?)
- **Do you need a UI for campaign creation or is API enough?**
- **What's your target launch date?** (MVP in weeks? months? no rush?)
- **Will you be the solo developer or do you have a team?**

---

## Implementation Roadmap

Based on the vision above, here's a phased approach to building Party-centric FS-CRM:

### Phase 0: Foundation (Weeks 1-2)  Prerequisites

**Goal**: Set up Party architecture without breaking existing system

- [ ] Add new entity types to FS-CRM:
  - `Party`, `Individual`, `Organization`, `Household`
  - `PartyIdentification`
  - `ContactPointEmail`, `ContactPointPhone`, `ContactPointAddress`
  - `ContactPointConsent`
  - `DataUsePurpose` (lookup table)
  - `DataUseLegalBasis` (lookup table)

- [ ] Create JSON Schemas for all new entities
- [ ] Add to `KIND_DIR` mapping and `idFor()` function
- [ ] Create database tables with foreign keys
- [ ] Write migration script to backfill existing Contacts ’ Party + Individual
- [ ] Add CLI commands: `fscrm new party`, `fscrm new individual`, etc.

**Deliverables**:
- All 9 new entity types operational in FS-CRM
- Existing Contacts linked to new Party records (via `party_id` field on Contact)
- No breaking changes to existing flows

### Phase 1: Contact Point Architecture (Weeks 3-4)  Channel Separation

**Goal**: Extract emails/phones from Contacts into Contact Points

- [ ] Migration script:
  - For each Contact: create ContactPointEmail from `email` field
  - For each Contact: create ContactPointPhone from `phone` field
  - For each Contact: create ContactPointAddress from mailing address fields
  - Set `is_primary = true` and `is_verified = false` (require verification later)

- [ ] Update Contact schema to link to Contact Points (optional: deprecate `email`/`phone` fields)
- [ ] Email normalization & validation logic
- [ ] Phone normalization (E.164 via `libphonenumber-js`)
- [ ] Address validation integration (SmartyStreets API or Google Maps Geocoding)

**Deliverables**:
- All existing emails/phones moved to Contact Points
- Dedupe logic runs on normalization (merge identical emails)
- Contacts now reference Contact Points instead of storing emails directly

### Phase 2: Consent Management (Weeks 5-6)  Compliance Foundation

**Goal**: Capture & track consent for all communications

- [ ] Seed `DataUsePurpose` table:
  - "Marketing Emails", "Promotional SMS", "Product Newsletters", "Transactional Emails", "Service Alerts", "Surveys"
- [ ] Seed `DataUseLegalBasis` table:
  - "Consent", "Contract", "Legitimate Interest", "Legal Obligation", "Vital Interest"
- [ ] Create ContactPointConsent for all existing Contact Points:
  - Default: `consent_status = "NotCaptured"` (requires explicit opt-in)
  - Or: `consent_status = "OptIn"` with `consent_captured_source = "Backfilled"` (assume existing contacts opted in)
- [ ] Build consent decision engine: `canSend(partyId, contactPointId, purpose)`
- [ ] Add consent checks to any existing email sending logic

**Deliverables**:
- Consent records for all Contact Points
- No marketing email can be sent without explicit consent
- Audit trail for all consent changes

### Phase 3: Preference Center (Weeks 7-8)  Self-Service UI

**Goal**: Let users manage their own consent & communication preferences

- [ ] Build preference center frontend:
  - React app (or static HTML + vanilla JS)
  - Secure token-based access (`/preferences?token=...`)
  - Show all Contact Points for Party
  - Toggle consent per purpose
  - "Unsubscribe from all marketing" button
  - "Download my data" button (GDPR Article 20)
  - "Delete my account" button (GDPR Article 17)

- [ ] Build preference center API:
  - `GET /api/preferences?token=...` (fetch current state)
  - `POST /api/preferences/consent` (update consent)
  - `POST /api/preferences/unsubscribe-all`
  - `POST /api/preferences/export-data`
  - `POST /api/preferences/delete-account`

- [ ] Add preference center link to every email footer
- [ ] Add unsubscribe link to every marketing email
- [ ] Send confirmation email when preferences change

**Deliverables**:
- Public preference center URL
- Users can opt in/out of specific communication types
- GDPR/CCPA compliance for data rights (export, delete)

### Phase 4: Email Marketing Engine (Weeks 9-11)  Campaigns & Sending

**Goal**: Send compliant email campaigns with tracking

- [ ] Build Campaign entity & API:
  - Create campaigns with audience, content, schedule
  - Support dynamic segments (SQL queries)
  - Apply suppression lists
  - Filter by consent before sending

- [ ] Integrate email provider (SendGrid, Mailgun, AWS SES):
  - Send individual emails via API
  - Track message IDs for bounce/open/click correlation
  - Webhooks for delivery events

- [ ] Build email template engine:
  - Handlebars templates with Party/Individual personalization
  - Include preference center & unsubscribe links in every email
  - Plain text + HTML versions

- [ ] Build campaign dashboard:
  - Campaign list (draft, scheduled, sent)
  - Audience size preview
  - Send stats (sent, delivered, opened, clicked, bounced)

- [ ] Bounce handling:
  - Webhook listener for bounce events
  - Update ContactPointEmail with bounce info
  - Auto-suppress after 3 hard bounces

**Deliverables**:
- End-to-end email campaign flow
- Real-time tracking of sends/opens/clicks
- Automatic bounce suppression

### Phase 5: Advanced Features (Weeks 12-14)  Optimization & Scale

**Goal**: Add features for mature email marketing

- [ ] Communication limits:
  - Frequency caps (max 2 emails per day, 5 per week)
  - Exclude transactional emails from limits
  - UI for setting per-Party limits

- [ ] Suppression lists:
  - Named lists (Bounced, Opted Out, VIP, etc.)
  - Manual addition/removal
  - Auto-populate from bounces/opt-outs

- [ ] A/B testing:
  - Split audience into variants
  - Test subject lines, from names, content
  - Declare winner based on open rate or click rate

- [ ] Email verification (double opt-in):
  - Send confirmation email on new opt-in
  - Set consent to "Pending" until link clicked
  - Update consent to "OptIn" with `double_opt_in_date_time`

- [ ] Consent expiration:
  - Cron job to check for consent older than 24 months
  - Send re-opt-in email
  - Auto-expire to "OptOut" if no response

- [ ] Identity resolution:
  - Dedupe Contact Points by normalized email/phone
  - Merge Parties when duplicate detected
  - Link external IDs via PartyIdentification

**Deliverables**:
- Production-ready email marketing system
- GDPR/CCPA compliant with audit trails
- Scalable to millions of contacts

### Phase 6: Expansion (Future)  Multi-Channel & Analytics

**Goal**: Go beyond email to full-spectrum communication

- [ ] SMS marketing:
  - ContactPointPhone consent for SMS
  - Twilio/Plivo integration
  - Shortcode management

- [ ] Push notifications:
  - ContactPointApp for mobile push tokens
  - FCM/APNS integration
  - In-app messaging

- [ ] Direct mail:
  - ContactPointAddress for postal campaigns
  - Lob.com integration for print/mail

- [ ] Social ads:
  - ContactPointSocial for targeting
  - Facebook/LinkedIn custom audiences

- [ ] Journey Builder:
  - Multi-step automation (welcome series, abandoned cart, re-engagement)
  - Trigger-based flows (purchase ’ thank you email ’ review request)
  - Wait steps, branching logic, A/B splits

- [ ] Advanced analytics:
  - Attribution modeling (first touch, last touch, multi-touch)
  - Cohort analysis (retention, LTV)
  - Predictive modeling (churn risk, propensity to purchase)

---

## Success Metrics

How will we know the Party-centric architecture is working?

### Consent & Compliance Metrics

- **Opt-in rate**: % of Contact Points with `consent_status = "OptIn"`
- **Double opt-in conversion**: % of pending consents that convert to opt-in
- **Opt-out rate**: % of sends that result in opt-out
- **Preference center usage**: # of self-service consent updates per month
- **Data export requests**: # of GDPR Article 20 requests handled
- **Right to be forgotten requests**: # of GDPR Article 17 requests handled
- **Consent audit trail completeness**: 100% of consent changes logged with timestamp/source

### Email Marketing Metrics

- **Deliverability rate**: (Sent - Bounced) / Sent (target: >98%)
- **Open rate**: Opens / Delivered (industry avg: 15-25%)
- **Click rate**: Clicks / Delivered (industry avg: 2-5%)
- **Click-to-open rate**: Clicks / Opens (measures content relevance)
- **Unsubscribe rate**: Opt-outs / Delivered (target: <0.5%)
- **Bounce rate**: Bounces / Sent (target: <2%)
- **Spam complaint rate**: Complaints / Delivered (target: <0.1%)

### Identity Resolution Metrics

- **Duplicate Party rate**: % of Parties with potential duplicate (target: <5%)
- **Contact Point coverage**: Avg # of Contact Points per Party (target: 2-3 emails, 1-2 phones)
- **Verification rate**: % of Contact Points with `is_verified = true` (target: >80%)
- **Cross-system ID linkage**: % of Parties with 2+ PartyIdentifications (target: >50% for mature system)

### Data Quality Metrics

- **Email validity**: % of emails passing syntax validation (target: 100%)
- **Phone validity**: % of phones in valid E.164 format (target: 100%)
- **Address completeness**: % of addresses with all required fields (target: >90%)
- **Primary Contact Point coverage**: % of Parties with at least one primary email/phone (target: 100%)

---

## Technical Architecture

### Database Schema (SQLite)

```sql
-- Party & Identity
CREATE TABLE parties (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'Party',
  party_type TEXT NOT NULL CHECK(party_type IN ('Individual', 'Organization', 'Household', 'Uncategorized')),
  global_party_id TEXT,
  primary_account_id TEXT,
  no_merge_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (primary_account_id) REFERENCES accounts(id)
);

CREATE TABLE individuals (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'Individual',
  party_id TEXT NOT NULL,
  person_name TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  birth_date TEXT,
  gender TEXT,
  has_opted_out_processing INTEGER DEFAULT 0,
  has_opted_out_profiling INTEGER DEFAULT 0,
  has_opted_out_tracking INTEGER DEFAULT 0,
  should_forget INTEGER DEFAULT 0,
  do_not_market_from_update_date TEXT,
  residence_country TEXT,
  primary_household_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

CREATE TABLE party_identifications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'PartyIdentification',
  party_id TEXT NOT NULL,
  identification_number TEXT NOT NULL,
  party_identification_type TEXT NOT NULL,
  identification_name TEXT,
  issued_date TEXT,
  expiry_date TEXT,
  is_verified INTEGER DEFAULT 0,
  is_primary INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE,
  UNIQUE(party_id, party_identification_type, identification_number)
);

-- Contact Points
CREATE TABLE contact_point_emails (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'ContactPointEmail',
  party_id TEXT NOT NULL,
  email_address TEXT NOT NULL UNIQUE,
  email_domain TEXT NOT NULL,
  email_mailbox TEXT NOT NULL,
  is_primary INTEGER DEFAULT 0,
  is_verified INTEGER DEFAULT 0,
  verified_date TEXT,
  bounce_type TEXT,
  bounced_date TEXT,
  bounce_reason TEXT,
  bounce_count INTEGER DEFAULT 0,
  last_opened_date TEXT,
  last_clicked_date TEXT,
  open_count INTEGER DEFAULT 0,
  click_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

CREATE TABLE contact_point_phones (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'ContactPointPhone',
  party_id TEXT NOT NULL,
  telephone_number TEXT NOT NULL,
  formatted_e164_phone_number TEXT NOT NULL UNIQUE,
  formatted_national_phone_number TEXT,
  phone_country_code TEXT,
  area_code TEXT,
  extension_number TEXT,
  primary_phone_type TEXT NOT NULL,
  is_primary INTEGER DEFAULT 0,
  is_sms_capable INTEGER DEFAULT 0,
  is_verified INTEGER DEFAULT 0,
  verified_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

CREATE TABLE contact_point_addresses (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'ContactPointAddress',
  party_id TEXT NOT NULL,
  address_line_1 TEXT,
  address_line_2 TEXT,
  city_name TEXT,
  state_province_name TEXT,
  postal_code_text TEXT,
  country_name TEXT,
  geo_latitude REAL,
  geo_longitude REAL,
  is_primary INTEGER DEFAULT 0,
  is_used_for_billing INTEGER DEFAULT 0,
  is_used_for_shipping INTEGER DEFAULT 0,
  is_verified INTEGER DEFAULT 0,
  verified_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

-- Consent Management
CREATE TABLE data_use_purposes (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'DataUsePurpose',
  name TEXT NOT NULL UNIQUE,
  canonical_name TEXT NOT NULL,
  description TEXT,
  legal_basis_default TEXT NOT NULL,
  requires_double_opt_in INTEGER DEFAULT 0,
  consent_expiry_months INTEGER,
  is_active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE contact_point_consents (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'ContactPointConsent',
  party_id TEXT NOT NULL,
  contact_point_id TEXT NOT NULL,
  contact_point_type TEXT NOT NULL,
  data_use_purpose_id TEXT NOT NULL,
  data_use_purpose TEXT NOT NULL,
  consent_status TEXT NOT NULL CHECK(consent_status IN ('OptIn', 'OptOut', 'Pending', 'NotCaptured')),
  legal_basis TEXT NOT NULL,
  consent_captured_source TEXT NOT NULL,
  consent_captured_date_time TEXT NOT NULL,
  double_opt_in_date_time TEXT,
  opt_out_date_time TEXT,
  effective_from_date TEXT NOT NULL,
  effective_to_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE,
  FOREIGN KEY (data_use_purpose_id) REFERENCES data_use_purposes(id),
  UNIQUE(contact_point_id, data_use_purpose_id)
);

CREATE TABLE consent_audit_logs (
  id TEXT PRIMARY KEY,
  consent_id TEXT NOT NULL,
  party_id TEXT NOT NULL,
  contact_point_id TEXT NOT NULL,
  action TEXT NOT NULL,
  old_consent_status TEXT,
  new_consent_status TEXT,
  changed_by_party_id TEXT,
  changed_by_user_id TEXT,
  change_source TEXT NOT NULL,
  changed_at TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (consent_id) REFERENCES contact_point_consents(id)
);

-- Indexes
CREATE INDEX idx_individuals_party_id ON individuals(party_id);
CREATE INDEX idx_party_identifications_party_id ON party_identifications(party_id);
CREATE INDEX idx_party_identifications_type_number ON party_identifications(party_identification_type, identification_number);
CREATE INDEX idx_contact_point_emails_party_id ON contact_point_emails(party_id);
CREATE INDEX idx_contact_point_emails_email ON contact_point_emails(email_address);
CREATE INDEX idx_contact_point_phones_party_id ON contact_point_phones(party_id);
CREATE INDEX idx_contact_point_phones_e164 ON contact_point_phones(formatted_e164_phone_number);
CREATE INDEX idx_contact_point_addresses_party_id ON contact_point_addresses(party_id);
CREATE INDEX idx_contact_point_consents_party_id ON contact_point_consents(party_id);
CREATE INDEX idx_contact_point_consents_contact_point_id ON contact_point_consents(contact_point_id);
CREATE INDEX idx_contact_point_consents_purpose ON contact_point_consents(data_use_purpose_id);
CREATE INDEX idx_consent_audit_logs_consent_id ON consent_audit_logs(consent_id);
```

### Event Types

New event types for event log:

```typescript
// Party events
{ event_type: "party.created", party_id, party_type, ... }
{ event_type: "party.updated", party_id, ... }
{ event_type: "party.deleted", party_id }
{ event_type: "party.merged", winning_party_id, losing_party_id }

// Individual events
{ event_type: "individual.created", individual_id, party_id, ... }
{ event_type: "individual.updated", individual_id, ... }
{ event_type: "individual.forgotten", individual_id, party_id }

// Contact Point events
{ event_type: "contact_point.email.created", contact_point_id, party_id, email_address, ... }
{ event_type: "contact_point.email.verified", contact_point_id, verified_date }
{ event_type: "contact_point.email.bounced", contact_point_id, bounce_type, bounce_reason }
{ event_type: "contact_point.phone.created", contact_point_id, party_id, ... }

// Consent events
{ event_type: "consent.captured", consent_id, party_id, contact_point_id, purpose, status, source, ... }
{ event_type: "consent.updated", consent_id, old_status, new_status, change_source, ... }
{ event_type: "consent.opted_in", consent_id, ... }
{ event_type: "consent.opted_out", consent_id, ... }

// Campaign events
{ event_type: "campaign.created", campaign_id, name, ... }
{ event_type: "campaign.sent", campaign_id, sent_count, ... }
{ event_type: "email.sent", send_id, campaign_id, party_id, contact_point_id, ... }
{ event_type: "email.delivered", send_id, delivered_at, ... }
{ event_type: "email.opened", send_id, opened_at, ... }
{ event_type: "email.clicked", send_id, clicked_at, link_url, ... }
{ event_type: "email.bounced", send_id, bounce_type, bounce_reason, ... }
```

### API Endpoints

```typescript
// Party & Identity
POST   /api/parties                    // Create Party
GET    /api/parties/:id                // Get Party details
PATCH  /api/parties/:id                // Update Party
DELETE /api/parties/:id                // Delete Party
POST   /api/parties/:id/merge          // Merge two Parties
GET    /api/parties/:id/individuals    // Get Individual for Party
GET    /api/parties/:id/contact-points // Get all Contact Points for Party
GET    /api/parties/:id/consents       // Get all Consents for Party

// Contact Points
POST   /api/contact-points/emails      // Create email Contact Point
GET    /api/contact-points/emails/:id  // Get email details
PATCH  /api/contact-points/emails/:id  // Update email (e.g., mark bounced)
DELETE /api/contact-points/emails/:id  // Delete email
POST   /api/contact-points/emails/:id/verify // Send verification email

POST   /api/contact-points/phones      // Create phone Contact Point
GET    /api/contact-points/phones/:id
PATCH  /api/contact-points/phones/:id

POST   /api/contact-points/addresses   // Create address Contact Point
GET    /api/contact-points/addresses/:id
PATCH  /api/contact-points/addresses/:id

// Consent
GET    /api/data-use-purposes          // List all purposes (Marketing, Transactional, etc.)
POST   /api/consents                   // Create consent record
GET    /api/consents/:id               // Get consent details
PATCH  /api/consents/:id               // Update consent status
GET    /api/consents/audit/:id         // Get audit trail for consent
POST   /api/consents/check             // Check if can send (consent decision engine)

// Preference Center
GET    /api/preferences?token=...      // Get preference center data for Party
POST   /api/preferences/consent        // Update single consent
POST   /api/preferences/unsubscribe-all // Opt out of all marketing
POST   /api/preferences/export-data    // Request data export (GDPR Article 20)
POST   /api/preferences/delete-account // Request account deletion (GDPR Article 17)

// Campaigns
POST   /api/campaigns                  // Create campaign
GET    /api/campaigns                  // List campaigns
GET    /api/campaigns/:id              // Get campaign details
PATCH  /api/campaigns/:id              // Update campaign
POST   /api/campaigns/:id/send         // Send campaign (queue sends)
GET    /api/campaigns/:id/stats        // Get campaign stats (sent, opened, clicked)
GET    /api/campaigns/:id/sends        // List individual sends

// Webhooks (from email provider)
POST   /api/webhooks/email-events      // Handle bounce/open/click events
POST   /api/webhooks/sendgrid          // SendGrid-specific webhook
POST   /api/webhooks/mailgun           // Mailgun-specific webhook
```

---

## Appendices

### A. Glossary

- **Party**: Universal identity concept for a person or organization, separate from how you interact with them (Account) or communicate with them (Contact Point).
- **Individual**: A person (subtype of Party) with demographic attributes.
- **Organization**: A company (subtype of Party) with business attributes.
- **Household**: A group of Individuals sharing an address or finances.
- **Contact Point**: A channel-specific communication endpoint (email, phone, address, social, app).
- **Contact Point Consent**: Permission to communicate via a specific Contact Point for a specific purpose.
- **Data Use Purpose**: The reason for communication (e.g., "Marketing", "Transactional", "Service").
- **Legal Basis**: GDPR Article 6 justification for processing (Consent, Contract, Legitimate Interest, etc.).
- **Preference Center**: Self-service portal for managing communication preferences.
- **Double Opt-In**: Email verification process where user clicks link to confirm subscription.
- **Suppression List**: List of Contact Points excluded from campaigns (bounces, opt-outs, manual exclusions).
- **Identity Resolution**: Process of linking multiple identifiers (email, phone, Cookie ID) to one Party.
- **Right to Be Forgotten**: GDPR Article 17 right to request deletion of personal data.
- **Right to Data Portability**: GDPR Article 20 right to export personal data in machine-readable format.

### B. Salesforce Marketing Cloud Mapping

| Marketing Cloud Concept | FS-CRM Equivalent | Notes |
|--------------------------|-------------------|-------|
| Subscriber | Party + Individual + ContactPointEmail | Subscriber = email address + person attributes |
| Subscriber Key | PartyIdentification (type: "Subscriber Key") | Unique ID for subscriber across MC |
| Contact | Party (with link to Account) | MC Contact = CRM Contact + Subscriber merged |
| Contact Key | PartyIdentification (type: "Contact Key") | Unique ID for contact across MC + CRM |
| All Subscribers | contact_point_emails table | Master list of all email addresses |
| Data Extension | SQLite table or dynamic segment | Filtered view of Parties/Contact Points |
| Contact Builder | Party + ContactPoint architecture | Unified profile across channels |
| Contact Point Consent (DMO) | ContactPointConsent table | Exact match |
| Data Use Purpose (DMO) | DataUsePurpose table | Exact match |
| Email Studio | Campaign + CampaignSend | Email sending engine |
| Journey Builder | (Future: Journey entity) | Multi-step automation |
| MobileConnect | ContactPointPhone (SMS) | SMS campaigns |
| MobilePush | ContactPointApp | Mobile push notifications |
| Preference Center | Preference Center UI + API | Self-service consent management |

### C. CIM Entity Mapping

See `docs/RESEARCH-canonical-data-model.md` and `docs/RESEARCH-party-model.md` for full details.

| CIM Entity | FS-CRM Entity | Mapped Fields |
|------------|---------------|---------------|
| Party | Party | id, party_type, global_party_id, primary_account_id |
| Individual | Individual | person_name, first_name, last_name, birth_date, gender, has_opted_out_*, should_forget, etc. |
| Organization | Organization | business_name, legal_name, tax_id, duns_number, annual_revenue |
| Household | Household | household_name, primary_address_id |
| PartyIdentification | PartyIdentification | identification_number, party_identification_type, issued_date, expiry_date |
| ContactPointEmail | ContactPointEmail | email_address, email_domain, is_verified, bounced_date, bounce_reason |
| ContactPointPhone | ContactPointPhone | formatted_e164_phone_number, is_sms_capable, primary_phone_type |
| ContactPointAddress | ContactPointAddress | address_line_1, city_name, postal_code_text, country_name, geo_latitude, geo_longitude |
| ContactPointConsent | ContactPointConsent | consent_status, data_use_purpose, legal_basis, consent_captured_date_time |
| DataUsePurpose | DataUsePurpose | name, canonical_name, legal_basis_default, requires_double_opt_in |

### D. GDPR Article 6 Legal Bases

| Legal Basis | Description | Example Use Case | Requires Opt-In? |
|-------------|-------------|------------------|------------------|
| **Consent** | Individual explicitly agrees | Marketing emails, newsletters |  Yes (must be freely given, specific, informed) |
| **Contract** | Processing necessary for contract | Order confirmations, shipping updates | L No (implied by purchase) |
| **Legal Obligation** | Required by law | Tax records, anti-fraud checks | L No |
| **Vital Interest** | Necessary to save life | Medical emergency notifications | L No |
| **Public Task** | Government/public authority function | Public health alerts | L No |
| **Legitimate Interest** | Reasonable business purpose | Product updates to existing customers | L No, but must allow opt-out |

**Key Takeaway**: Marketing Cloud uses **Consent** for most marketing, **Contract** for transactional emails, and **Legitimate Interest** for product updates to existing customers (with opt-out).

### E. Sample Data Use Purposes

```json
[
  {
    "name": "Marketing Emails - Promotions",
    "canonical_name": "Marketing",
    "description": "Sales, discounts, limited-time offers",
    "legal_basis_default": "Consent",
    "requires_double_opt_in": true,
    "consent_expiry_months": 24
  },
  {
    "name": "Marketing Emails - Newsletters",
    "canonical_name": "Marketing",
    "description": "Weekly/monthly content newsletters",
    "legal_basis_default": "Legitimate Interest",
    "requires_double_opt_in": false,
    "consent_expiry_months": null
  },
  {
    "name": "Promotional SMS",
    "canonical_name": "Marketing",
    "description": "Text message promotions",
    "legal_basis_default": "Consent",
    "requires_double_opt_in": true,
    "consent_expiry_months": 12
  },
  {
    "name": "Transactional Emails - Order Confirmations",
    "canonical_name": "Transactional",
    "description": "Order receipts, shipping confirmations",
    "legal_basis_default": "Contract",
    "requires_double_opt_in": false,
    "consent_expiry_months": null
  },
  {
    "name": "Service Alerts - Account Notifications",
    "canonical_name": "Service",
    "description": "Password resets, security alerts, account changes",
    "legal_basis_default": "Contract",
    "requires_double_opt_in": false,
    "consent_expiry_months": null
  },
  {
    "name": "Surveys & Feedback",
    "canonical_name": "Research",
    "description": "Post-purchase surveys, NPS, feedback requests",
    "legal_basis_default": "Legitimate Interest",
    "requires_double_opt_in": false,
    "consent_expiry_months": 6
  }
]
```

### F. Recommended Email Providers

| Provider | Best For | Pricing | Webhooks | Notes |
|----------|----------|---------|----------|-------|
| **SendGrid** | High volume, transactional + marketing | Free tier: 100/day; $20/mo for 40K |  Yes | Twilio-owned; excellent deliverability |
| **Mailgun** | Developers, transactional focus | $35/mo for 50K |  Yes | Simple API; good for FS-CRM integration |
| **AWS SES** | Cost-sensitive, high scale | $0.10 per 1,000 emails |  Yes (SNS) | Requires AWS account; cheapest at scale |
| **Postmark** | Transactional only, premium deliverability | $15/mo for 10K |  Yes | Best for order confirmations, receipts |
| **Mailchimp** | SMBs, built-in campaign UI | Free tier: 500 contacts |   Limited | Not ideal for event-sourced architecture |
| **Brevo (Sendinblue)** | All-in-one, SMS + email | Free tier: 300/day |  Yes | Good for multi-channel |

**Recommendation for FS-CRM**: Start with **SendGrid** (generous free tier, great docs, webhook support) or **Mailgun** (simpler API, developer-friendly).

### G. Further Reading

- [Salesforce Marketing Cloud Consent Management](https://help.salesforce.com/s/articleView?id=sf.consent_management_marketing.htm)
- [Data Cloud Party DMO Documentation](https://help.salesforce.com/s/articleView?id=sf.c360_a_party_dmo.htm)
- [GDPR Compliance for Marketers](https://gdpr.eu/what-is-gdpr/)
- [CAN-SPAM Act Requirements (US)](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business)
- [CCPA Consumer Rights (California)](https://oag.ca.gov/privacy/ccpa)
- [Email Deliverability Best Practices](https://sendgrid.com/blog/email-deliverability-guide/)
- [E.164 Phone Number Format](https://en.wikipedia.org/wiki/E.164)

---

## Closing Thoughts

This vision document lays out a **Marketing Cloud-inspired, consent-first, Party-centric CRM** that treats identity, contact channels, and consent as first-class entities. By separating **WHO** (Party/Individual) from **HOW** (ContactPoint) and **WHAT PERMISSION** (ContactPointConsent), FS-CRM will be architected for compliant, scalable, multi-channel marketing from day one.

The key decisions ahead are:
1. **Scope**: Email only, or multi-channel from the start?
2. **Compliance**: GDPR, CCPA, both, or US-only (CAN-SPAM)?
3. **UI vs API**: Build campaign builder UI, or API-first for programmatic sending?
4. **Timeline**: MVP in 6 weeks, or full-featured in 3-6 months?

**Please answer the questions in "Questions for You" above** so we can finalize the implementation plan and start building! =€
