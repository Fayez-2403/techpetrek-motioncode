# Standards check: shaft-coupling script table values

Checked against public web pages on 2026-12-08 (WebSearch + WebFetch, about 13 fetches). No downloaded code was run.
PDFs were read as text only. All times are UTC and approximate, because the checks were done in one ~15-minute session.

| # | Value we use | What the source says (verbatim excerpt) | Source URL | Access time UTC | Result |
|---|---|---|---|---|---|
| 1a | ISO 286-2 H7, over 18 to 30 mm: 0 / +21 µm | Header "Nominal size (mm) \| H6 \| H7 \| H8 \| H9", row "Above 18 to 30 \| +13 / 0 \| +21 / 0 \| +33 / 0 \| +52 / 0" (the cells print no unit; the article's text treats them as µm) | https://www.wevolver.com/article/h7-tolerance-explained-iso-286-hole-tolerance-charts | 2026-12-08 14:47 | MATCH |
| 1b | ISO 286-2 H7, over 30 to 50 mm: 0 / +25 µm | Row "Above 30 to 50 \| +16 / 0 \| +25 / 0 \| +39 / 0 \| +62 / 0" (same table). This agrees with the Roymech worked example (40 H7 = 40.000 to 40.025), seen in search results only, not fetched. | https://www.wevolver.com/article/h7-tolerance-explained-iso-286-hole-tolerance-charts | 2026-12-08 14:47 | MATCH |
| 2a | DIN 6885-1, shaft over 17 to 22 mm: b x h = 6 x 6, t1 = 3.5, t2 = 2.8 | Rows "key width b … 6", "key heigth h [sic] … 6", "depth t1 … 3.5", "groove depth t2 … 2.8" in the column for d1 over 17 to 22 | https://fasten.it/en/norms/norm/din_6885-1 | 2026-12-08 14:46 | MATCH |
| 2b | DIN 6885-1, shaft over 22 to 30 mm: 8 x 7, t1 = 4.0, t2 = 3.3 | Same rows, column for d1 over 22 to 30: "8", "7", "4", "3.3" | https://fasten.it/en/norms/norm/din_6885-1 | 2026-12-08 14:46 | MATCH |
| 3a | ISO 273 M6: medium 6.6 (fine 6.4, coarse 7) | "Metric Series Clearance Holes (ISO 273)" … "Close Fit (H12) Normal Fit (H13) Loose Fit (H14)" … "M6 6.0 6.4 0.252 6.6 0.260 7.0 0.276" | https://www.albanycountyfasteners.com/media/6b/b8/g0/1764944339/clearance-hole-chart.pdf | 2026-12-08 14:50 | MATCH |
| 3b | ISO 273 M8: medium 9.0 (fine 8.4, coarse 10) | "M8 8.0 8.4 0.331 9.0 0.354 10.0 0.394" | https://www.albanycountyfasteners.com/media/6b/b8/g0/1764944339/clearance-hole-chart.pdf | 2026-12-08 14:50 | MATCH |
| 4a | ISO 4017 M6: k = 4, s = 10 | ISO 4017:2014 Table 1 "Preferred threads": "k nom. … 4" and "s nom. = max. … 10" (M6 column; Product grade A k max 4,15 / min 3,85; s min 9,78) | https://cdn.standards.iteh.ai/samples/63206/dd63a69c4be3432aac1914bccda73b2c/ISO-4017-2014.pdf | 2026-12-08 14:55 | MATCH |
| 4b | ISO 4017 M8: k = 5.3, s = 13 | "Table 1: Dimensions & Tolerances according to ISO 4017 (Preferred Threads)" … M8 column: "k nom 5.3" (grade A max 5.45 / min 5.15), "s nom=max 13" (grade A min 12.73); M10 column: "k nom 6.4", "s nom=max 16" | https://westfieldfasteners.co.uk/Standards/ScrewBolt-HexHd4017-M-THRfull.pdf | 2026-12-08 14:59 | MATCH |
| 5a | ISO 4032 M6: m = 5.2 | ISO 4032:2023 "Table 1 — Dimensions for nuts M5 to M16 (product grade A)": "m max. … 5,20", "min. … 4,90"; "s nom. = max. … 10,00" (M6 column) | https://cdn.standards.iteh.ai/samples/75016/5b1f83bd2dc44fc199973e9957a75086/ISO-4032-2023.pdf | 2026-12-08 14:55 | MATCH |
| 5b | ISO 4032 M8: m = 6.8 | Same table, M8 column: "m max. … 6,80", "min. … 6,44"; "s nom. = max. … 13,00" | https://cdn.standards.iteh.ai/samples/75016/5b1f83bd2dc44fc199973e9957a75086/ISO-4032-2023.pdf | 2026-12-08 14:55 | MATCH |

## Notes and differences between sources

- **The table values are tolerance limits.** In ISO 4032, m = 5.2 / 6.8 are the *maximum* nut heights (min 4.90 / 6.44). In ISO 4017, k = 4 / 5.3 are *nominal* head heights. For a CAD model the nominal or max value is the usual choice, so our numbers are fine.
- **ISO and DIN differ for the larger sizes.** Westfield: "This newer standard ISO 4017 specifies differences in head dimensions for M10, M12, M14 and M22 thread diameters over the older DIN 933 standard." The ISO 4017 table gives M10 s = 16 (DIN 933: 17). M6 and M8 are the same in ISO and DIN (s = 10 / 13), so our values are safe under both. If the script adds M10 or M12, use s = 16 / 18 (ISO), not 17 / 19 (DIN).
- **ISO 4032 nut heights also differ from DIN 934.** DIN 934 uses m = 0.8d (M6 = 5, M8 = 6.5). ISO 4032 uses 5.2 / 6.8, which is what we use. This DIN figure comes from memory and was not fetched.
- **ISO 273 naming.** The Albany chart calls the series "Close / Normal / Loose Fit (H12 / H13 / H14)". These map to ISO 273 fine / medium / coarse. The ISO 273 preview at webstore.ansi.org returned 403, so the standard's own text was not seen.
- **DIN 6885-1 status.** fasten.it labels the page's edition as withdrawn, and DIN lists 2021-11 as the current edition. The key and keyway sizes for these shaft ranges have been the same for decades, but the official 2021 table was not seen. fasten.it shows the table as flat columns, so each value was matched to its shaft range by its position in the column.
- **ISO 286-2.** Wevolver is a secondary source, and the standard itself (ISO 286-2:2010) was not fetched. The cadforum.cz tolerance page returned 404.
- **Pages that failed:** engineersedge.com (403), boellhoff.com ISO 4032 PDF (403), webstore.ansi.org ISO 273 preview (403), cadforum.cz (404).
