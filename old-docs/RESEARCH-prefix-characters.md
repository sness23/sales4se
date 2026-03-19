# RESEARCH: AI Command Prefix Character Analysis

**Status:** Planning
**Date:** 2025-10-27
**Objective:** Find the best prefix character to replace `@` for AI commands

## Problem Statement

The current `@c` prefix for AI commands conflicts with:
- **Discord mentions**: `@username` mentions users
- **Slack mentions**: `@channel`, `@here`, `@username`
- **Email addresses**: `user@domain.com`
- **Social media handles**: `@twitter_handle`
- **General mention patterns**: Universal "at-mention" convention

**Goal:** Find a single-character prefix that:
1. Doesn't conflict with common chat/messaging conventions
2. Is easy to type on all keyboards (mobile + desktop)
3. Is visually distinct and memorable
4. Has semantic meaning (if possible)
5. Works universally across Discord, Slack, SMS, email, etc.

## Candidate Characters

Proposed options: `%`, `+`, `-`, `*`, `&`, `^`, `$`, `#`

### 1. `%` (Percent Sign)

**Syntax:** `%co what is this account?`

**Pros:**
- ✅ Not commonly used in chat messages
- ✅ Easy to type on most keyboards
- ✅ Visually distinct
- ✅ No conflicts with Discord/Slack
- ✅ Semantic meaning: "percentage" could relate to AI assistance being a "fraction" of intelligence

**Cons:**
- ⚠️ Used in URL encoding: `%20` for space, `%3A` for colon
- ⚠️ Used in printf-style formatting: `printf("%s", str)`
- ⚠️ Used in some shell expansions: `%1`, `%2` (job control in bash)
- ⚠️ Modulo operator in many languages: `x % 2`
- ⚠️ Less semantic meaning for "AI"

**Conflicts:**
- **Low risk**: URL encoding and printf are technical contexts, unlikely in casual chat
- **Bash job control**: `%1` resumes job 1, but `%co` has no meaning
- **Code snippets**: If users paste code with `%`, might be confusing

**Mobile typing:** Easy (usually `Shift+5` or symbols menu)

**Verdict:** ⭐⭐⭐⭐ Good option, minimal conflicts

---

### 2. `+` (Plus Sign)

**Syntax:** `+co what is this account?`

**Pros:**
- ✅ Positive semantic meaning: "add AI assistance"
- ✅ Easy to type
- ✅ No major chat platform conflicts
- ✅ Visually simple and clean

**Cons:**
- ⚠️ Used for email addresses: `user+tag@gmail.com` (Gmail plus addressing)
- ⚠️ Used in phone numbers: `+1-555-1234` (international dialing)
- ⚠️ Used in math expressions: `3 + 5`
- ⚠️ Used in version tags: `v1.0+build123`
- ⚠️ Markdown formatting in some systems (though rare)

**Conflicts:**
- **Medium risk**: Email plus-addressing is common for power users
- **Phone numbers**: If users share numbers, could be confusing
- **Math**: Common in casual chat when discussing calculations

**Mobile typing:** Very easy (usually primary symbols)

**Verdict:** ⭐⭐⭐ Decent option, some email conflicts

---

### 3. `-` (Hyphen/Minus)

**Syntax:** `-co what is this account?`

**Pros:**
- ✅ Easy to type
- ✅ Common in command-line flags: `ls -la`
- ✅ No Discord/Slack conflicts

**Cons:**
- ⚠️ **Heavy conflict with CLI flags**: `-h`, `-v`, `--help`
- ⚠️ Used in Markdown lists: `- item 1`
- ⚠️ Used in math: `5 - 3`
- ⚠️ Used in ranges: `2024-10-27`, `pages 1-10`
- ⚠️ Negative semantic meaning: "subtract" or "remove"

**Conflicts:**
- **High risk**: Command-line flag convention is universal
- **Markdown lists**: Very common in technical documentation
- **Dates/ranges**: Extremely common

**Mobile typing:** Easy

**Verdict:** ⭐⭐ Poor option, too many conflicts

---

### 4. `*` (Asterisk)

**Syntax:** `*co what is this account?`

**Pros:**
- ✅ Star symbol has "special" connotation
- ✅ No major platform conflicts
- ✅ Visually distinctive

**Cons:**
- ⚠️ **Markdown bold/italic**: `*italic*`, `**bold**`
- ⚠️ Glob patterns in shells: `*.txt`, `file*`
- ⚠️ Multiplication: `3 * 5`
- ⚠️ SQL wildcards: `SELECT * FROM users`
- ⚠️ Footnote markers: `See note*`
- ⚠️ Password masking visual: `******`

**Conflicts:**
- **High risk**: Markdown formatting is ubiquitous in modern chat apps
- **Glob patterns**: Common in technical contexts
- **SQL**: Common when discussing databases

**Mobile typing:** Moderate (usually symbols menu)

**Verdict:** ⭐⭐ Poor option, heavy Markdown conflicts

---

### 5. `&` (Ampersand)

**Syntax:** `&co what is this account?`

**Pros:**
- ✅ "And" semantic meaning: "AI and me"
- ✅ Less common in casual chat
- ✅ Visually distinct

**Cons:**
- ⚠️ HTML entities: `&nbsp;`, `&amp;`, `&lt;`
- ⚠️ URL query strings: `?foo=bar&baz=qux`
- ⚠️ Logical AND in programming: `if (x && y)`
- ⚠️ Background processes in shell: `command &`
- ⚠️ Company names: `AT&T`, `Procter & Gamble`

**Conflicts:**
- **Medium risk**: HTML entities are technical but common
- **URLs**: Very common when sharing links
- **Shell background**: `&` at end of command, not start (lower risk)

**Mobile typing:** Moderate (usually symbols menu)

**Verdict:** ⭐⭐⭐ Decent option, some URL/HTML conflicts

---

### 6. `^` (Caret)

**Syntax:** `^co what is this account?`

**Pros:**
- ✅ "Up" semantic meaning: "elevate to AI"
- ✅ Less common in casual chat
- ✅ Visually distinctive (arrow-like)
- ✅ No major platform conflicts

**Cons:**
- ⚠️ Regex start-of-line anchor: `^hello.*`
- ⚠️ Exponentiation in some languages: `2^8`
- ⚠️ XOR operator: `a ^ b`
- ⚠️ Markdown superscript (rare): `x^2^`
- ⚠️ IRC "bump" notation (older systems)
- ⚠️ "See above" in some contexts

**Conflicts:**
- **Low risk**: Regex is technical, unlikely in casual chat
- **Exponentiation**: Less common than `**` or `pow()`

**Mobile typing:** Harder (usually requires long-press or special menu)

**Verdict:** ⭐⭐⭐⭐ Good option, minimal conflicts, but mobile typing is harder

---

### 7. `$` (Dollar Sign)

**Syntax:** `$co what is this account?`

**Pros:**
- ✅ Money/value semantic meaning (AI has value)
- ✅ Visually distinct
- ✅ Easy to type

**Cons:**
- ⚠️ **Shell prompt indicator**: `$ ls -la` (universal convention)
- ⚠️ **Shell variables**: `$HOME`, `$PATH`, `$USER`
- ⚠️ **jQuery selector**: `$('.class')`
- ⚠️ **String interpolation**: `"Hello ${name}"` (JS/TS)
- ⚠️ **Currency**: `$100`, `$50.99`
- ⚠️ **Regex end-of-line**: `world$`

**Conflicts:**
- **Very high risk**: Shell prompt is universal in technical communities
- **Variables**: Extremely common in code snippets
- **Currency**: Extremely common in business contexts (your CRM!)

**Mobile typing:** Easy

**Verdict:** ⭐ Poor option, massive conflicts with shell and currency

---

### 8. `#` (Hash/Octothorpe)

**Syntax:** `#co what is this account?`

**Pros:**
- ✅ Easy to type
- ✅ "Tag" semantic meaning
- ✅ Familiar from Twitter/Instagram hashtags

**Cons:**
- ⚠️ **Hashtags**: `#ai`, `#crm`, `#sales` (universal on social media)
- ⚠️ **Channel names**: `#general`, `#random` (Slack/Discord)
- ⚠️ **Comments**: `# This is a comment` (Python, Bash, etc.)
- ⚠️ **Markdown headers**: `# Title`, `## Subtitle`
- ⚠️ **Issue/PR numbers**: `#123`, `#456` (GitHub)
- ⚠️ **Hex colors**: `#FF5733`

**Conflicts:**
- **Very high risk**: Channel names in your own app!
- **Hashtags**: Ubiquitous on social media
- **Comments**: Universal in code snippets
- **Headers**: Common in Markdown

**Mobile typing:** Very easy

**Verdict:** ⭐ Very poor option, conflicts with channels AND hashtags

---

## Comparison Matrix

| Char | Syntax | Typing | Conflicts | Semantic | Overall |
|------|--------|--------|-----------|----------|---------|
| `%` | `%co ...` | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| `+` | `+co ...` | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| `-` | `-co ...` | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐ | ⭐⭐ |
| `*` | `*co ...` | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐ |
| `&` | `&co ...` | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| `^` | `^co ...` | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| `$` | `$co ...` | ⭐⭐⭐⭐ | ⭐ | ⭐⭐⭐ | ⭐ |
| `#` | `#co ...` | ⭐⭐⭐⭐⭐ | ⭐ | ⭐⭐⭐⭐ | ⭐ |

## Top Recommendations

### 🥇 First Choice: `%` (Percent)

**Syntax:** `%co what is this account about?`

**Why:**
- Minimal conflicts (only technical contexts like URL encoding)
- Easy to type on all devices
- Visually distinct from common chat patterns
- No conflicts with Discord/Slack/social media
- Works in CRM context (could relate to "percentage of intelligence")

**Migration:**
```javascript
// Before
if (trimmedText.toLowerCase().startsWith('@c ')) {
  const aiQuery = trimmedText.slice(3).trim()
  // ...
}

// After
if (trimmedText.toLowerCase().startsWith('%co ')) {
  const aiQuery = trimmedText.slice(4).trim()
  // ...
}
```

**Example usage:**
```
%co what is this account about?
%co summarize the last 5 activities
%co explain this opportunity
```

---

### 🥈 Second Choice: `^` (Caret)

**Syntax:** `^co what is this account about?`

**Why:**
- Very minimal conflicts (mostly regex, which is technical)
- Visually distinctive (arrow pointing up = "elevate to AI")
- Strong semantic meaning: "level up" / "supercharge with AI"
- No conflicts with Discord/Slack/social media

**Drawback:**
- Harder to type on mobile (requires long-press or symbols menu)
- Less familiar to non-technical users

**Example usage:**
```
^co what is this account about?
^co summarize the last 5 activities
^co explain this opportunity
```

---

### 🥉 Third Choice: `+` (Plus)

**Syntax:** `+co what is this account about?`

**Why:**
- Very easy to type
- Positive semantic meaning ("add AI help")
- Minimal conflicts except email plus-addressing

**Drawback:**
- Email plus-addressing (`user+tag@gmail.com`) might cause confusion
- Math expressions could be ambiguous

**Example usage:**
```
+co what is this account about?
+co summarize the last 5 activities
+co explain this opportunity
```

---

## Rejected Options

### ❌ `#` - Conflicts with channels AND hashtags
Your comms-app uses `#general`, `#random` for channels, so `#co` would be confusing.

### ❌ `$` - Conflicts with shell prompts AND currency
In a CRM dealing with money (`$100k opportunity`), this is a non-starter.

### ❌ `-` - Conflicts with CLI flags and Markdown
Too common in technical contexts.

### ❌ `*` - Conflicts with Markdown formatting
Modern chat apps heavily use `*italic*` and `**bold**`.

### ❌ `&` - Moderate conflicts with URLs
Sharing links is common in business chat.

---

## Alternative Approaches

If single characters feel limiting, consider:

### Multi-character prefixes

**Option A: Word-like prefix**
```
ai: what is this account?
ask: summarize these activities
co: explain this opportunity
```

**Pros:**
- More readable/obvious
- No symbol conflicts
- Self-documenting

**Cons:**
- More typing (especially on mobile)
- Requires space or colon delimiter
- Less visually distinct

---

**Option B: Emoji prefix** 🤖
```
🤖 what is this account?
🧠 explain this opportunity
💬 summarize these activities
```

**Pros:**
- Extremely visually distinct
- Fun/friendly UX
- No conflicts with text patterns

**Cons:**
- Harder to type (emoji picker required)
- Accessibility concerns (screen readers)
- Not universally supported across platforms

---

**Option C: Slash commands** (like Discord/Slack)
```
/ask what is this account?
/ai summarize these activities
/cohere explain this opportunity
```

**Pros:**
- Familiar pattern from Discord/Slack
- Autocomplete support possible
- Clear command structure

**Cons:**
- You already use `.` for shell commands
- Potential confusion with "command" vs "message"
- More typing

---

## Real-World Testing Scenarios

### Scenario 1: Discord Integration
**User types in Discord channel:**
```
Hey @john, can you check this? %co what's the status of the ACME deal?
```

**Result:** Discord mentions John, then processes `%co` as AI command. ✅ No conflict.

---

### Scenario 2: Email-like content
**User pastes email:**
```
From: john@example.com
To: sales@acme.com

%co summarize this email thread
```

**Result:** Email addresses preserved, AI command recognized. ✅ No conflict.

---

### Scenario 3: Code snippet sharing
**User shares code:**
```javascript
const price = item.price * quantity;
console.log(`Total: $${total}`);

%co explain this code
```

**Result:** Code symbols preserved (*, $), AI command recognized. ✅ No conflict with `%`.

---

### Scenario 4: Mobile typing
**User on mobile wants to ask AI:**

With `%`:
1. Tap message box
2. Tap symbols (`123` button)
3. Tap `%` (usually visible immediately or `Shift+5`)
4. Type `co what is this?`
5. Send

With `^`:
1. Tap message box
2. Tap symbols (`123` button)
3. Long-press `^` or find in extended symbols (harder)
4. Type `co what is this?`
5. Send

**Winner:** `%` for mobile UX

---

## Implementation Impact

### Frontend Changes (comms-app/src/App.tsx)

**Current `@c` detection:**
```javascript
// Line 1387
if (trimmedText.toLowerCase().startsWith('@c ')) {
  const aiQuery = trimmedText.slice(3).trim() // Remove "@c " prefix
  // ...
}
```

**Updated for `%co` (recommended):**
```javascript
if (trimmedText.toLowerCase().startsWith('%co ')) {
  const aiQuery = trimmedText.slice(4).trim() // Remove "%co " prefix
  // ...
}
```

**Support for aliases (`%co`, `%ask`, etc.):**
```javascript
const aiPrefixes = ['%co ', '%ask ', '%explain ', '%summarize '];
const matchedPrefix = aiPrefixes.find(prefix =>
  trimmedText.toLowerCase().startsWith(prefix)
);

if (matchedPrefix) {
  const aiQuery = trimmedText.slice(matchedPrefix.length).trim();

  // Add context based on command type
  let systemPrompt = '';
  if (matchedPrefix === '%explain ') {
    systemPrompt = 'Provide a clear, detailed explanation of: ';
  } else if (matchedPrefix === '%summarize ') {
    systemPrompt = 'Provide a concise summary of: ';
  }

  const fullQuery = systemPrompt + aiQuery;
  await sendAIMessage(fullQuery, ...);
}
```

### Backward Compatibility

**Option 1: Hard cutover**
- Remove `@c` support immediately
- Update all docs
- Simplest implementation

**Option 2: Dual support for transition**
```javascript
const legacyPrefix = '@c ';
const newPrefix = '%co ';

if (trimmedText.toLowerCase().startsWith(newPrefix)) {
  // New way
  const aiQuery = trimmedText.slice(4).trim();
  await sendAIMessage(aiQuery, ...);
} else if (trimmedText.toLowerCase().startsWith(legacyPrefix)) {
  // Legacy way with deprecation notice
  console.warn('[@c is deprecated, use %co instead]');
  const aiQuery = trimmedText.slice(3).trim();
  await sendAIMessage(aiQuery, ...);
}
```

**Option 3: Show in-app migration hint**
```javascript
if (trimmedText.toLowerCase().startsWith('@c ')) {
  // Show one-time tooltip/banner
  if (!localStorage.getItem('seen_prefix_migration')) {
    showBanner('AI commands now use %co instead of @c');
    localStorage.setItem('seen_prefix_migration', 'true');
  }
  // Still process command
  const aiQuery = trimmedText.slice(3).trim();
  await sendAIMessage(aiQuery, ...);
}
```

---

## Final Recommendation: `%co`

**Choice:** `%` (percent sign)

**Full syntax:** `%co <query>`

**Rationale:**
1. ✅ Zero conflicts with Discord, Slack, social media mentions
2. ✅ Easy to type on mobile and desktop
3. ✅ Visually distinct in chat
4. ✅ No conflicts with your existing channel system (`#general`)
5. ✅ No conflicts with currency in CRM context (`$100k` deals)
6. ✅ Minimal technical conflicts (URL encoding is rare in chat)

**Migration plan:**
1. Implement `%co` alongside `@c` for 2 weeks
2. Add deprecation notice for `@c`
3. Update all docs/examples to use `%co`
4. Remove `@c` support after 4 weeks

**Example commands:**
```
%co what is this account about?
%co summarize the last 5 activities on this opportunity
%co explain the difference between leads and contacts
%co how much revenue did we close this month?
```

---

## Open Questions

1. **Should we support just `%co` or also aliases like `%ask`, `%explain`?**
   - Recommendation: Start with just `%co`, add aliases later based on usage

2. **Should we keep `@c` as a permanent alias or deprecate it?**
   - Recommendation: Deprecate to avoid confusion and simplify codebase

3. **Should we add autocomplete when user types `%`?**
   - Recommendation: Yes, show tooltip with available commands (`%co`, `%ask`, etc.)

4. **Should we update the `@Cohere` DM channel name to `%Cohere`?**
   - Recommendation: No, keep `@Cohere` as channel name for clarity (DM with Cohere AI)
   - Commands use `%co`, channel name stays `@Cohere`

---

## Next Steps

1. ✅ Document prefix analysis (this file)
2. ⬜ Update `RESEARCH-ai-commands.md` with `%co` decision
3. ⬜ Prototype `%co` in feature branch
4. ⬜ Test on mobile devices (iOS + Android)
5. ⬜ Test Discord/Slack integration (ensure no conflicts)
6. ⬜ Update UI/UX (help text, autocomplete, etc.)
7. ⬜ Plan migration strategy for existing `@c` users
8. ⬜ Update all documentation and examples

