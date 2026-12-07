---
title: calendar
publish: false
---

%%
HOW TO FINISH THIS PAGE (this comment block is never shown on the site)

1. In Google Calendar: Settings → your public calendar → Integrate calendar.
2. Copy the "Calendar ID" (looks like abc123...@group.calendar.google.com).
3. Paste it in BOTH places marked YOUR_CALENDAR_ID below.
   - In the embed link: use the ID as-is.
   - In the subscribe link: use the ID as-is too (Google accepts the @).
4. Replace YOUR_TIMEZONE with your time zone, e.g. Asia/Manila or America/New_York.
5. Optional: add &mode=AGENDA after the timezone for a list view (better on phones).
6. Change `publish: false` to `publish: true` at the top.
7. On the homepage (index.md), uncomment the calendar line in the Sections list.

Never paste the "Secret address in iCal format" anywhere on this site.
%%

What I'm up to and when.

<!-- Google Calendar embed: replace YOUR_CALENDAR_ID and YOUR_TIMEZONE -->
<iframe src="https://calendar.google.com/calendar/embed?src=YOUR_CALENDAR_ID&ctz=YOUR_TIMEZONE"
  style="border:0; width:100%; height:600px" frameborder="0" scrolling="no"></iframe>

<!-- Public iCal link so visitors can subscribe: replace YOUR_CALENDAR_ID -->
[Subscribe in your calendar app](https://calendar.google.com/calendar/ical/YOUR_CALENDAR_ID/public/basic.ics)
