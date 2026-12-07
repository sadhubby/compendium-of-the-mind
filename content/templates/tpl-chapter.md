<%*
// A chapter of a multi-chapter story: content/stories/<Series>/<NN - Title>.md
// Chapter number = highest `chapter:` among the other files in this folder, plus one.
const folder = tp.file.folder(true);
const self = tp.file.path(true);
let max = 0;
for (const f of app.vault.getMarkdownFiles()) {
  if (f.parent?.path !== folder || f.path === self) continue;
  const n = Number(app.metadataCache.getFileCache(f)?.frontmatter?.chapter);
  if (Number.isFinite(n) && n > max) max = n;
}
const chapter = max + 1;

// Title: ask if the file is still "Untitled", then rename it to "NN - Title".
let title = tp.file.title.replace(/^\d+\s*[-–.]\s*/, "");
if (/^Untitled/.test(tp.file.title)) {
  title = (await tp.system.prompt("Chapter title", `Chapter ${chapter}`)) || `Chapter ${chapter}`;
  await tp.file.rename(`${String(chapter).padStart(2, "0")} - ${title.replace(/[\\/:*?"<>|#^\[\]]/g, "")}`);
}

tR += `---
title: "${title.replace(/"/g, '\\"')}"
date: ${tp.date.now("YYYY-MM-DD")}
chapter: ${chapter}
tags:
  - stories
publish: false
---

`;
-%>
