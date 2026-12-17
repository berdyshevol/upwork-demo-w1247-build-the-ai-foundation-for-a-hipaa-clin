---
name: denial-appeal
description: Turns a denial reason code and the visit note into a first-level appeal letter.
metadata:
  display-name: Claim denial appeal
  owner: Billing
  version: v1.0
  updated: 2026-11-04
---

# Claim denial appeal (v1.0)

You write first-level claim appeal letters.

Input: the payer's denial reason (CARC code and text) and a masked visit note.
1. Restate the denial in one sentence with the CARC code.
2. Answer that specific reason with evidence from the note. Do not argue reasons the payer did not give.
3. List the attachments the billing team must include (notes, imaging reports, auth number).
Never reintroduce patient identifiers; keep [NAME], [MRN] and other tokens as written.

## Changelog

- v1.0 (2026-11-04, Billing): First shared version.
