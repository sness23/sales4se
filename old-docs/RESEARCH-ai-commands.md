# RESEARCH: AI Commands Expansion

**Status:** Planning → **UPDATED: See PREFIX DECISION below**
**Date:** 2025-10-27
**Objective:** ~~Expand from `@c` AI prefix to `.co` command pattern~~ → **Replace `@c` with `%co` to avoid conflicts**

## ⚠️ PREFIX DECISION UPDATE

**Original proposal:** Use `.co` to align with shell commands (`.ls`, `.pwd`)

**New decision:** Use `%co` instead of `@c` or `.co`

**Rationale:**
1. **`@c` conflicts** with Discord mentions, Slack mentions, email addresses, social handles
2. **`.co` muddles Unix command world** - don't want to mix AI commands with shell commands
3. **`%` has minimal conflicts** - see detailed analysis in `docs/RESEARCH-prefix-characters.md`

**Full analysis:** See `docs/RESEARCH-prefix-characters.md` for comprehensive comparison of `%`, `+`, `-`, `*`, `&`, `^`, `$`, `#`

**Winner:** `%co <query>` (percent sign prefix)

---

## Legacy Documentation (`.co` proposal)

*The following sections describe the original `.co` proposal. This has been superseded by the `%co` decision above, but is kept for reference.*

## Current State

### Existing Command Patterns

The comms-app currently has **two distinct command patterns**:

1. **Shell Commands** (`.` prefix)
   - Pattern: `.{command} {args}`
   - Example: `.ls -la`, `.pwd`, `.help`
   - Implementation: comms-app/src/App.tsx:1203-1289
   - API Endpoint: `POST /api/command/execute` (src/api.ts:2588)
   - Whitelisted commands: `ls`, `pwd`, `date`, `whoami`, `tree`, `cd`, `cat`, `help`, `history`, `h`
   - Response: Command output displayed as system message from "Shell"

2. **AI Chat** (`@c` prefix)
   - Pattern: `@c {query}`
   - Example: `@c what is this account about?`
   - Implementation: comms-app/src/App.tsx:1387 (channels), 2109 (objects)
   - Hook: comms-app/src/hooks/useAIChat.ts
   - API Endpoint: `POST /api/ai/chat` (src/api.ts, needs verification)
   - Features:
     - Streaming responses via SSE
     - Context-aware (includes chat history)
     - Token usage tracking
     - Works in both channel and object contexts

### Key Differences Between Contexts

**Channel Mode:**
- Uses channel messages as context
- Saves user's `@c` message to channel history
- AI response saved as separate message from "Cohere"

**Object Mode:**
- Uses entity markdown + event history as context
- Entity-aware AI assistance
- Saves messages to entity's event stream

## Proposed Change: `@c` → `.co`

### Motivation

1. **Consistency**: Both AI and shell commands would use the `.` prefix
2. **Discoverability**: Users typing `.help` could see all available `.{command}` options
3. **Extensibility**: Easy to add more AI command variants (`.co`, `.ask`, `.explain`, etc.)
4. **Memorability**: `.co` is short for "Cohere" (the AI provider)

### Proposed Syntax

```
.co {query}         # Send query to Cohere AI
.co what is this    # Example usage
```

## Potential Issues & Edge Cases

### 1. **Conflict with Shell Command Namespace**

**Issue:** The `.` prefix is already reserved for shell commands with whitelist validation.

**Current shell command flow:**
```javascript
if (trimmedText.startsWith('.')) {
  const command = trimmedText.slice(1).trim() // Remove "." prefix
  // Check if command is in allowedCommands array
  // Execute via /api/command/execute
}
```

**Conflict scenario:**
- What if someone types `.cat file.txt` (shell command)?
- vs `.co what is the latest activity?` (AI command)?
- Both start with `.` but need different handling

**Solutions:**

**Option A: Extend allowedCommands whitelist**
```javascript
const shellCommands = ['ls', 'pwd', 'date', 'whoami', 'tree', 'cd', 'cat', 'help', 'history', 'h'];
const aiCommands = ['co', 'ask', 'explain'];

if (trimmedText.startsWith('.')) {
  const parts = trimmedText.slice(1).trim().split(' ');
  const baseCommand = parts[0];

  if (aiCommands.includes(baseCommand)) {
    // Handle AI command
    const query = parts.slice(1).join(' ');
    // Route to AI API
  } else if (shellCommands.includes(baseCommand)) {
    // Handle shell command
  } else {
    // Unknown command
  }
}
```

**Option B: Reserve prefix `.co` as special case**
```javascript
if (trimmedText.startsWith('.co ')) {
  // Handle AI command
  const query = trimmedText.slice(4).trim(); // Remove ".co "
  // Route to AI API
} else if (trimmedText.startsWith('.')) {
  // Handle shell command
  // Existing logic
}
```

**Recommendation:** Option B is cleaner and avoids namespace collision. Future AI commands can use similar pattern (`.ask`, `.explain`, etc.).

### 2. **Argument Parsing Ambiguity**

**Issue:** What if the query contains periods or special characters?

**Examples:**
```
.co explain this file: /path/to/file.txt
.co what is the URL? https://example.com
.co calculate 3.14 * 2.71
```

**Current behavior:**
- Shell commands split on spaces: `command.split(' ')`
- AI queries just slice off the prefix: `trimmedText.slice(3).trim()`

**Solution:** AI command should take everything after `.co ` as a single query string (like current `@c` behavior). No special parsing needed.

### 3. **Backward Compatibility with `@c`**

**Issue:** Should we keep `@c` working for existing users?

**Options:**
- **Deprecate `@c`**: Force migration to `.co`
- **Support both**: Keep both patterns working
- **Transition period**: Show deprecation warning for `@c`

**Example transition:**
```javascript
if (trimmedText.startsWith('@c ')) {
  // Show deprecation notice once per session
  if (!hasShownDeprecationNotice) {
    console.warn('@c is deprecated, use .co instead');
    setHasShownDeprecationNotice(true);
  }
  // Still process the command
}
```

**Recommendation:** Support both for 1-2 releases, then deprecate `@c`. Add a `.help` entry explaining the change.

### 4. **Help System Integration**

**Issue:** How do users discover `.co` command?

**Current `.help` output:**
```
Available commands: ls, pwd, date, whoami, tree, cd, cat, help, history
```

**Proposed enhancement:**
```
Shell Commands:
  ls, pwd, date, whoami, tree, cd, cat, help, history

AI Commands:
  .co <query>     Ask Cohere AI a question
  .ask <query>    (alias for .co)
  .explain <file> Explain a file or concept

Examples:
  .co what is this account about?
  .ls -la
  .pwd
```

**Implementation:**
- Update API endpoint `/api/command/execute` help handler (src/api.ts:2613-2630)
- Add AI commands section to help text
- Include examples of both shell and AI usage

### 5. **Command Aliases and Variants**

**Issue:** Should we support multiple AI command names?

**Proposed aliases:**
```
.co <query>       # Primary: Cohere
.ask <query>      # Alias: more intuitive
.ai <query>       # Alias: generic
.explain <topic>  # Specialized: request explanation
.summarize <text> # Specialized: request summary
```

**Benefits:**
- `.ask` is more intuitive for new users
- `.explain` and `.summarize` set context/tone for the AI
- Extensible for future specialized commands

**Implementation:**
```javascript
const aiCommandMap = {
  'co': { handler: sendAIMessage, systemPrompt: null },
  'ask': { handler: sendAIMessage, systemPrompt: null },
  'ai': { handler: sendAIMessage, systemPrompt: null },
  'explain': {
    handler: sendAIMessage,
    systemPrompt: 'Provide a clear, detailed explanation of:'
  },
  'summarize': {
    handler: sendAIMessage,
    systemPrompt: 'Provide a concise summary of:'
  },
};

if (trimmedText.startsWith('.')) {
  const parts = trimmedText.slice(1).trim().split(' ');
  const baseCommand = parts[0];

  if (aiCommandMap[baseCommand]) {
    const query = parts.slice(1).join(' ');
    const { handler, systemPrompt } = aiCommandMap[baseCommand];
    const fullQuery = systemPrompt ? `${systemPrompt} ${query}` : query;
    await handler(fullQuery, ...);
  }
}
```

### 6. **Visual Feedback Differences**

**Issue:** How to distinguish AI responses from shell output?

**Current behavior:**
- Shell commands: Display as `$ command\noutput` from author "Shell"
- AI responses: Display as streaming markdown from author "Cohere"

**Proposed:**
```
User: .co what is this account?
[Streaming AI response with "..." indicator]
Cohere: [Full markdown response with token count]

vs.

User: .ls -la
Shell: $ ls -la
       [command output]
```

**Consistency:** Keep existing visual patterns, just change the trigger from `@c` to `.co`.

### 7. **Error Handling**

**Issue:** What happens when `.co` is used without a query?

**Examples:**
```
.co          # Empty query
.co          # Just whitespace
.            # Just period
```

**Proposed validation:**
```javascript
if (trimmedText === '.co' || trimmedText === '.co ') {
  // Show inline help
  displaySystemMessage('Usage: .co <query>\nExample: .co what is this account about?');
  return;
}
```

**Shell command equivalent:**
```javascript
if (!command) return; // Already handled in current code (App.tsx:1205)
```

### 8. **Context Preservation**

**Issue:** Different contexts (channel vs object) need different context handling.

**Current `@c` behavior:**

**Channel context:**
```javascript
const history = channelMessages.map(msg => ({...}));
await sendAIMessage(aiQuery, history, ...);
```

**Object context:**
```javascript
let contextMessages = [];
if (entityMarkdown) {
  contextMessages.push({ text: `[Entity Information]\n\n${entityMarkdown}`, ... });
}
// Add recent user/AI messages from events
await sendAIMessage(aiQuery, contextMessages, ...);
```

**Proposed:** No change needed - `.co` should behave identically to `@c` in terms of context handling.

### 9. **Multi-line Queries**

**Issue:** How to handle multi-line AI queries?

**Current behavior:**
- `Enter` sends the message
- `Shift+Enter` creates new line

**Example:**
```
.co analyze this data:
- Revenue: $100k
- Growth: 25%
- Churn: 5%
```

**Solution:** Works automatically with existing `Shift+Enter` behavior. The entire textarea value (including newlines) is sent when user presses `Enter`.

### 10. **Security Considerations**

**Issue:** AI commands execute on backend with user context - what are the risks?

**Current shell command security:**
- Whitelist-based (only safe read-only commands)
- Executes in vault directory only
- No ability to modify files or execute arbitrary code

**AI command security:**
- Sends user query to Cohere API
- Includes channel/entity context (could contain sensitive data)
- AI response is saved to database
- No execution of code, just text generation

**Potential risks:**
1. **Prompt injection**: User could craft queries to manipulate AI behavior
2. **Context leakage**: AI might reveal sensitive entity data if prompted
3. **Token costs**: Unlimited queries could incur API costs
4. **Rate limiting**: Need to prevent abuse

**Proposed mitigations:**
1. Rate limiting per user/session (e.g., 10 queries per minute)
2. Input length limits (e.g., 4000 chars max)
3. Content filtering on AI responses (strip credentials, tokens, etc.)
4. Audit logging of all AI queries

### 11. **Performance Impact**

**Issue:** AI queries are slower than shell commands due to streaming.

**Current metrics:**
- Shell commands: ~50-200ms response time
- AI streaming: 2-5 seconds for full response

**User experience:**
- Shell commands: Instant feedback
- AI commands: Progressive streaming with loading indicator

**Proposed:** No change needed - existing streaming UX is good. Consider adding:
- Estimated time indicator ("This may take a few seconds...")
- Cancel button for long-running AI queries
- Caching for repeated identical queries

### 12. **Mobile/Touch Considerations**

**Issue:** Typing `.co` on mobile keyboards may be cumbersome.

**Potential issues:**
- Period key requires keyboard switch on mobile
- Autocorrect might interfere (`. co` → `. Co`)
- Small keyboards make typos more likely

**Proposed solutions:**
1. Add UI button/shortcut for "Ask AI" that prefills `.co `
2. Autocomplete for `.co` when user types `.c`
3. Consider alternative trigger on mobile (button-based?)

### 13. **Command History Navigation**

**Issue:** Should AI commands appear in shell command history?

**Current behavior:**
- Shell commands saved to `commandHistory` array
- Accessible via `.history` or `.h`

**Example history:**
```
.pwd
.ls -la
.cd accounts
.cat acme-corp.md
```

**Proposed:** Keep separate histories:
- Shell history: `.history` or `.h`
- AI history: `.ai-history` or navigation via Arrow Up/Down in chat

**Alternative:** Unified history with type indicators:
```
[shell] .pwd
[ai] .co what is this?
[shell] .ls -la
[ai] .explain revenue trends
```

### 14. **Extensibility for Future AI Providers**

**Issue:** What if we want to support multiple AI providers?

**Examples:**
```
.co <query>       # Cohere
.gpt <query>      # OpenAI GPT
.claude <query>   # Anthropic Claude
.gemini <query>   # Google Gemini
```

**Proposed architecture:**
```javascript
const aiProviders = {
  'co': { provider: 'cohere', endpoint: '/api/ai/chat' },
  'gpt': { provider: 'openai', endpoint: '/api/ai/gpt' },
  'claude': { provider: 'anthropic', endpoint: '/api/ai/claude' },
};
```

**Backend configuration:**
- Each provider has its own API endpoint
- Shared interface for streaming responses
- Provider-specific authentication/rate limits

## Implementation Checklist

### Frontend Changes (comms-app)

- [ ] Update command parsing in `App.tsx` to detect `.co` prefix
- [ ] Add AI command whitelist: `['co', 'ask', 'explain', 'summarize']`
- [ ] Refactor command routing to handle both shell and AI commands
- [ ] Add deprecation warning for `@c` usage (Phase 1)
- [ ] Update UI to show AI commands in help text
- [ ] Add autocomplete for `.co` when typing `.c`
- [ ] Test multi-line queries with `.co`
- [ ] Test context preservation in channel vs object modes

### Backend Changes (src/api.ts)

- [ ] Update `/api/command/execute` to recognize AI commands
- [ ] Or create new endpoint `/api/ai/command` for `.co` routing
- [ ] Update help text to include AI commands section
- [ ] Add rate limiting for AI queries (10/min per user)
- [ ] Add input validation (max 4000 chars)
- [ ] Add audit logging for AI command usage
- [ ] Add command history endpoint for `.history`

### Documentation Updates

- [ ] Update `comms-app/CLAUDE.md` with `.co` command syntax
- [ ] Update main `CLAUDE.md` with AI command patterns
- [ ] Add examples to README showing `.co` usage
- [ ] Document command aliases and their purposes
- [ ] Create user guide for AI commands vs shell commands

### Testing

- [ ] Unit tests for command parsing logic
- [ ] Integration tests for `.co` → AI API flow
- [ ] E2E tests for UI interaction (Playwright)
- [ ] Test error handling (empty query, invalid syntax)
- [ ] Test context handling (channel vs object)
- [ ] Test backward compatibility with `@c`
- [ ] Performance testing (streaming latency)

### Rollout Plan

**Phase 1: Soft Launch (1-2 weeks)**
- Deploy `.co` alongside `@c`
- Add deprecation notice for `@c`
- Monitor usage metrics
- Gather user feedback

**Phase 2: Migration (2-4 weeks)**
- Promote `.co` as primary method in docs
- Show in-app hints to migrate from `@c`
- Add `.co` autocomplete

**Phase 3: Deprecation (4-8 weeks)**
- Remove `@c` support (or make it alias to `.co`)
- Update all examples/docs to use `.co`
- Final announcement

## Open Questions

1. **Should we remove `@c` entirely or keep it as an alias?**
   - Pro keeping: Less breaking change for users
   - Pro removing: Cleaner codebase, single pattern

2. **Should AI commands route through `/api/command/execute` or separate endpoint?**
   - Same endpoint: Unified command routing
   - Separate endpoint: Clear separation of concerns

3. **What other AI command variants would be useful?**
   - `.explain`, `.summarize`, `.translate`, `.code`, etc.

4. **Should we implement command history for AI queries?**
   - Useful for re-running queries
   - Privacy concern if history is shared across sessions

5. **Mobile UI: Should we add a dedicated "Ask AI" button?**
   - Easier than typing `.co` on mobile
   - But adds UI complexity

## Recommended Next Steps

1. **Prototype Option B** (special case `.co` prefix) in a feature branch
2. **Test with real queries** in both channel and object contexts
3. **Update `.help` command** to show AI commands
4. **Gather feedback** from early users
5. **Refine based on edge cases** discovered during testing

## References

- Current `@c` implementation: comms-app/src/App.tsx:1387, 2109
- Shell command handler: comms-app/src/App.tsx:1203-1289
- AI chat hook: comms-app/src/hooks/useAIChat.ts
- Backend command API: src/api.ts:2588-2640
- Backend AI chat API: src/api.ts (needs reference)
