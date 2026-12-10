# Factcheck: Feed ka Muqabla (checked 2026-11-28, before any VO)

Every claim the voice or the screen makes, with the exact source line. A line not in this table does not go in the reel.

| # | Claim (where) | Source (verbatim) | Status |
|---|---|---|---|
| F1 | Twitter: Lady Gaga, 31 million followers, a tweet could take up to 5 minutes to reach them all (hook, taunt) | High Scalability, "The Architecture Twitter Uses to Deal with 150M Active Users, 300K QPS, a 22 MB/S Firehose, and Send Tweets in Under 5 Seconds" (8 Jul 2013, write-up of Raffi Krikorian's QCon SF 2012 talk "Timelines at Scale"): "it can take up to 5 minutes for a tweet to flow from Lady Gaga's fingers to her 31 million followers." ([highscalability.com](https://highscalability.com/the-architecture-twitter-uses-to-deal-with-150m-active-users/)) | ✅ (a 2012-13 figure; said as "Twitter's engineers said", never as today) |
| F2 | Twitter: 300K reads per second vs 6,000 writes per second (Bhejo verse) | Same page: "300K QPS are spent reading timelines and only 6000 requests per second are spent on writes." | ✅ |
| F3 | Push = the post is written into each follower's home timeline at write time (Bhejo verse) | Same page: "Tweets that come in are placed into a massive Redis cluster." System Design Primer (Twitter solution): "Stores the tweet in the home timeline of the user's followers in a Memory Cache." ([github.com](https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/twitter/README.md)) | ✅ |
| F4 | The hybrid: don't fan out for superstars, merge their posts in at read time; at Twitter this was a PLAN (milan) | High Scalability, "The Future": "For people like Taylor Swift don't bother with fanout anymore, instead merge in her timeline at read time." System Design Primer: "We could also avoid fanning out tweets from highly-followed users." + merge "at serve time". | ✅ (VO says "Twitter ka plan bhi yahi tha": a plan, not a claim about today) |
| F5 | Pull = fetch from everyone you follow when the feed opens; slow for a user who follows many (Bhejo's taunt) | The general fan-out-on-read pattern (System Design Primer's alternative: "search to find tweets ... merge the search results ... re-order the tweets at serve time"). "500 follows" is a hypothetical in the fable, not a statistic. | ✅ concept |
| F6 | Trade-off lines: push = fast read, costly write; pull = cheap write, slow read (taraazu) | Follows from F2-F5 (precompute at write time vs compute at read time). | ✅ concept |

| F7 | DM only: home timeline holds tweet IDs, max 800 entries; inactive users (no login in 30 days) get no fan-out | High Scalability: "start inserting the Tweet ID of the tweet into all those lists", "Your home timeline sits in a Redis cluster and has a maximum of 800 entries.", "If you are not an active user then the tweet does not go into the cache.", "Active user is someone who has logged into Twitter within 30 days." | ✅ |
| F8 | DM only: fan-out runs on queues; replies can arrive before the original, so re-order at serve time | High Scalability (captured grab hs_swift): "Queues back up all the time for high value fanouts."; "replies can arrive before the original tweet is received" (hs_qps grab). System Design Primer: "re-ordering the tweets at serve time"; "Keep only several hundred tweets for each home timeline"; rebuild inactive users' timelines "from the SQL Database" (sdp_avoid grab) | ✅ |
| F9 | DM only: DDIA chapter 1 uses Twitter's home timeline as its load example | Martin Kleppmann, Designing Data-Intensive Applications, Ch. 1 "Reliable, Scalable, and Maintainable Applications" ("Describing Load": the two timeline approaches and the hybrid) | ✅ (book; cited by chapter, no link) |

**Not claimed:** how Instagram, X or any app builds its feed today; any number beyond F1/F2; the superstar is fictional (no real person is drawn). The "Bhejo" and "Maango" parties are the fable's names for push and pull.

## v4 lyrics (2026-11-29): where each fact is sung
- **F2:** verse A (Bhejo, sung): "Twitter pe har second teen lakh reads, aur writes sirf chhah hazaar".
- **F1:** verse A2 (Maango, sung): "Lady Gaga ke 31 million, ek tweet ko 5 minute tak" ("up to 5 minutes", 31 million followers). "thandi ho gayi chai" is a comic flourish, not a claim.
- **F4:** spoken aside (Amogh, v3 take): "Twitter ka plan bhi bilkul yahi tha!" (a plan, not a claim about today).
- **F3/F5/F6:** the choruses, verse B, verse B2 and the bridge (concepts). "500 follows" is a hypothetical.
- **The board** shows the real High Scalability lines (hs_qps, hs_gaga, hs_swift) and no number that isn't on the page.
