# Fonts downloaded for the BR DAY template

The owner's design file `design-uploads/BR-DAY-CARD-DESIGN.ai` uses three
fonts (read from the file's live text spans). All three are the genuine
fonts from Google Fonts — no substitution was needed. The live site loads
the same fonts from the Google Fonts CDN (see the css2 link in
`index.html`: Great Vibes 400, Poppins 300;400;500;600); these local
copies are kept in the project as the recorded source of the exact fonts
the design uses.

| File | Font (as named in the design) | Used for | Source | Licence |
| --- | --- | --- | --- | --- |
| `GreatVibes-Regular.ttf` | Great Vibes (Regular, 400) | Name "Rubel Ahmed", message text | Google Fonts — github.com/google/fonts `ofl/greatvibes/GreatVibes-Regular.ttf` | SIL Open Font License 1.1 — free for commercial use |
| `Poppins-SemiBold.ttf` | Poppins SemiBold (600) | Calendar month name "October" | Google Fonts — fonts.gstatic.com `s/poppins/v24/pxiByp8kv8JHgFVrLEj6V1s.ttf` | SIL Open Font License 1.1 — free for commercial use |
| `Poppins-Medium.ttf` | Poppins Medium (500) | Calendar weekdays + dates | Google Fonts — fonts.gstatic.com `s/poppins/v24/pxiByp8kv8JHgFVrLGT9V1s.ttf` | SIL Open Font License 1.1 — free for commercial use |

Downloaded 2026-12-02. Weight classes verified from each file's OS/2
table (600 / 500 / 400) and full names from the name table ("Poppins
SemiBold", "Poppins Medium", "Great Vibes Regular").

# Fonts for the PDF A4 template

| File | Font | Used for | Source | Licence |
| --- | --- | --- | --- | --- |
| `Italianno-Regular.ttf` | Italianno (Regular, 400) | The name "Ohi" in the owner's PDF design `design-uploads/A4-design.pdf` | Supplied by the owner with the design (2026-12-02); identical family to Google Fonts' Italianno — PostScript name "Italianno-Regular", OS/2 weight 400, fsType 0 (no embedding restriction) verified from the file | SIL Open Font License 1.1 — free for commercial use |

The live site loads Italianno from the Google Fonts CDN (see the css2
link in `index.html`); this local copy is the owner's exact file, kept as
the recorded source. Glyph coverage verified: full Latin, digits and
common punctuation; no Bangla glyphs (the role stack falls back to the
Bengali fonts for Bangla input, like the other script stacks).

# Fonts for the birth-details leaf template

| File | Font | Used for | Source | Licence |
| --- | --- | --- | --- | --- |
| `DancingScript-Bold.ttf` | Dancing Script (Bold, 700) | The name in the owner's birth-details leaf design (photo of a printed frame, 2026-12-15) — closest Google Fonts match to the design's casual script | Google Fonts — fonts.gstatic.com `s/dancingscript/v29/If2cXTr6YS-zF4S-kcSWSVi_sxjsohD9F50Ruu7B1i0HTQ.ttf` | SIL Open Font License 1.1 — free for commercial use |
| `Quicksand-Medium.ttf` | Quicksand Medium (500) | Parents line, day/time, date, weight/height, hospital | Google Fonts — fonts.gstatic.com `s/quicksand/v37/6xK-dSZaM9iE8KbpRA_LJ3z8mH9BOJvgkM0o18E.ttf` | SIL Open Font License 1.1 — free for commercial use |
| `Quicksand-SemiBold.ttf` | Quicksand SemiBold (600) | "Say Alhamdulillah" headline | Google Fonts — fonts.gstatic.com `s/quicksand/v37/6xK-dSZaM9iE8KbpRA_LJ3z8mH9BOJvgkCEv18E.ttf` | SIL Open Font License 1.1 — free for commercial use |

Downloaded 2026-12-15. Self-hosted via @font-face in styles.css (like
Great Vibes/Poppins) so the design's fonts render even if the Google
Fonts CDN is slow or blocked; index.html also loads both families.

# Fonts for the four new designs (2026-12-15 evening)

| File | Font | Used for | Source | Licence |
| --- | --- | --- | --- | --- |
| `PlayfairDisplay-Medium.ttf` | Playfair Display Medium (500) | Date lines in the birthday balloon-cake, anniversary red-gold and nikah mehndi designs | Google Fonts — fonts.gstatic.com (playfairdisplay v40) | SIL Open Font License 1.1 — free for commercial use |
| `PlayfairDisplay-SemiBold.ttf` | Playfair Display SemiBold (600) | Name lines in the same three designs | Google Fonts — fonts.gstatic.com (playfairdisplay v40) | SIL Open Font License 1.1 — free for commercial use |

Downloaded 2026-12-15; family/weight verified from the files.
Self-hosted via @font-face in styles.css like the other design fonts.
