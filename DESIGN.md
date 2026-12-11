# Haechi Seoul Kit

## Editorial direction

The kit reads like a friend’s note for someone arriving in Seoul. Warmth comes from concrete help, such as finding a lift or showing a hotel a sentence in Korean. The supplied illustration is the visual reference and the homepage lead image. Existing social-video keywords remain a way to find the same guides.

## Visual system

- Paper `#f8f1e6`, lighter paper `#fffaf1`, ink `#29281e`, secondary ink `#5d594b`, leaf `#40553a`, brick `#993f2c`, rule `#d9cbb6`.
- Fraunces for editorial headings and DM Sans for body and controls. Fall back to Georgia and system sans serif. Keep readable system Hangul.
- Use space in 8px steps, a 1184px maximum width, and a 720px reading column. The page owns scrolling.
- The desktop postcard pairs text and illustration. On a phone, the text comes first and the image retains its full composition.
- Reuse the paper postcard, page links with arrows, editorial index rows, quiet ruled detail sections, and copy controls. Focus is marked with a visible outline. Selected categories use a filled leaf background. Image borders stay quiet.
- Map searches distinguish named places from searches for a type of venue. On-the-ground advice says what to verify when it depends on opening times, transport service, or individual businesses.
- Keep motion limited to interaction feedback. Respect reduced motion. Main copy and guide interactions work through the static GitHub Pages site without a build step.

## Hanji and Korean craft

Warm cream pages carry a low-contrast mulberry-fiber texture. The hero mounts the original alley illustration inside a border with muted patchwork colors drawn from jogakbo. A drawn floral lattice extends from the poster edge into the page margin and reappears as a short divider on detail pages. The walk note carries a separate illustration of an open hapjukseon, a traditional Korean folding fan.

- Reference for the bamboo and hanji construction [National Folk Museum exhibition via Korea.net](https://www.korea.net/NewsFocus/Culture/view?articleId=200828)
- Reference for the patchwork composition [V&A on jogakbo](https://www.vam.ac.uk/articles/jogakbo-traditional-korean-patchwork)
- Reference for floral lattice motifs [Korean Ministry of Culture, Sports and Tourism on changho](https://www.mcst.go.kr/english/useful/month202509.jsp)
- Fan illustration prompt used with built-in ImageGen, condensed for reuse. Generate an isolated open hapjukseon with fine paired bamboo ribs, pale handmade hanji, restrained Korean ink-and-wash mountains and a tiny vermilion mark. Use a genuine transparent background and leave out props or type.

## Welcome animation

The homepage opens with a short paper-theater scene. Haechi wears the black gat, orange mane, and mustard backpack from the supplied character sheet. Haechi holds the fan closed for a beat, tilts it back, then flicks it open from the brass pin at the paw. The ribs spread in an arc to reveal the same Seoul alley used on the homepage. Haechi lowers the paw, turns right, and walks into the picture with alternating footfalls. The paper edge clips the walking layer as Haechi enters. The painting fills the screen before the guide opens.

The welcome appears once per browsing session on the homepage. Skip intro is available throughout, Escape closes the scene, and the homepage footer can replay it. Deep links and reduced-motion visitors go directly to the guide. Playback lasts just over four seconds and uses no audio.

The mascot asset was made with built-in ImageGen. The supplied model sheet guided the prompt for a single front three-quarter, full-body character with a gentle smile, unobstructed gat and an outstretched paw at chest height. The background is transparent so the unfolding fan can move independently.

The walking poses were made with built-in ImageGen using the welcome mascot and the supplied model sheet as references. The prompt asked for six full-body poses on a transparent 3-by-2 sheet with consistent scale, lighting, clothing, and materials. The poses show a lowered paw, a right-facing profile, and four rear three-quarter steps with alternating foot positions. The six poses are packed into one transparent WebP strip.
