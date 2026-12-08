import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { resolveRelative } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { Root } from "hast"
import { htmlToJsx } from "../util/jsx"
import { ComponentChildren } from "preact"
import { concatenateResources } from "../util/resources"
import style from "./styles/bookshelf.scss"

/*
 * Bookshelf: the folio/Books folder page shows a grid of book covers
 * instead of the usual list of links.
 *
 * Book notes are made in Obsidian by the Media DB plugin
 * (content/folio/Books/<Title> (<Year>).md). Like every note, a book is only
 * on the site with `publish: true`. Media DB's frontmatter supplies:
 *   image     cover URL (books without one get a plain title card)
 *   lastRead  finish date, used for the order (most recently read first)
 *
 * Obsidian has its own private shelf, content/folio/Books/Bookshelf.base,
 * reading the same notes. Quartz ignores .base files.
 */

export const BOOKS_FOLDER = "folio/Books"

export function isBookshelfPage(slug: string | undefined): boolean {
  return slug === `${BOOKS_FOLDER}/index`
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined
}

function titleOf(book: QuartzPluginData): string {
  return str(book.frontmatter?.title) ?? book.slug!.split("/").pop()!
}

/** Most recently finished first; books without a finish date after, by title. */
function byLastReadThenTitle(a: QuartzPluginData, b: QuartzPluginData): number {
  const da = Date.parse(String(a.frontmatter?.lastRead ?? ""))
  const db = Date.parse(String(b.frontmatter?.lastRead ?? ""))
  const ha = Number.isFinite(da)
  const hb = Number.isFinite(db)
  if (ha && hb && da !== db) return db - da
  if (ha !== hb) return ha ? -1 : 1
  return titleOf(a).localeCompare(titleOf(b))
}

/**
 * Use as FolderPage's pageBody: renders the shelf on the Books folder page and
 * hands every other folder page to `folderContent` (Quartz's normal listing).
 */
export default ((opts: { folderContent: QuartzComponent }) => {
  const FolderContent = opts.folderContent

  const Bookshelf: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, allFiles, tree } = props
    if (!isBookshelfPage(fileData.slug)) {
      return <FolderContent {...props} />
    }

    const books = allFiles
      .filter((f) => f.slug?.startsWith(`${BOOKS_FOLDER}/`) && !f.slug.endsWith("/index"))
      .sort(byLastReadThenTitle)

    // the folder's own index.md, if there is one, as an intro above the shelf
    const intro = (
      (tree as Root).children.length === 0 ? null : htmlToJsx(fileData.filePath!, tree)
    ) as ComponentChildren

    return (
      <div class="popover-hint">
        {intro && <article>{intro}</article>}
        <ul class="bookshelf">
          {books.map((book) => {
            const title = titleOf(book)
            const cover = str(book.frontmatter?.image)
            return (
              <li>
                <a href={resolveRelative(fileData.slug!, book.slug!)} title={title}>
                  {cover ? (
                    <img src={cover} alt={title} loading="lazy" referrerpolicy="no-referrer" />
                  ) : (
                    <span class="bookshelf-nocover">{title}</span>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  Bookshelf.css = concatenateResources(FolderContent.css, style)
  Bookshelf.beforeDOMLoaded = FolderContent.beforeDOMLoaded
  Bookshelf.afterDOMLoaded = FolderContent.afterDOMLoaded
  return Bookshelf
}) satisfies QuartzComponentConstructor<{ folderContent: QuartzComponent }>
