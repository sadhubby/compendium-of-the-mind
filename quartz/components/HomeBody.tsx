import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Root, Element } from "hast"
import { htmlToJsx } from "../util/jsx"
import { ComponentChildren } from "preact"
import { concatenateResources } from "../util/resources"

/*
 * HomeBody: lets a page component sit in the middle of the home page's text.
 *
 * Layout components can only go above or below a page's text, so the home
 * page's index.md marks the spot itself with a line of its own:
 *
 *   <div id="recent-updates"></div>
 *
 * On the home page that line is replaced by `recent` (the Recent Updates
 * list). Obsidian shows the empty div as nothing. Every other page, or a home
 * page without the line, renders exactly as `content` (Quartz's normal body).
 */

const SLOT_ID = "recent-updates"

function isSlot(node: Root["children"][number]): boolean {
  return node.type === "element" && (node as Element).properties?.id === SLOT_ID
}

export default ((opts: { content: QuartzComponent; recent: QuartzComponent }) => {
  const Content = opts.content
  const Recent = opts.recent

  const HomeBody: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, tree } = props
    const root = tree as Root
    const at = fileData.slug === "index" ? root.children.findIndex(isSlot) : -1
    if (at === -1) {
      return <Content {...props} />
    }

    const part = (children: Root["children"]) => {
      const piece: Root = { type: "root", children }
      return htmlToJsx(fileData.filePath!, piece) as ComponentChildren
    }
    const classes: string[] = fileData.frontmatter?.cssclasses ?? []

    return (
      <article class={["popover-hint", ...classes].join(" ")}>
        {part(root.children.slice(0, at))}
        <Recent {...props} />
        {part(root.children.slice(at + 1))}
      </article>
    )
  }

  HomeBody.css = concatenateResources(Content.css, Recent.css)
  HomeBody.beforeDOMLoaded = concatenateResources(Content.beforeDOMLoaded, Recent.beforeDOMLoaded)
  HomeBody.afterDOMLoaded = concatenateResources(Content.afterDOMLoaded, Recent.afterDOMLoaded)
  return HomeBody
}) satisfies QuartzComponentConstructor<{ content: QuartzComponent; recent: QuartzComponent }>
