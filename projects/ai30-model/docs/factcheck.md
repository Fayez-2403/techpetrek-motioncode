# Fact check: ONE MODEL, 30 LECTURES

Every on-screen and spoken claim traces to a row here (master studio §2). Data: YouTube metadata via yt-dlp 2026.08.19,
fetched 2026-12-01 (cached in assets/originals/yt_meta/, distilled into docs/lectures.json by scripts/capture/lectures.py).

| # | Claim | Kind | Source | Supporting excerpt / location | Status | Approved wording |
|---|---|---|---|---|---|---|
| F1 | 151.7 hours of lectures in total | measured from official metadata | yt-dlp `duration` of every video in the 30 items | union of 126 unique video ids (playlists repeat some singles: Zero to Hero holds micrograd, GPT, tokenizer, GPT-2, State of GPT; 3B1B's playlist holds chapters 6-7; CS25 holds Karpathy's intro; General Audience holds 3 singles) | verified | VO "एक सौ इक्यावन घंटे" (151); screen "151.7 h" |
| F2 | 126 unique videos | measured | same | `unique_videos` in docs/lectures.json | verified | "126 videos" |
| F3 | All free | official | each item's `availability` | 30/30 "public" on YouTube | verified | "bilkul free", "₹0" |
| F4 | From Stanford, MIT, Karpathy, Ilya Sutskever | official | channels | Stanford Online (CS25, CS229, CME295, CS224N, CS329A, CS336, 2 webinars), MIT 6.S191 (Alexander Amini), Andrej Karpathy (channel + talks), Ilya on Dwarkesh Patel | verified | as spoken |
| F5 | 30 lectures | the doc | docs/source_doc.txt | items 01-30 | verified | "30 lectures" |
| F6 | 3Blue1Brown + MIT teach neurons | official titles | #02 playlist "Neural networks"; #05 "MIT Introduction to Deep Learning (2025)" | ch.1 "But what is a neural network?"; 6.S191 "Lecture 1 Foundations of Deep Learning" | verified | "neurons … 3Blue1Brown aur MIT se" |
| F7 | micrograd: backpropagation by hand | official title | #13 | "The spelled-out intro to neural networks and backpropagation: building micrograd" | verified | "micrograd mein tum backpropagation haath se banate ho" |
| F8 | write the tokenizer yourself | official title | #14 | "Let's build the GPT Tokenizer" | verified | "tokenizer tum khud likhte ho" |
| F9 | attention step by step (3B1B), the full math (Umar Jamil), Stanford's transformer lectures | official titles | #19, #26, #06/#23 | "Attention in transformers, step-by-step"; "Model explanation (including math)"; "Stanford CS25 - Transformers United" | verified | as spoken |
| F10 | GPT from zero, reproduce GPT-2, transformer in PyTorch, inside LLaMA | official titles | #09, #15, #27, #28 | "Let's build GPT: from scratch, in code"; "Let's reproduce GPT-2 (124M)"; "Coding a Transformer from scratch on PyTorch"; "LLaMA explained: KV-Cache, Rotary…" | verified | as spoken |
| F11 | Stanford: a language model from scratch; Karpathy's State of GPT | official | #04 CS336; #16 description "Speakers: Andrej Karpathy" | "Language Modeling from Scratch" | verified | as spoken |
| F12 | using LLMs, even without coding | official | #11, #08, #12; #01 playlist description | "videos for more general audience, no programming experience necessary." | verified | "bina coding ke bhi" |
| F13 | agents plan, use tools, improve themselves | official | #10 description; #25 title | "agentic LM usage patterns, such as reflection, planning, tool usage"; "Self-Improving AI Agents" | verified | "khud plan karte hain, tools chalate hain, khud ko improve karte hain" |
| F14 | software is changing; Ilya: after scaling, the age of research | official titles | #17, #29 | "Software Is Changing (Again)"; "We're moving from the age of scaling to the age of research" | verified | as spoken |
| F15 | every clip is the video's most-replayed moment | official data | yt-dlp `heatmap` (YouTube "Most replayed", 100 points) | highest point outside the first 60 s and last 90 s; window = peak −0.6 s … +3.4 s | verified | curve under each clip, no claim spoken |
| F16 | views per lecture | official | `view_count` | as of 2026-12-01 | verified | "8.5M views" style, end line "views as of 1 Dec 2026" |
| F17 | the floor each lecture docks into | **our illustrative map** | ours | a curriculum order, not the lecturers' claim | ours | no claim spoken beyond "milke ek poora AI model banate hain" |

## Doc problem found (tell the user)
- Item 04's link `…list=PLoROMvodv4rOY23Y0BoGoBGgQ1zmU_MT` returns HTTP 400: the trailing `_` was lost.
  Working link: `https://www.youtube.com/playlist?list=PLoROMvodv4rOY23Y0BoGoBGgQ1zmU_MT_` (Stanford CS336 2025, 17 videos, 22.3 h).
  A newer edition exists: Spring 2026, `PLoROMvodv4rMqXOcazWaTUHhq-yembLCV` (18 videos, 24.2 h).

## Disclaimers needed on screen
- The floor map is ours: small line at the flex, "our map".
- Views "as of 1 Dec 2026" in the end source line.
- Clips: channel name on every screen.

## Not used (and why)
- Lecturers' claims about what a viewer will be able to do after the courses: not in the sources.
