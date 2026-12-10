# Fact check: What does an AI Engineer do? (2026-12-04)

Every spoken or on-screen claim, its source, and what the screen shows as the receipt. Captures: `node scripts/grab_pages.mjs`
(assets/screenshots/*.png, sentence boxes in docs/grab_boxes.json, measured from the DOM).

| # | Claim (VO line) | Source | Status | On screen |
|---|---|---|---|---|
| 1 | "high-paying career opportunities mein ek role tezi se popular ho raha hai, AI ENGINEER" (h01) | LinkedIn News India, *LinkedIn Jobs on the Rise 2026: The 25 fastest-growing jobs in India*, published 8 Jan 2026 — linkedin.com/pulse/linkedin-jobs-rise-2026-25-fastest-growing-india-jrtnc. Ranking: **1 Prompt Engineer, 2 AI Engineer, 3 Software Engineer** (image alt texts on the page). "Fastest-growing roles over the past three years." | VERIFIED for "tezi se popular" (#2 fastest-growing in India). "High-paying" is the user's framing: **no salary number is said or shown** (no primary salary source fetched). | the real 25 titles of the list, then LinkedIn's own #2 AI Engineer card |
| 2 | What an AI engineer does (aieng beat) | Same page, AI Engineer entry: "Artificial intelligence engineers design, build, and deploy AI systems to train machine learning models, automate complex tasks, and integrate AI into products and services." Top skills LLM, PyTorch, Deep Learning; median 2 years prior experience; top transitions from Software Engineer, Data Scientist, Data Analyst. | VERIFIED (quoted) | capture `linkedin_ai`, ring on that sentence |
| 3 | The three layers and nine concepts (l01–l04) | @undefinedKi (Yarchi), X post 2128505981051048441, 3 Dec 2026, "AI Engineering in 9 concepts": Knowledge = context engineering, embeddings, RAG; Action = tool calling, MCP, agents; Reliability = guardrails, evals, observability. | VERIFIED (fxtwitter API JSON + X's own embed render) | post capture `x_undefinedki` + his 16 s grid video (credited) |
| 4 | "Yahi difference hai AI demo aur actual AI product mein" (l05) | Same post: "Demos stop at the first two layers. Production lives in the third." | VERIFIED (paraphrase of his line) | his line quoted on screen with handle |
| 5 | Context engineering | Anthropic Engineering, *Effective context engineering for AI agents*: "Context engineering refers to the set of strategies for curating and maintaining the optimal set of tokens…" | VERIFIED | capture `context` |
| 6 | Embeddings | OpenAI API docs, *Vector embeddings*: "An embedding is a vector (list) of floating point numbers." | VERIFIED | capture `embeddings` |
| 7 | RAG | arXiv 2005.11401, Lewis et al., *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* | VERIFIED | capture `rag` |
| 8 | Tool calling | Claude Platform Docs, *Tool use with Claude*: "Connect Claude to external tools and APIs." | VERIFIED | capture `tools` |
| 9 | MCP | modelcontextprotocol.io, *What is MCP?*: "an open-source standard for connecting AI applications to external systems" | VERIFIED | capture `mcp` |
| 10 | Agents | Anthropic Engineering, *Building effective agents*: "Agents, on the other hand, are systems where LLMs dynamically direct their own processes and tool usage…" | VERIFIED | capture `agents` |
| 11 | Guardrails | OpenAI Agents SDK docs, *Guardrails*: "Guardrails enable you to do checks and validations of user input and agent output" | VERIFIED | capture `guardrails` |
| 12 | Evals | github.com/openai/evals README: "If you are building with LLMs, creating high quality evals is one of the most impactful things you can do." | VERIFIED | capture `evals` |
| 13 | Observability | OpenTelemetry, *Observability primer*: "Observability lets you understand a system from the outside…" (the GenAI semconv page has moved) | VERIFIED | capture `observability` |
| 14 | "Python? LLM APIs? RAG? AI Agents? Deployment?" / the roadmap | Avi Chawla (@_avichawla), X post 2066427746134483112, 15 Jun 2026, *AI Engineering Learning Roadmap* (mcp.DailyDoseofDS.com): 10 stages from Coding Fundamentals (Python, Bash, Typescript, DS & Algos, Git, PyTest) → LLM APIs → LLM Augmentation → Retrieval → RAG → AI Agents → Infrastructure → Observability & Evaluation → Security → Advanced Steps. | VERIFIED (graphic from the post's own media, credited) | post capture `x_avichawla` + the graphic |
| 15 | "six months mein strong foundation" / "SIX-MONTH ROADMAP" | **Ours, not Avi Chawla's.** His roadmap has no duration. The 6 monthly milestones are Tech पे Trek's grouping of his 10 stages, labelled as our plan. The question is asked, not answered as fact. | LABELLED as our plan | "Tech पे Trek plan · based on @_avichawla's roadmap" |
| 16 | "next reel… free resources… detailed PDF guide" | A promise of our own next deliverables (roadmap reel + PDF). | OUR PROMISE — must be delivered | PDF shown as the coming guide, no fake pages |

Not claimed anywhere: salaries, "most high paying", job counts, growth percentages (LinkedIn's 51 % / 311,000 figures came from secondary coverage, not used).

## Rights
- Stock: Mixkit clips marked **Free** on their own pages (licence link `/license/#videoFree`; every clip that showed "Restricted License" was dropped). List + sha256 in assets/licensed/sources.json.
- Page captures: screenshots of public pages for commentary/education, each credited on screen with its site name.
- @undefinedKi's video and @_avichawla's roadmap graphic are **their works**, shown as credited post embeds (handle + post) — not copyright-free; ask them for a repost OK before any paid promotion.
- Logos (Python, Docker, Kubernetes…): Simple Icons (CC0 SVG paths), trademarks of their owners, used to name the technology.
