<%*
// Folder template for content/stories/.
//   stories/<One-shot>.md          -> story frontmatter
//   stories/<Series>/index.md      -> story frontmatter (the series landing page)
//   stories/<Series>/<anything>.md -> a chapter: hands off to tpl-chapter
const parts = tp.file.path(true).split("/");
const depth = parts.length - parts.indexOf("stories") - 1; // 1 = stories/X.md, 2 = stories/Series/X.md
const isChapter = parts.includes("stories") && depth >= 2 && tp.file.title !== "index";

if (isChapter) {
  tR += await tp.file.include("[[tpl-chapter]]");
} else {
  tR += `---
title: "${tp.file.title}"
date: ${tp.date.now("YYYY-MM-DD")}
description: "One- or two-sentence summary shown on the story page."
fandom: Original
rating: General
status: Ongoing
tags:
  - stories
publish: false
---

`;
}
-%>
