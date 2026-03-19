# RESEARCH: GitHub as Party Data Source

## Overview

**GitHub** is the world's largest code hosting platform with 100M+ developers, including a significant portion of academic researchers who share code, collaborate on open-source projects, and publish reproducible research. Unlike ORCID (which tracks credentials) or Google Scholar (which tracks citations), GitHub reveals **technical skills, collaboration patterns, coding activity, and software projects**—critical signals for identifying technically-proficient researchers.

**Key Value:** Code repositories + technical skills + collaboration networks + active development signals

---

## Data Richness

### What GitHub Stores (Comprehensive List)

#### 1. User Profile Data
- **Username:** Unique identifier (e.g., `rmrao`, `sness`)
- **Display name:** Full name (often real name for researchers)
- **Email:** Public email (if configured)
- **Bio:** Free-text description (often includes research interests, institution)
- **Location:** Self-reported location
- **Company/Institution:** Self-reported affiliation
- **Website/Blog:** Personal or lab website URLs
- **Twitter handle:** Social media link
- **Avatar URL:** Profile photo
- **Hireable:** Job-seeking flag
- **Followers/Following:** Social network metrics
- **Public repos:** Count of public repositories
- **Public gists:** Count of code snippets shared
- **Created at:** Account creation date
- **Updated at:** Last profile update

**Example JSON:**
```json
{
  "login": "rmrao",
  "id": 1234567,
  "name": "Roshan Rao",
  "email": "roshan@evolutionaryscale.ai",
  "bio": "Research scientist at EvolutionaryScale. Protein language models.",
  "location": "New York, NY",
  "company": "@EvolutionaryScale",
  "blog": "http://rmrao.github.io",
  "twitter_username": "RoshanRao",
  "public_repos": 25,
  "public_gists": 5,
  "followers": 450,
  "following": 120,
  "created_at": "2015-03-15T12:00:00Z",
  "updated_at": "2025-01-30T10:30:00Z"
}
```

#### 2. Repositories (Projects)
- **Repository name:** Project identifier
- **Description:** Project description
- **Homepage:** Project website
- **Language:** Primary programming language (Python, JavaScript, R, Julia, etc.)
- **Topics/Tags:** User-assigned tags (e.g., `machine-learning`, `protein-folding`)
- **Stars:** Count of users who starred (bookmarked) the repo
- **Watchers:** Count of users watching for updates
- **Forks:** Count of copies/derivatives
- **Size:** Repository size in KB
- **Created/Updated/Pushed dates:** Timeline of activity
- **License:** Software license (MIT, GPL, Apache, etc.)
- **Default branch:** Main or master
- **Open issues:** Count of unresolved issues
- **Has wiki/pages/projects:** Feature flags
- **Fork status:** Whether repo is a fork of another
- **Archived:** Whether repo is read-only (project ended)
- **Visibility:** Public or private (API only shows public)

**Example:**
```json
{
  "name": "esm",
  "full_name": "facebookresearch/esm",
  "description": "Evolutionary Scale Modeling (ESM): Pretrained language models for proteins",
  "homepage": "https://www.evolutionaryscale.ai",
  "language": "Python",
  "topics": ["protein-folding", "machine-learning", "biology", "deep-learning"],
  "stargazers_count": 2500,
  "watchers_count": 2500,
  "forks_count": 450,
  "size": 15000,
  "created_at": "2020-05-01T00:00:00Z",
  "updated_at": "2025-01-30T08:00:00Z",
  "pushed_at": "2025-01-28T16:30:00Z",
  "license": { "key": "mit", "name": "MIT License" },
  "open_issues_count": 35,
  "archived": false
}
```

#### 3. Contributions & Activity
- **Contribution graph:** Daily commit activity (last 365 days)
- **Total contributions:** Commits + PRs + issues + reviews
- **Commit count:** Number of commits (all-time, per repo)
- **Pull requests:** PRs created, merged, closed
- **Issues:** Issues opened, closed, commented on
- **Code reviews:** PRs reviewed for others
- **Streak:** Longest consecutive days with contributions
- **Most active repos:** Where user contributes most
- **Contribution types:** Code, documentation, tests

**Obtained via GraphQL:**
```graphql
{
  user(login: "rmrao") {
    contributionsCollection(from: "2024-01-01T00:00:00Z", to: "2025-01-01T00:00:00Z") {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
          }
        }
      }
    }
  }
}
```

**Example Response:**
```json
{
  "totalCommitContributions": 850,
  "totalIssueContributions": 45,
  "totalPullRequestContributions": 120,
  "totalPullRequestReviewContributions": 80,
  "contributionCalendar": {
    "totalContributions": 1095,
    "weeks": [
      {
        "contributionDays": [
          { "contributionCount": 5, "date": "2024-01-01" },
          { "contributionCount": 8, "date": "2024-01-02" }
        ]
      }
    ]
  }
}
```

#### 4. Organizations
- **Organization memberships:** Orgs user belongs to (if public)
- **Organization role:** Member or owner
- **Organization repos:** Repos within org
- **Organization name/description:** Org metadata

**Example:**
```json
[
  {
    "login": "facebookresearch",
    "id": 123456,
    "description": "Facebook AI Research",
    "repos_url": "https://api.github.com/orgs/facebookresearch/repos"
  },
  {
    "login": "evolutionaryscale",
    "id": 789012,
    "description": "EvolutionaryScale AI"
  }
]
```

#### 5. Languages & Technologies
- **Languages used:** Programming languages across all repos
- **Bytes per language:** Amount of code in each language
- **Language percentages:** Proportions (e.g., 60% Python, 30% JavaScript, 10% Shell)

**Example (calculated from repos):**
```json
{
  "Python": 450000,      // 60% (bytes)
  "JavaScript": 225000,  // 30%
  "Shell": 75000,        // 10%
  "Jupyter Notebook": 50000  // Included but not counted (docs)
}
```

#### 6. Starred Repositories
- **Repos starred by user:** What projects they find interesting
- **Star activity:** When stars were added (timeline)
- **Topics of starred repos:** Research interests inferred from stars

**Use Case:** "Show me all researchers who starred 'facebookresearch/esm'" → Find protein folding researchers

#### 7. Gists (Code Snippets)
- **Public gists:** Shared code snippets
- **Gist descriptions:** What the snippet does
- **Gist files:** File names and content
- **Gist stars/forks:** Popularity

**Example:**
```json
{
  "id": "abc123def456",
  "description": "Quick script to parse PDB files",
  "public": true,
  "files": {
    "parse_pdb.py": {
      "filename": "parse_pdb.py",
      "language": "Python",
      "size": 1500
    }
  },
  "created_at": "2024-05-15T10:00:00Z"
}
```

#### 8. Events (Activity Stream)
- **Event types:** PushEvent, PullRequestEvent, IssuesEvent, CreateEvent, DeleteEvent, ForkEvent, WatchEvent, ReleaseEvent
- **Recent events:** Last 90 days of activity
- **Event timestamps:** When activity occurred
- **Event payloads:** Details of what happened

**Example Event:**
```json
{
  "type": "PushEvent",
  "created_at": "2025-01-30T12:00:00Z",
  "repo": {
    "name": "rmrao/protein-analysis"
  },
  "payload": {
    "size": 3,
    "commits": [
      {
        "sha": "abc123",
        "message": "Add new MSA alignment feature",
        "author": { "name": "Roshan Rao", "email": "roshan@example.com" }
      }
    ]
  }
}
```

#### 9. Social Graph
- **Followers:** Users following this user
- **Following:** Users this user follows
- **Mutual connections:** Bidirectional follows (collaborators)
- **Organization members:** Colleagues in same orgs

---

## API Access

### REST API v3 (Stable, Widely Used)

**Base URL:** `https://api.github.com`

**Key Endpoints:**
```
GET /users/:username                      # User profile
GET /users/:username/repos                # User's repositories
GET /users/:username/starred              # Repos user starred
GET /users/:username/followers            # Followers
GET /users/:username/following            # Following
GET /users/:username/orgs                 # Organizations
GET /users/:username/events/public        # Recent public activity
GET /users/:username/gists                # Public gists
GET /repos/:owner/:repo                   # Repository details
GET /repos/:owner/:repo/languages         # Language breakdown
GET /repos/:owner/:repo/contributors      # Repo contributors
GET /repos/:owner/:repo/commits           # Commit history
GET /search/users?q={query}               # Search users
GET /search/repositories?q={query}        # Search repositories
```

**Authentication:**
```
# No auth (60 requests/hour)
curl https://api.github.com/users/rmrao

# With personal access token (5000 requests/hour)
curl -H "Authorization: token ghp_XXXXX" https://api.github.com/users/rmrao
```

**Rate Limits:**
- **Unauthenticated:** 60 requests/hour
- **Authenticated:** 5,000 requests/hour
- **Search:** 30 requests/minute (even authenticated)
- **GraphQL:** 5,000 points/hour (complex queries cost more points)

**Example Request:**
```bash
curl -H "Accept: application/vnd.github.v3+json" \
     -H "Authorization: token ghp_XXXXX" \
     https://api.github.com/users/rmrao
```

**Example Response (Abbreviated):**
```json
{
  "login": "rmrao",
  "id": 1234567,
  "name": "Roshan Rao",
  "company": "@EvolutionaryScale",
  "blog": "http://rmrao.github.io",
  "location": "New York, NY",
  "email": "roshan@evolutionaryscale.ai",
  "bio": "Research scientist. Protein language models.",
  "public_repos": 25,
  "followers": 450,
  "following": 120,
  "created_at": "2015-03-15T12:00:00Z",
  "updated_at": "2025-01-30T10:30:00Z"
}
```

### GraphQL API v4 (Powerful, Complex Queries)

**Endpoint:** `https://api.github.com/graphql`

**Why GraphQL:**
- Fetch multiple resources in one request (user + repos + contributions + languages)
- Request only the fields you need (no over-fetching)
- Get contribution graphs, activity timelines (not available in REST)

**Example Query (Get User + Repos + Contributions):**
```graphql
query {
  user(login: "rmrao") {
    name
    bio
    company
    location
    websiteUrl
    twitterUsername
    repositories(first: 100, orderBy: {field: STARGAZERS, direction: DESC}) {
      totalCount
      nodes {
        name
        description
        stargazerCount
        forkCount
        primaryLanguage {
          name
        }
        languages(first: 5) {
          edges {
            size
            node {
              name
            }
          }
        }
      }
    }
    contributionsCollection(from: "2024-01-01T00:00:00Z", to: "2025-01-01T00:00:00Z") {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
    }
  }
}
```

**Making GraphQL Request:**
```bash
curl -H "Authorization: bearer ghp_XXXXX" \
     -X POST \
     -d '{"query": "query { user(login: \"rmrao\") { name bio } }"}' \
     https://api.github.com/graphql
```

**Rate Limiting (Points System):**
- Each query has a point cost (calculated by GitHub)
- 5,000 points/hour limit
- Simple query = 1 point, complex query = 100+ points
- Check cost with `rateLimit` query:
```graphql
{
  rateLimit {
    limit
    cost
    remaining
    resetAt
  }
}
```

---

## Python Libraries

### 1. `PyGithub` (Most Popular, Recommended)

**Installation:**
```bash
pip install PyGithub
```

**Basic Usage:**
```python
from github import Github

# Authenticate
g = Github("ghp_YOUR_TOKEN")

# Get user
user = g.get_user("rmrao")
print(f"{user.name} ({user.login})")
print(f"Bio: {user.bio}")
print(f"Company: {user.company}")
print(f"Location: {user.location}")
print(f"Followers: {user.followers} | Following: {user.following}")
print(f"Public repos: {user.public_repos}")

# Get repositories
repos = user.get_repos()
for repo in repos:
    print(f"- {repo.name}: {repo.stargazers_count} stars, {repo.language}")

# Get contributions (via events)
events = user.get_events()
commit_count = sum(1 for e in events if e.type == "PushEvent")
print(f"Recent commits: {commit_count}")

# Get organizations
orgs = user.get_orgs()
for org in orgs:
    print(f"- {org.login}: {org.name}")
```

**Search Users:**
```python
# Search for researchers at UC Berkeley
users = g.search_users("location:Berkeley type:user")
for user in users[:10]:
    print(f"{user.login}: {user.name} - {user.bio}")

# Search for users with Python repos
users = g.search_users("language:python followers:>100")
for user in users[:10]:
    print(f"{user.login}: {user.followers} followers")
```

**Rate Limit Handling:**
```python
from github import RateLimitExceededException
import time

def safe_api_call(func, *args, **kwargs):
    try:
        # Check rate limit
        rate_limit = g.get_rate_limit()
        if rate_limit.core.remaining < 10:
            reset_timestamp = rate_limit.core.reset.timestamp()
            sleep_time = reset_timestamp - time.time() + 10
            if sleep_time > 0:
                print(f"Rate limit low. Sleeping {sleep_time}s")
                time.sleep(sleep_time)

        return func(*args, **kwargs)
    except RateLimitExceededException:
        print("Rate limit exceeded! Waiting for reset...")
        rate_limit = g.get_rate_limit()
        sleep_time = (rate_limit.core.reset.timestamp() - time.time()) + 10
        time.sleep(sleep_time)
        return func(*args, **kwargs)

# Use wrapper
user = safe_api_call(g.get_user, "rmrao")
```

### 2. `github3.py` (Alternative, Pythonic API)

**Installation:**
```bash
pip install github3.py
```

**Usage:**
```python
from github3 import login

gh = login(token="ghp_YOUR_TOKEN")

user = gh.user("rmrao")
print(user.name, user.company, user.location)

for repo in user.repositories():
    print(repo.full_name, repo.stargazers_count)
```

### 3. `gql` (GraphQL Client)

**Installation:**
```bash
pip install gql[all]
```

**Usage:**
```python
from gql import gql, Client
from gql.transport.requests import RequestsHTTPTransport

# Setup GraphQL client
transport = RequestsHTTPTransport(
    url="https://api.github.com/graphql",
    headers={"Authorization": "bearer ghp_YOUR_TOKEN"}
)
client = Client(transport=transport, fetch_schema_from_transport=True)

# Query
query = gql("""
    query {
      user(login: "rmrao") {
        name
        bio
        contributionsCollection(from: "2024-01-01T00:00:00Z") {
          totalCommitContributions
          totalPullRequestContributions
        }
        repositories(first: 10, orderBy: {field: STARGAZERS, direction: DESC}) {
          nodes {
            name
            stargazerCount
            primaryLanguage {
              name
            }
          }
        }
      }
    }
""")

result = client.execute(query)
print(result)
```

### 4. `requests` (Direct HTTP Calls)

**Installation:**
```bash
pip install requests
```

**Usage:**
```python
import requests

def fetch_github_user(username, token):
    url = f"https://api.github.com/users/{username}"
    headers = {
        "Accept": "application/vnd.github.v3+json",
        "Authorization": f"token {token}"
    }
    response = requests.get(url, headers=headers)

    if response.status_code == 200:
        return response.json()
    else:
        raise Exception(f"GitHub API error: {response.status_code}")

user = fetch_github_user("rmrao", "ghp_YOUR_TOKEN")
print(user['name'], user['bio'])
```

---

## Data Linking Strategy

### 1. GitHub → ORCID
- **Match by email:** GitHub public email = ORCID verified email
- **Match by website:** GitHub blog URL = ORCID researcher URL
- **Match by bio:** Extract ORCID iD from GitHub bio (e.g., "ORCID: 0000-0001-2345-6789")

**Example:**
```python
def link_github_to_orcid(github_user):
    # Check bio for ORCID
    if github_user.bio and "ORCID" in github_user.bio:
        import re
        match = re.search(r'0000-\d{4}-\d{4}-\d{3}[0-9X]', github_user.bio)
        if match:
            orcid_id = match.group(0)
            orcid_profile = find_orcid_profile(orcid_id)
            return orcid_profile

    # Check email
    if github_user.email:
        orcid_profile = find_orcid_by_email(github_user.email)
        return orcid_profile

    # Check website
    if github_user.blog:
        orcid_profile = find_orcid_by_url(github_user.blog)
        return orcid_profile

    return None
```

### 2. GitHub → Scholar
- **Match by name + institution:** GitHub name + company = Scholar name + institution
- **Match by bio keywords:** GitHub bio mentions research topics = Scholar research interests
- **Match by starred repos:** GitHub stars protein-folding repos = Scholar in structural biology

### 3. GitHub → Organizations
- **Extract company:** GitHub company field (e.g., "@EvolutionaryScale")
- **Organization repos:** Member of org = access to org repos
- **Organization affiliation:** Timestamp when joined org

**Example:**
```python
def extract_organization_links(github_user):
    orgs = []

    # From company field
    if github_user.company:
        org_name = github_user.company.strip('@')
        org = find_or_create_organization(org_name)
        orgs.append(org)

    # From organization memberships
    for gh_org in github_user.get_orgs():
        org = find_or_create_organization(gh_org.login)
        orgs.append(org)

    return orgs
```

### 4. GitHub → Repositories (Owned vs Contributed)
- **Owned repos:** User is owner (research projects they lead)
- **Contributed repos:** User has commits but not owner (collaborations)
- **Forked repos:** User forked another repo (learning, extending)

---

## Vault Storage

### File Structure

**Directory:** `vault/github-profiles/`

**Naming:** `{username}.md` (e.g., `rmrao.md`, `sness.md`)

**Frontmatter:**
```yaml
---
id: ghp_01k8ve8hcwdg2jx3p0vmxrh2cy
type: github-profile
username: rmrao
name: Roshan Rao
email: roshan@evolutionaryscale.ai
bio: Research scientist at EvolutionaryScale. Protein language models.
location: New York, NY
company: EvolutionaryScale
website: http://rmrao.github.io
twitter_username: RoshanRao
followers: 450
following: 120
public_repos: 25
public_gists: 5
account_created: 2015-03-15
last_updated: 2025-01-30

# Activity metrics
contributions_last_year: 1095
commits_last_year: 850
pull_requests_last_year: 120
issues_last_year: 45
reviews_last_year: 80

# Tech stack (top languages)
languages:
  - Python: 60%
  - JavaScript: 30%
  - Shell: 10%

# Links to other entities
orcid_profile: '[[orcid-profiles/roshan-rao]]'
scholar_profile: '[[scholars/roshan-rao]]'
current_organization: '[[organizations/evolutionaryscale]]'

# Organizations
organizations:
  - '[[organizations/facebookresearch]]'
  - '[[organizations/evolutionaryscale]]'

tags:
  - github
  - developer
  - python
  - machine-learning
  - protein-folding
---
```

**Body (Markdown):**
```markdown
# Roshan Rao (rmrao)

**GitHub:** [github.com/rmrao](https://github.com/rmrao)

## Bio

Research scientist at EvolutionaryScale. Working on protein language models and evolutionary-scale AI for biology.

## Profile Stats

- **Followers:** 450
- **Following:** 120
- **Public Repos:** 25
- **Public Gists:** 5
- **Member Since:** March 2015

## Contributions (Last Year)

- **Total Contributions:** 1,095
- **Commits:** 850
- **Pull Requests:** 120
- **Issues:** 45
- **Code Reviews:** 80

## Tech Stack

**Primary Languages:**
- Python (60%) - 450,000 bytes
- JavaScript (30%) - 225,000 bytes
- Shell (10%) - 75,000 bytes

**Technologies** (inferred from repos):
- PyTorch, TensorFlow (deep learning)
- NumPy, Pandas (data science)
- React (frontend)
- Docker (containerization)

## Top Repositories (by Stars)

### 1. facebookresearch/esm (2,500 stars)
- **Description:** Evolutionary Scale Modeling: Pretrained language models for proteins
- **Language:** Python
- **Role:** Core contributor
- **Topics:** protein-folding, machine-learning, biology, deep-learning
- **Also in:** [[scholars/roshan-rao#ESM papers]]

### 2. rmrao/protein-analysis (150 stars)
- **Description:** Tools for analyzing protein structures
- **Language:** Python
- **Role:** Owner/maintainer
- **Last updated:** 2025-01-28

### 3. rmrao/msa-transformer (120 stars)
- **Description:** Multiple Sequence Alignment Transformer
- **Language:** Python
- **Role:** Owner/creator
- **Related publication:** [[scholars/roshan-rao#MSA Transformer]]

## Organizations

- **EvolutionaryScale** (current)
- **FacebookResearch** (previous)

## Collaboration Network

**Frequent Collaborators** (co-contributors on repos):
- [[github-profiles/alexrives]] (Alexander Rives) - 15 shared repos
- [[github-profiles/tomsercu]] (Tom Sercu) - 12 shared repos
- [[github-profiles/joshmeier]] (Joshua Meier) - 10 shared repos

**Repositories Starred by User:**
- alphafold (DeepMind) - structural biology
- pytorch/pytorch - deep learning framework
- huggingface/transformers - NLP models
- → Interests: protein folding, transformers, open source ML

## Recent Activity (Last 30 Days)

- **Jan 28, 2025:** Pushed 3 commits to rmrao/protein-analysis
  - "Add new MSA alignment feature"
  - "Fix edge case in structure parsing"
  - "Update documentation"
- **Jan 25, 2025:** Opened PR #45 in facebookresearch/esm
  - "Improve training efficiency for large models"
- **Jan 20, 2025:** Reviewed PR in pytorch/pytorch
  - Expertise signal: reviewing PyTorch core

## Gists (Code Snippets)

### parse_pdb.py (May 2024)
- Quick script to parse PDB files
- 15 stars, 3 forks
- Shows: structural biology expertise

## Links

- **ORCID:** [[orcid-profiles/roshan-rao]]
- **Google Scholar:** [[scholars/roshan-rao]]
- **Personal Website:** http://rmrao.github.io
- **Twitter:** @RoshanRao
```

### Database Schema

**Table:** `github_profiles`

```sql
CREATE TABLE github_profiles (
  id TEXT PRIMARY KEY,                    -- ghp_01k8ve8hcwdg2jx3p0vmxrh2cy
  type TEXT NOT NULL DEFAULT 'github-profile',
  username TEXT UNIQUE NOT NULL,          -- rmrao
  github_id INTEGER UNIQUE NOT NULL,      -- GitHub's numeric ID
  name TEXT,
  email TEXT,
  bio TEXT,
  location TEXT,
  company TEXT,
  website TEXT,
  twitter_username TEXT,

  -- Social metrics
  followers INTEGER DEFAULT 0,
  following INTEGER DEFAULT 0,
  public_repos INTEGER DEFAULT 0,
  public_gists INTEGER DEFAULT 0,

  -- Activity metrics (last year)
  contributions_last_year INTEGER DEFAULT 0,
  commits_last_year INTEGER DEFAULT 0,
  pull_requests_last_year INTEGER DEFAULT 0,
  issues_last_year INTEGER DEFAULT 0,
  reviews_last_year INTEGER DEFAULT 0,

  -- Tech stack (JSON)
  languages TEXT,                         -- JSON object: {"Python": 60, "JavaScript": 30}
  top_repos TEXT,                         -- JSON array of top repos by stars
  organizations TEXT,                     -- JSON array of org memberships

  -- Links to other entities
  orcid_id TEXT,
  scholar_id TEXT,
  linkedin_id TEXT,

  -- Metadata
  account_created TEXT,
  last_updated TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  imported_at TEXT,
  source_file TEXT
);

CREATE INDEX idx_github_profiles_username ON github_profiles(username);
CREATE INDEX idx_github_profiles_email ON github_profiles(email);
CREATE INDEX idx_github_profiles_company ON github_profiles(company);
CREATE INDEX idx_github_profiles_contributions ON github_profiles(contributions_last_year DESC);
```

---

## Import Script

**File:** `src/scripts/import-github.ts`

```typescript
import { Octokit } from '@octokit/rest';
import { slugify, idFor, writeMarkdown } from '../index.js';
import path from 'path';

const VAULT_DIR = 'vault';

interface GitHubImportOptions {
  usernames?: string[];        // Specific usernames
  search?: string;             // Search query
  limit?: number;
}

export class GitHubImporter {
  private octokit: Octokit;

  constructor(token: string) {
    this.octokit = new Octokit({ auth: token });
  }

  async importProfiles(options: GitHubImportOptions) {
    let usernames: string[] = [];

    if (options.usernames) {
      usernames = options.usernames;
    } else if (options.search) {
      usernames = await this.searchUsers(options.search);
    }

    if (options.limit) {
      usernames = usernames.slice(0, options.limit);
    }

    console.log(`Importing ${usernames.length} GitHub profiles...`);

    for (const username of usernames) {
      try {
        await this.importSingleProfile(username);
        console.log(`✓ Imported ${username}`);
      } catch (err) {
        console.error(`✗ Failed to import ${username}:`, err);
      }
    }
  }

  async searchUsers(query: string): Promise<string[]> {
    const result = await this.octokit.rest.search.users({ q: query, per_page: 100 });
    return result.data.items.map(user => user.login);
  }

  async importSingleProfile(username: string) {
    // Fetch user data
    const { data: user } = await this.octokit.rest.users.getByUsername({ username });

    // Fetch repos
    const { data: repos } = await this.octokit.rest.repos.listForUser({
      username,
      per_page: 100,
      sort: 'updated'
    });

    // Fetch organizations
    const { data: orgs } = await this.octokit.rest.orgs.listForUser({ username });

    // Fetch contribution stats (via events - limited to recent)
    const { data: events } = await this.octokit.rest.activity.listPublicEventsForUser({
      username,
      per_page: 100
    });

    const contributions = this.calculateContributions(events);
    const languages = await this.aggregateLanguages(repos, username);
    const topRepos = repos.sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 10);

    const frontmatter = {
      id: idFor('github-profile'),
      type: 'github-profile',
      username: user.login,
      github_id: user.id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      location: user.location,
      company: user.company,
      website: user.blog,
      twitter_username: user.twitter_username,

      followers: user.followers,
      following: user.following,
      public_repos: user.public_repos,
      public_gists: user.public_gists,

      contributions_last_year: contributions.total,
      commits_last_year: contributions.commits,
      pull_requests_last_year: contributions.pullRequests,
      issues_last_year: contributions.issues,

      languages: languages,
      organizations: orgs.map(org => org.login),

      account_created: user.created_at,
      last_updated: user.updated_at,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      imported_at: new Date().toISOString(),

      tags: ['github', 'developer', ...this.extractTags(repos, user.bio)],
    };

    const body = this.generateMarkdownBody(user, repos, orgs, topRepos, languages);

    const filePath = path.join(VAULT_DIR, 'github-profiles', `${username}.md`);
    await writeMarkdown(filePath, frontmatter, body);

    // Link to existing entities
    await this.linkToExistingEntities(frontmatter.id, user);

    return frontmatter.id;
  }

  private calculateContributions(events: any[]): any {
    const pushEvents = events.filter(e => e.type === 'PushEvent');
    const prEvents = events.filter(e => e.type === 'PullRequestEvent');
    const issueEvents = events.filter(e => e.type === 'IssuesEvent');

    return {
      total: events.length,
      commits: pushEvents.reduce((sum, e) => sum + (e.payload.size || 0), 0),
      pullRequests: prEvents.length,
      issues: issueEvents.length,
    };
  }

  private async aggregateLanguages(repos: any[], username: string): Promise<Record<string, number>> {
    const languageTotals: Record<string, number> = {};

    for (const repo of repos.slice(0, 20)) { // Limit to top 20 repos to avoid rate limit
      try {
        const { data: languages } = await this.octokit.rest.repos.listLanguages({
          owner: username,
          repo: repo.name
        });

        for (const [lang, bytes] of Object.entries(languages)) {
          languageTotals[lang] = (languageTotals[lang] || 0) + (bytes as number);
        }
      } catch (err) {
        // Ignore errors (rate limit, private repos)
      }
    }

    // Convert to percentages
    const total = Object.values(languageTotals).reduce((sum, bytes) => sum + bytes, 0);
    const percentages: Record<string, number> = {};
    for (const [lang, bytes] of Object.entries(languageTotals)) {
      percentages[lang] = Math.round((bytes / total) * 100);
    }

    return percentages;
  }

  private extractTags(repos: any[], bio: string | null): string[] {
    const tags = new Set<string>();

    // From repo topics
    for (const repo of repos) {
      if (repo.topics) {
        repo.topics.forEach((topic: string) => tags.add(topic));
      }
    }

    // From bio keywords
    if (bio) {
      const keywords = ['machine-learning', 'deep-learning', 'ai', 'python', 'research', 'science'];
      keywords.forEach(keyword => {
        if (bio.toLowerCase().includes(keyword.replace('-', ' '))) {
          tags.add(keyword);
        }
      });
    }

    return Array.from(tags).slice(0, 10); // Limit to 10 tags
  }

  private generateMarkdownBody(user: any, repos: any[], orgs: any[], topRepos: any[], languages: Record<string, number>): string {
    // Generate comprehensive markdown body
    return `# ${user.name || user.login} (${user.login})\n\n**GitHub:** [github.com/${user.login}](https://github.com/${user.login})\n\n...`;
  }

  private async linkToExistingEntities(githubProfileId: string, user: any) {
    // Link to ORCID by email or bio
    // Link to Scholar by name + institution
    // Link to Organizations by company
  }
}
```

**Usage:**
```bash
# Import specific users
npm run import-github -- --usernames rmrao,sness,alexrives

# Import by search
npm run import-github -- --search "location:Berkeley language:Python"

# Import first 100 from search
npm run import-github -- --search "followers:>100 protein" --limit 100
```

---

## Use Cases

### 1. Find Technical Researchers

**Query:** Active Python developers with protein-related repos
```sql
SELECT gp.username, gp.name, gp.bio, gp.contributions_last_year
FROM github_profiles gp
WHERE json_extract(gp.languages, '$.Python') > 50
  AND gp.contributions_last_year > 500
  AND (gp.bio LIKE '%protein%' OR gp.bio LIKE '%biology%')
ORDER BY gp.contributions_last_year DESC;
```

### 2. Researcher Collaboration Networks

**Query:** Find co-contributors (people who contributed to same repos)
```python
# Find researchers who contributed to same repos as target
target_repos = get_user_repos("rmrao")
collaborators = set()

for repo in target_repos:
    contributors = repo.get_contributors()
    for contributor in contributors:
        if contributor.login != "rmrao":
            collaborators.add(contributor.login)

print(f"Potential collaborators: {len(collaborators)}")
```

### 3. Tech Stack Matching

**Query:** Researchers who use PyTorch + have academic affiliation
```sql
SELECT gp.username, gp.company, gp.bio
FROM github_profiles gp
WHERE gp.languages LIKE '%Python%'
  AND (gp.bio LIKE '%pytorch%' OR gp.bio LIKE '%PyTorch%')
  AND (gp.company LIKE '%University%' OR gp.company LIKE '%Lab%');
```

### 4. Rising Stars (High Activity, Low Followers)

**Query:** Very active but not yet famous = early career researchers
```sql
SELECT username, name, followers, contributions_last_year
FROM github_profiles
WHERE contributions_last_year > 1000
  AND followers < 100
ORDER BY contributions_last_year DESC;
```

### 5. Open Source Contributors

**Query:** Researchers contributing to major OSS projects
```python
# Check if user contributed to major repos
major_repos = ["pytorch/pytorch", "tensorflow/tensorflow", "huggingface/transformers"]

for repo_name in major_repos:
    contributors = get_repo_contributors(repo_name)
    academic_contributors = [c for c in contributors if is_academic(c)]
    print(f"{repo_name}: {len(academic_contributors)} academic contributors")
```

---

## Data Quality & Completeness

### Typical Completeness Rates

- **Username:** 100% (required)
- **Name:** ~70% (many skip it)
- **Email:** ~30% (most keep it private)
- **Bio:** ~40% (optional)
- **Location:** ~50%
- **Company:** ~30%
- **Website:** ~20%
- **Public repos:** 100%
- **Contribution data:** 100% (calculated by GitHub)
- **Languages:** 100% (calculated by GitHub)

### Data Freshness

- **Real-time:** Contributions, repos, stars, follows
- **User-updated:** Name, bio, location, company, website
- **Stale risk:** Company/institution (people forget to update)

---

## Advantages Over Other Sources

| Feature | GitHub | ORCID | Google Scholar |
|---------|--------|-------|----------------|
| **Code Access** | ✅ Full repos | ❌ Not tracked | ❌ Not tracked |
| **Technical Skills** | ✅ Languages, frameworks | ❌ Not tracked | ❌ Not tracked |
| **Active Development** | ✅ Daily commits | ❌ Not tracked | ❌ Not tracked |
| **Collaboration** | ✅ Co-contributors | ❌ Not tracked | ⚠️ Co-authors only |
| **Real-time Activity** | ✅ Live updates | ⚠️ User-updated | ⚠️ Auto-updated |
| **Open Source** | ✅ All public repos | ❌ N/A | ❌ N/A |
| **Employment** | ⚠️ Self-reported | ✅ Verified | ⚠️ Current only |
| **Publications** | ❌ Not tracked | ✅ DOIs | ✅ Full list |

**Conclusion:** GitHub is essential for technical researcher profiles, complements ORCID/Scholar perfectly.

---

## Rate Limiting Best Practices

```typescript
class GitHubRateLimiter {
  private octokit: Octokit;

  async checkAndWait() {
    const { data: rateLimit } = await this.octokit.rest.rateLimit.get();
    const { remaining, reset } = rateLimit.rate;

    if (remaining < 100) {
      const resetDate = new Date(reset * 1000);
      const waitTime = resetDate.getTime() - Date.now();

      if (waitTime > 0) {
        console.log(`Rate limit low (${remaining} remaining). Waiting ${waitTime / 1000}s`);
        await new Promise(resolve => setTimeout(resolve, waitTime + 1000));
      }
    }
  }

  async safeRequest<T>(requestFn: () => Promise<T>): Promise<T> {
    await this.checkAndWait();
    return requestFn();
  }
}
```

---

## Next Steps

1. **Get GitHub Personal Access Token** (Settings → Developer settings → Personal access tokens)
2. **Test PyGithub** with 5-10 usernames
3. **Import 100 profiles** from search (e.g., "location:Berkeley language:Python")
4. **Link to ORCID/Scholar** by email and name
5. **Build queries** for technical researcher discovery
6. **Scale to 5K+ profiles** from target institutions

**Estimated Import Time:**
- 10 profiles: ~1 minute (5-10 API calls each)
- 100 profiles: ~10 minutes
- 1,000 profiles: ~1.5 hours (rate limited to 5,000/hour)
- 5,000 profiles: ~5 hours

**GitHub is the secret weapon for finding technical researchers. Let's capture that data!** 💻
