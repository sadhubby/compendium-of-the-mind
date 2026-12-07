import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative, simplifySlug } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { GlobalConfiguration } from "../cfg"
import { byDateAndAlphabeticalFolderFirst, SortFn } from "./PageList"
import readingTime from "reading-time"
import { classNames } from "../util/lang"
import style from "./styles/story.scss"

/*
 * Stories section helpers.
 *
 * Layout under content/stories/:
 *   stories/index.md                     -> the stories hub
 *   stories/<One-shot>.md                -> a standalone story
 *   stories/<Series>/index.md            -> a multi-chapter story's landing page
 *   stories/<Series>/01 - <Chapter>.md   -> a chapter (frontmatter `chapter: 1`)
 *
 * Story frontmatter: description (summary), fandom, rating, status.
 * Chapter frontmatter: chapter (number).
 */

const STORIES_ROOT = "stories/"

export function isStoryPage(slug: string | undefined): boolean {
  return !!slug && slug.startsWith(STORIES_ROOT) && slug !== "stories/index"
}

function chapterNumber(file: QuartzPluginData): number | undefined {
  const n = Number(file.frontmatter?.chapter)
  return file.frontmatter?.chapter !== undefined && Number.isFinite(n) ? n : undefined
}

function folderOf(slug: string): string {
  return slug.split("/").slice(0, -1).join("/")
}

function isStoryLanding(slug: string): boolean {
  return isStoryPage(slug) && slug.endsWith("/index")
}

/** Chapters in the same folder as `slug`, in reading order. */
function chaptersIn(folder: string, allFiles: QuartzPluginData[]): QuartzPluginData[] {
  return allFiles
    .filter((f) => f.slug && folderOf(f.slug) === folder && chapterNumber(f) !== undefined)
    .sort((a, b) => chapterNumber(a)! - chapterNumber(b)!)
}

function wordCount(file: QuartzPluginData): number {
  return file.text ? readingTime(file.text).words : 0
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined
}

/**
 * Folder-page sort: chapters in chapter order, everything else as Quartz normally sorts
 * (folders first, newest first).
 */
export function chapterSort(cfg: Pick<GlobalConfiguration, "defaultDateType">): SortFn {
  const fallback = byDateAndAlphabeticalFolderFirst(cfg as GlobalConfiguration)
  return (a, b) => {
    const ca = chapterNumber(a)
    const cb = chapterNumber(b)
    if (ca !== undefined && cb !== undefined) return ca - cb
    return fallback(a, b)
  }
}

/** Badges and summary shown above a story, a story landing page, or a chapter. */
export const StoryInfo = (() => {
  const Component: QuartzComponent = ({ fileData, allFiles, displayClass }: QuartzComponentProps) => {
    const slug = fileData.slug!
    if (!isStoryPage(slug)) return null

    const fm: Record<string, unknown> = fileData.frontmatter ?? {}
    const chapter = chapterNumber(fileData)
    const folder = folderOf(slug)

    // A chapter: point back at its story.
    if (chapter !== undefined) {
      const landing = allFiles.find((f) => f.slug === `${folder}/index`)
      const storyTitle = landing?.frontmatter?.title ?? folder.split("/").pop()
      return (
        <div class={classNames(displayClass, "story-info")}>
          <p class="story-crumb">
            Chapter {chapter} of{" "}
            <a href={resolveRelative(slug, simplifySlug(`${folder}/index` as FullSlug))}>
              {storyTitle}
            </a>{" "}
            · {wordCount(fileData).toLocaleString()} words
          </p>
        </div>
      )
    }

    // A landing page (multi-chapter) or a one-shot.
    const chapters = isStoryLanding(slug) ? chaptersIn(folder, allFiles) : []
    const words = chapters.length
      ? chapters.reduce((sum, c) => sum + wordCount(c), 0)
      : wordCount(fileData)

    const badges: [string, string | undefined][] = [
      ["Fandom", str(fm.fandom) ?? "Original"],
      ["Rating", str(fm.rating)],
      ["Status", str(fm.status)],
      ["Chapters", chapters.length ? String(chapters.length) : undefined],
      ["Words", words ? words.toLocaleString() : undefined],
    ]

    return (
      <div class={classNames(displayClass, "story-info")}>
        <dl class="story-badges">
          {badges
            .filter(([, v]) => v !== undefined)
            .map(([k, v]) => (
              <div>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
        {str(fm.description) && <p class="story-summary">{str(fm.description)}</p>}
        {chapters.length > 0 && (
          <a class="story-start" href={resolveRelative(slug, chapters[0].slug!)}>
            Start reading →
          </a>
        )}
      </div>
    )
  }

  Component.css = style
  return Component
}) satisfies QuartzComponentConstructor

/** Previous / contents / next links at the bottom of a chapter. */
export const StoryNav = (() => {
  const Component: QuartzComponent = ({ fileData, allFiles, displayClass }: QuartzComponentProps) => {
    const slug = fileData.slug!
    if (!isStoryPage(slug) || chapterNumber(fileData) === undefined) return null

    const folder = folderOf(slug)
    const chapters = chaptersIn(folder, allFiles)
    const i = chapters.findIndex((c) => c.slug === slug)
    const prev = chapters[i - 1]
    const next = chapters[i + 1]

    return (
      <nav class={classNames(displayClass, "story-nav")}>
        <span>
          {prev && <a href={resolveRelative(slug, prev.slug!)}>← {prev.frontmatter?.title}</a>}
        </span>
        <a href={resolveRelative(slug, simplifySlug(`${folder}/index` as FullSlug))}>Contents</a>
        <span class="story-nav-next">
          {next && <a href={resolveRelative(slug, next.slug!)}>{next.frontmatter?.title} →</a>}
        </span>
      </nav>
    )
  }

  Component.css = style
  return Component
}) satisfies QuartzComponentConstructor
