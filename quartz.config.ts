import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"
import { chapterSort } from "./quartz/components/Story"
import Bookshelf from "./quartz/components/Bookshelf"
import HomeBody from "./quartz/components/HomeBody"
import { Content, FolderContent, RecentNotes } from "./quartz/components"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "Compendium of the Mind",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "plausible",
    },
    locale: "en-US",
    baseUrl: "sadhubby.github.io/compendium-of-the-mind",
    // *.base: Obsidian Bases views (e.g. the bookshelf), Obsidian-only, not site pages
    ignorePatterns: ["private", "templates", ".obsidian", "**/*.base"],
    defaultDateType: "created",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "Schibsted Grotesk",
        body: "Source Sans Pro",
        code: "IBM Plex Mono",
      },
      colors: {
        lightMode: {
          light: "#faf4ed",
          lightgray: "#f2e9e1",
          gray: "#9893a5",
          darkgray: "#575279",
          dark: "#286983",
          secondary: "#d7827e",
          tertiary: "#907aa9",
          highlight: "rgba(215, 130, 126, 0.15)",
          textHighlight: "#fff23688",
          // light: "#faf8f8",
          //          lightgray: "#e5e5e5",
          //          gray: "#b8b8b8",
          //          darkgray: "#4e4e4e",
          //          dark: "#2b2b2b",
          //          secondary: "#284b63",
          //          tertiary: "#84a59d",
          //          highlight: "rgba(143, 159, 169, 0.15)",
          //          textHighlight: "#fff23688",
        },
        darkMode: {
          light: "#191724",
          lightgray: "#1f1d2e",
          gray: "#6e6e86",
          darkgray: "#e0def4",
          dark: "#ebbcba",
          secondary: "#31748f",
          tertiary: "#c4a7e7",
          highlight: "rgba(49, 116, 143, 0.15)",
          textHighlight: "#b3aa0288",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "rose-pine-dawn",
          dark: "rose-pine",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    // opt-in publishing: only notes with `publish: true` go on the site
    filters: [Plugin.ExplicitPublish()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      // Home page: a "Recent Updates" list where index.md has
      // <div id="recent-updates"></div> (see HomeBody.tsx)
      Plugin.ContentPage({
        pageBody: HomeBody({
          content: Content(),
          recent: RecentNotes({
            title: "Recent Updates",
            limit: 3,
            showTags: false,
            // only pages with a `date:` (the templates add one); pages without
            // one get the checkout time on CI and would all look brand new
            filter: (f) =>
              !f.slug!.endsWith("index") && f.slug !== "calendar" && !!f.frontmatter?.created,
          }),
        }),
      }),
      // Stories: list chapters in chapter order on a story's page.
      // folio/Books: a grid of book covers instead of the list (see Bookshelf.tsx).
      Plugin.FolderPage({
        sort: chapterSort({ defaultDateType: "created" }),
        pageBody: Bookshelf({
          folderContent: FolderContent({ sort: chapterSort({ defaultDateType: "created" }) }),
        }),
      }),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // Comment out CustomOgImages to speed up build time
      Plugin.CustomOgImages(),
    ],
  },
}

export default config
