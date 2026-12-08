import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import { SimpleSlug } from "./quartz/util/path"
import { isStoryPage } from "./quartz/components/Story"
import { QuartzComponent } from "./quartz/components/types"

// Show a component only on story pages, or only off them
const onStories = (component: QuartzComponent) =>
  Component.ConditionalRender({ component, condition: (p) => isStoryPage(p.fileData.slug) })
const offStories = (component: QuartzComponent) =>
  Component.ConditionalRender({ component, condition: (p) => !isStoryPage(p.fileData.slug) })

// Sidebar feed: "Recent Posts" normally, "Latest Chapters" while reading stories.
// Desktop only: on phones the left sidebar becomes the top bar, and a list there
// makes the header huge and pushes the page wider than the screen.
const recentFeed = () => [
  offStories(
    Component.DesktopOnly(
      Component.RecentNotes({
        title: "Recent Posts",
        limit: 5,
        filter: (f) => f.slug!.startsWith("posts/") && f.slug !== "posts/index",
        linkToMore: "posts/" as SimpleSlug,
      }),
    ),
  ),
  onStories(
    Component.DesktopOnly(
      Component.RecentNotes({
        title: "Latest Chapters",
        limit: 5,
        filter: (f) => f.slug!.startsWith("stories/") && !f.slug!.endsWith("index"),
        linkToMore: "stories/" as SimpleSlug,
      }),
    ),
  ),
]

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [Component.StoryNav()],
  footer: Component.Footer({
    links: {
      GitHub: "https://github.com/sadhubby",
      RSS: "https://sadhubby.github.io/compendium-of-the-mind/index.xml",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.Breadcrumbs(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.TagList(),
    Component.StoryInfo(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
        { Component: Component.ReaderMode() },
      ],
    }),
    Component.Explorer(),
    ...recentFeed(),
  ],
  right: [
    // garden tools; hidden while reading stories
    offStories(Component.Graph()),
    offStories(Component.DesktopOnly(Component.TableOfContents())),
    offStories(Component.Backlinks()),
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.Breadcrumbs(),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.StoryInfo(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
      ],
    }),
    Component.Explorer(),
    ...recentFeed(),
  ],
  right: [],
}
