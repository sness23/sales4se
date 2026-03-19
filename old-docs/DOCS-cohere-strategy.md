Great question. Short answer: don’t cram everything in—be deliberate. Here’s a practical playbook for “smart on a budget” with Cohere.

# How much context to send (rule-of-thumb)

* **System prompt:** 150–400 tokens (who the model is + guardrails).
* **Task instructions:** 50–150 tokens (what to do right now).
* **Conversation recap / memory:** ≤200 tokens (tight bullet recap instead of the whole thread).
* **Retrieved context (docs):** **900–2,000 tokens total** → usually **3–5 chunks × 300–500 tokens** each, ordered by relevance with one-line source titles above each chunk.
* **Few-shot examples:** Only when they measurably help. Prefer **1–2 tiny exemplars (≤150 tokens each)** or a distilled rubric.

Target **~2–4K input tokens** per call for most tasks. Only go long (10k–20k) for whole-document summarize/QA jobs.

# Why this balances cost & quality

* Cohere **Command R (08-2024)** has **128k context** but you pay per token; prices listed as **$0.15/M input** and **$0.6/M output** tokens. ([Cohere Documentation][1])
* If you need more horsepower, **Command R+ (08-2024)** also supports 128k context, but costs more (docs & pricing pages show R+ ≈ **$2.5/M in, $10/M out** in late-2024/2025 updates). ([Cohere][2])

### What that costs in practice

* Typical call (≈6k in, 800 out) on Command R: **~$0.00138**; on R+: **~$0.023**.
* Long read (20k in, 1k out) on Command R: **~$0.0036**; on R+: **~$0.060**. (Math based on the prices above.)

# Retrieval setup (so you send less but the *right* stuff)

1. **Embed + index your corpus.** Cohere v3 embeddings are cheap (commonly quoted around **$0.10/M tokens**); do this once, not per request. ([Apideck][3])
2. **Search → rerank → top-K.** Use your fast vector search to get 50–200 candidates, then **Cohere Rerank** to pick the best **3–5**; rerank is typically priced **per query** (e.g., ~$2/1k searches). ([Apideck][3])
3. **Chunking.** Aim for **300–500 token chunks** (natural boundaries: section/heading).
4. **De-dupe & compress.** If two chunks overlap, merge and **TL;DR** them before sending.
5. **Label context.** Prepend each chunk with a **one-line title + source id** so the model can cite/ground.

# Prompt pattern that works

* **System:** role + priorities + output format (JSON/markdown/schema).
* **Brief recap:** one paragraph bullets of what’s already known.
* **Task:** explicit instructions & success criteria.
* **Tools/context:** the **3–5** reranked snippets (each ≤ ~400–500 tokens).
* **Guardrails:** “Answer only from context. If missing, say what to retrieve next.”

# Keep recurring costs down

* **Prompt caching for static headers.** If you host via Bedrock, enable *prompt caching* so the big, unchanging system preamble isn’t re-billed every call. ([AWS Documentation][4])
* **Session memory ≠ long transcripts.** Store a compact state (facts/decisions) and re-inject **only** that.
* **Compress examples.** Replace long few-shots with a rubric or micro-shots.
* **Iterative RAG.** For tough tasks, do: *draft → find gaps → retrieve only what’s missing → refine.*
* **Guard max tokens.** Set hard caps on input/output; truncate low-ranked context first.

# Pick the model per task

* **Command R (08-2024)** for most retrieval + structured outputs at very low cost. ([Cohere Documentation][1])
* **Command R+ (08-2024)** only when you really need its extra reasoning/faithfulness on messy, multi-hop tasks. ([Oracle Docs][5])

# A tiny budgeting template

* Daily calls: 1,000
* Avg payload: 3k in / 600 out
* **Command R** monthly ≈ (1,000 × 30) × [(3k/1M×$0.15) + (0.6k/1M×$0.6)]
  → ≈ 30,000 × [(0.00045) + (0.00036)] = 30,000 × 0.00081 ≈ **$24.30/mo**
  Scale that linearly for traffic.

---

If you want, I can sketch a minimal RAG pipeline (embed → search → rerank → pack-context) with token counters and auto-caps you can drop into your stack.

[1]: https://docs.cohere.com/docs/command-r?utm_source=chatgpt.com "Cohere's Command R Model"
[2]: https://cohere.com/pricing?utm_source=chatgpt.com "Pricing | Secure and Scalable Enterprise AI"
[3]: https://www.apideck.com/blog/how-t--get-your-cohere-api-key?utm_source=chatgpt.com "How to Get Your Cohere API Key"
[4]: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html?utm_source=chatgpt.com "Prompt caching for faster model inference - Amazon Bedrock"
[5]: https://docs.oracle.com/en-us/iaas/Content/generative-ai/cohere-command-r-plus-08-2024.htm?utm_source=chatgpt.com "Cohere Command R+ (08-2024)"

