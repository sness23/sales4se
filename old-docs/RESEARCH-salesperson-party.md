# Research: Salespeople as Parties in CRM Systems

**Date:** 2025-10-30
**Question:** How do you model salespeople in Salesforce? Should they be Parties in our system?

## Overview

Modeling salespeople (sales reps, account executives, SDRs, etc.) in a CRM system involves representing them as entities that can:
- Own accounts and opportunities
- Track sales activities
- Measure performance and quotas
- Be assigned leads and territories
- Have relationships with customers

## Salesforce Approach

### Users vs. Contacts

In Salesforce, salespeople are typically modeled as **Users**, not Contacts or Accounts:

**User Object:**
- Built-in object for anyone with login access
- Has profile (permissions) and role (hierarchy)
- Can own records (Accounts, Opportunities, Cases, etc.)
- Part of security model (sharing rules, OWD, etc.)
- Has manager/reportsto relationship for hierarchy
- Tracked in activity history
- Subject to license types (Sales Cloud, Service Cloud, etc.)

**Why not Contacts?**
- Contacts are for people *outside* your organization
- Contacts don't have login credentials
- Contacts can't own records in the standard data model
- Contacts don't participate in workflows/approvals as actors

**Why not Accounts?**
- Accounts are for companies/organizations
- "Person Accounts" exist but are for B2C customers, not employees

### Salesforce User Fields

```
User {
  Id
  Name
  Email
  Username
  Profile (permissions)
  Role (hierarchy)
  Manager (lookup to User)
  IsActive
  Title
  Department
  Phone
  MobilePhone
  Address
  EmployeeNumber
  CompanyName (always your org)

  // Custom fields often added:
  Quota
  Territory
  CommissionRate
  StartDate
  Team
}
```

### Ownership Model

In Salesforce:
- Every Account has `OwnerId` (lookup to User)
- Every Opportunity has `OwnerId` (lookup to User)
- Every Lead has `OwnerId` (lookup to User)
- Every Case has `OwnerId` (lookup to User)

The `OwnerId` field links records to the responsible salesperson/user.

## Salesforce Data Cloud (formerly Customer 360)

**Data Cloud/Customer 360** is Salesforce's CDP (Customer Data Platform) that unifies data across systems.

### How Data Cloud Models People

In Data Cloud, there's a concept of **Unified Profiles** (formerly "Customer 360"):

1. **Individual Profile** - A person (customer, lead, contact, user merged)
2. **Party Profile** - A more flexible entity that can represent:
   - Individuals (people)
   - Organizations (companies)
   - Households
   - **Employees** (yes, this is where salespeople would go!)

**Party Model in Data Cloud:**
```
Party {
  PartyId (unified identifier)
  PartyType (Individual | Organization | Household)
  Name
  RelatedIdentities[] (all source IDs: Salesforce User, Contact, etc.)
  Attributes (merged from all sources)
  Relationships[] (to other Parties)
}
```

### Data Cloud & Employees

Data Cloud **does** support modeling employees as Parties:

**Employee as Party:**
- PartyType: Individual
- Role: Employee
- Organization: Your company (another Party)
- Can have relationships to:
  - Customers (sold to)
  - Accounts (owns/manages)
  - Opportunities (owns/working on)
  - Team members (reports to, works with)

**Example:**
```json
{
  "PartyId": "party_emp_001",
  "PartyType": "Individual",
  "Role": "Employee",
  "Attributes": {
    "Name": "Alice Johnson",
    "Email": "alice@doi.bio",
    "Title": "Senior Account Executive",
    "Department": "Sales",
    "Territory": "West Coast Biotech",
    "Quota": 500000,
    "Manager": "party_emp_002"
  },
  "SourceIdentities": [
    {
      "Source": "Salesforce",
      "Type": "User",
      "Id": "005..."
    },
    {
      "Source": "LinkedIn",
      "Type": "Profile",
      "Id": "alice-johnson-123"
    }
  ],
  "Relationships": [
    {
      "RelationType": "Manages",
      "TargetParty": "party_acc_123",
      "TargetPartyType": "Organization"
    },
    {
      "RelationType": "ReportsTo",
      "TargetParty": "party_emp_002",
      "TargetPartyType": "Individual"
    }
  ]
}
```

## Our System: Salespeople as Parties

### Current State

In our FS-CRM system:
- We have **Accounts** (companies)
- We have **Contacts** (people at those companies)
- We have **Opportunities** (deals)
- We **don't** explicitly model salespeople yet

### Should Salespeople Be Parties?

**YES!** Here's why:

1. **Party = Universal Entity**
   - A Party can be a person or organization
   - Salespeople are people (individuals)
   - They have relationships just like customers
   - Party model is flexible enough

2. **Relationships Are Key**
   - Salesperson → Manages → Account
   - Salesperson → Owns → Opportunity
   - Salesperson → Reports To → Manager (another Salesperson)
   - Salesperson → Works With → Contact (customer)

3. **Unified Model**
   - Treat everyone (customers, salespeople, partners) as Parties
   - Relationships define roles
   - No special case for "users"

4. **Graph Database Benefits**
   - Party model is perfect for graph queries
   - "Show me all accounts owned by salespeople in West Coast territory"
   - "Find all salespeople who have worked with Contact X"
   - "What's the reporting structure?"

### Proposed Implementation

**Party Type: Salesperson**

```yaml
# vault/parties/alice-johnson.md
---
id: pty_01JBXXXXXXXXXXXXXXXXXXXX
type: party
partyType: individual
role: salesperson
name: Alice Johnson
email: alice@doi.bio
title: Senior Account Executive
department: Sales
territory: West Coast Biotech
quota: 500000
startDate: 2024-01-15
isActive: true
tags:
  - employee
  - sales
  - biotech-specialist
---

# Alice Johnson

Senior Account Executive specializing in West Coast biotech accounts.

## Performance
- Q1 2025: $450K (90% of quota)
- Q4 2024: $520K (104% of quota)
- Top performer in Q4 2024

## Territory
- California biotech companies
- 50-500 employee range
- Focus on drug discovery platforms

## Relationships
- **Manager:** [[parties/bob-smith]] (VP of Sales)
- **Team:** West Coast Sales Team
- **Top Accounts:** [[accounts/genentech]], [[accounts/vertex]]
```

**Relationships:**

```yaml
# Alice manages Genentech account
RelationshipType: Manages
FromParty: pty_alice_johnson
ToParty: acc_genentech
StartDate: 2024-01-15

# Alice reports to Bob
RelationshipType: ReportsTo
FromParty: pty_alice_johnson
ToParty: pty_bob_smith
StartDate: 2024-01-15

# Alice is working with contact at customer
RelationshipType: WorksWith
FromParty: pty_alice_johnson
ToParty: con_jane_doe_genentech
Context: "Primary contact for Genentech deal"
```

**Opportunity Ownership:**

```yaml
# vault/opportunities/genentech-2025-expansion.md
---
id: opp_01JBXXXXXXXXXXXXXXXXXXXX
type: opportunity
name: Genentech 2025 Platform Expansion
account: [[accounts/genentech]]
owner: [[parties/alice-johnson]]  # Salesperson as owner
amount: 150000
stage: Proposal
closeDate: 2025-12-31
---
```

### Implementation Steps

1. **Add Party Role: Salesperson**
   ```typescript
   // src/index.ts
   const PARTY_ROLES = [
     'customer',      // External customer contact
     'prospect',      // Potential customer
     'partner',       // Partner/reseller
     'vendor',        // Vendor contact
     'salesperson',   // Internal sales rep
     'manager',       // Internal manager
     'executive',     // Internal executive
     'support',       // Internal support rep
   ]
   ```

2. **Add Salesperson-Specific Fields**
   ```json
   // vault/_schemas/Party.schema.json
   {
     "properties": {
       "role": {
         "type": "string",
         "enum": ["customer", "prospect", "partner", "vendor", "salesperson", "manager", "executive", "support"]
       },
       "quota": {
         "type": "number",
         "description": "Sales quota (for salespeople)"
       },
       "territory": {
         "type": "string",
         "description": "Sales territory (for salespeople)"
       },
       "isActive": {
         "type": "boolean",
         "description": "Active status (for employees)"
       },
       "department": {
         "type": "string",
         "description": "Department (for employees)"
       },
       "startDate": {
         "type": "string",
         "format": "date",
         "description": "Start date (for employees)"
       }
     }
   }
   ```

3. **Add Ownership to Opportunities**
   ```yaml
   # Opportunity frontmatter
   owner: [[parties/alice-johnson]]  # Link to salesperson
   ```

4. **Create Salesperson Management Commands**
   ```bash
   # CLI commands
   node dist/index.js new party --role salesperson "Alice Johnson" \
     --email alice@doi.bio \
     --title "Senior Account Executive" \
     --territory "West Coast Biotech" \
     --quota 500000

   # List salespeople
   node dist/index.js list parties --role salesperson

   # Assign opportunity owner
   node dist/index.js assign opportunity opp_123 --owner pty_alice
   ```

5. **Add Reporting Queries**
   ```typescript
   // Get all opportunities for a salesperson
   SELECT * FROM opportunities WHERE owner = 'pty_alice_johnson'

   // Get salesperson's accounts
   SELECT accounts.* FROM accounts
   JOIN relationships ON accounts.id = relationships.to_party
   WHERE relationships.from_party = 'pty_alice_johnson'
   AND relationships.type = 'Manages'

   // Get team hierarchy
   WITH RECURSIVE team AS (
     SELECT * FROM parties WHERE id = 'pty_alice_johnson'
     UNION ALL
     SELECT parties.* FROM parties
     JOIN relationships ON parties.id = relationships.from_party
     JOIN team ON relationships.to_party = team.id
     WHERE relationships.type = 'ReportsTo'
   )
   SELECT * FROM team
   ```

## Benefits of Salespeople as Parties

### 1. Unified Data Model
- Everyone is a Party (customers, salespeople, partners)
- Consistent relationship model
- Single source of truth

### 2. Flexible Relationships
- Salesperson → Manages → Account
- Salesperson → Owns → Opportunity
- Salesperson → Reports To → Manager
- Salesperson → Works With → Contact

### 3. Graph Queries
```cypher
// Find all accounts Alice manages with open opportunities
MATCH (alice:Party {role: 'salesperson', name: 'Alice Johnson'})
      -[:MANAGES]->
      (account:Account)
      <-[:BELONGS_TO]-
      (opp:Opportunity {stage: 'Open'})
RETURN account, opp

// Find Alice's manager's manager (2 levels up)
MATCH (alice:Party {name: 'Alice Johnson'})
      -[:REPORTS_TO*2]->
      (exec:Party)
RETURN exec
```

### 4. Performance Tracking
- All activities linked to salesperson Party
- Easy to aggregate by territory, team, manager
- Historical tracking via relationships

### 5. Collaboration
- Multiple salespeople can work on same account
- Track "assist" relationships
- Team-based selling

## Comparison: User vs. Party Model

| Aspect | Salesforce User Model | Our Party Model |
|--------|----------------------|-----------------|
| **Login?** | Yes (User = login) | No (Party = data entity) |
| **Permissions?** | Yes (Profile/Role) | No (separate auth system) |
| **Owns Records?** | Yes (OwnerId field) | Yes (relationships) |
| **Hierarchy?** | Yes (Role hierarchy) | Yes (ReportsTo relationship) |
| **Relationships?** | Limited (only Manager) | Unlimited (any relationship type) |
| **External People?** | No (only employees) | Yes (can be customer or employee) |
| **Flexible?** | No (fixed schema) | Yes (Party is universal) |
| **Graph Queries?** | Difficult | Easy |

## Authentication vs. Data Model

**Important Distinction:**

- **Party** = Data model (who is this person/org?)
- **User** = Authentication (can they log in?)

In our system:
- **Parties** = Everyone (customers, salespeople, partners)
- **Users** = Separate auth system (Supabase, OAuth, etc.)
- A salesperson has BOTH:
  - A **Party** record (their CRM data)
  - A **User** account (their login credentials)

**Link them:**
```yaml
# vault/parties/alice-johnson.md
---
id: pty_alice_johnson
type: party
role: salesperson
name: Alice Johnson
email: alice@doi.bio
userId: auth_user_123  # Link to Supabase user
---
```

## Recommendations

### ✅ DO Model Salespeople as Parties

**Reasons:**
1. Unified data model (everyone is a Party)
2. Flexible relationships (manage accounts, own opportunities)
3. Graph queries (find paths between people)
4. Historical tracking (relationship start/end dates)
5. Collaboration (multiple salespeople per account)

### ✅ DO Keep Auth Separate

**Reasons:**
1. Party = CRM data entity
2. User = Login credentials
3. Link them with userId field
4. Allows former employees to remain in data (isActive: false)

### ✅ DO Use Relationships

**Example relationships:**
- `Manages` - Salesperson manages Account
- `Owns` - Salesperson owns Opportunity
- `ReportsTo` - Salesperson reports to Manager
- `WorksWith` - Salesperson works with Contact
- `AssistsOn` - Secondary salesperson on deal
- `Mentors` - Senior rep mentors junior rep

### ❌ DON'T Mix Auth with Data

**Bad:**
```yaml
# Don't store passwords/permissions in Party
password: hashed_password  # NO!
permissions: [admin, sales]  # NO!
```

**Good:**
```yaml
# Keep auth in separate system (Supabase)
userId: auth_user_123  # Link to auth system
```

## Implementation Checklist

- [ ] Add `salesperson` to Party role enum
- [ ] Add salesperson-specific fields (quota, territory, etc.)
- [ ] Create Party schema validation for salespeople
- [ ] Add CLI commands for salesperson management
- [ ] Add `owner` field to Opportunities (link to Party)
- [ ] Add `ReportsTo` relationship type
- [ ] Add `Manages` relationship type
- [ ] Add `WorksWith` relationship type
- [ ] Create salesperson dashboard queries
- [ ] Add team hierarchy queries
- [ ] Link Parties to Supabase users (userId field)
- [ ] Document salesperson workflows

## Example Queries

### Get all salespeople
```sql
SELECT * FROM parties WHERE role = 'salesperson' AND is_active = true
```

### Get Alice's accounts
```sql
SELECT accounts.*
FROM accounts
JOIN relationships ON accounts.id = relationships.to_party_id
WHERE relationships.from_party_id = 'pty_alice_johnson'
AND relationships.type = 'Manages'
```

### Get Alice's opportunities
```sql
SELECT * FROM opportunities
WHERE owner_id = 'pty_alice_johnson'
AND stage IN ('Prospecting', 'Qualification', 'Proposal')
```

### Get Alice's team (direct reports)
```sql
SELECT parties.*
FROM parties
JOIN relationships ON parties.id = relationships.from_party_id
WHERE relationships.to_party_id = 'pty_alice_johnson'
AND relationships.type = 'ReportsTo'
```

### Get Alice's manager chain
```sql
WITH RECURSIVE managers AS (
  SELECT * FROM parties WHERE id = 'pty_alice_johnson'
  UNION ALL
  SELECT parties.*
  FROM parties
  JOIN relationships ON parties.id = relationships.to_party_id
  JOIN managers ON relationships.from_party_id = managers.id
  WHERE relationships.type = 'ReportsTo'
)
SELECT * FROM managers
```

## Conclusion

**YES, model salespeople as Parties!**

This approach:
- ✅ Aligns with modern CDP/Data Cloud patterns (Salesforce Data Cloud does this)
- ✅ Provides flexibility for complex relationships
- ✅ Enables graph-based queries
- ✅ Keeps data model clean and unified
- ✅ Separates concerns (auth vs. data)
- ✅ Future-proof (can add new roles/relationships easily)

**Next Steps:**
1. Add `salesperson` role to Party schema
2. Create example salesperson Parties
3. Link Opportunities to owner Party
4. Build team hierarchy queries
5. Create salesperson dashboard
