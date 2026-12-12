export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface PageOptions {
  description?: string;
  /** Which nav item is current. */
  nav?: "albums" | "about" | "admin";
  /** Title for link previews; defaults to the page title. */
  ogTitle?: string;
  /** Absolute image URL for link previews; defaults to the site's share image. */
  ogImage?: string;
  /** Extra tags for <head>, already escaped. */
  head?: string;
  script?: string;
}

const DEFAULT_DESCRIPTION = "Albums worth playing from start to finish.";

/** Link previews need absolute URLs, so the share image always comes from production. */
const SITE_URL = "https://albums.gcameron.com";
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/og.png`;

/** Full HTML document with the site header and footer. `body` must already be escaped. */
export function page(title: string, body: string, opts: PageOptions = {}): string {
  const description = opts.description ?? DEFAULT_DESCRIPTION;
  const ogImage = opts.ogImage ?? DEFAULT_OG_IMAGE;
  const current = (name: PageOptions["nav"]) => (opts.nav === name ? ' aria-current="page"' : "");
  return `<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="theme-color" content="#b4321e">
    <meta property="og:site_name" content="Albums">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${escapeHtml(opts.ogTitle ?? title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:image" content="${escapeHtml(ogImage)}">${
      ogImage === DEFAULT_OG_IMAGE
        ? `\n    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">\n    <meta property="og:image:alt" content="Albums: worth playing from start to finish.">`
        : ""
    }
    <meta name="twitter:card" content="${ogImage === DEFAULT_OG_IMAGE ? "summary_large_image" : "summary"}">
    <link rel="icon" href="/favicon.ico" sizes="32x32">
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <meta name="apple-mobile-web-app-title" content="Albums">
    <link rel="manifest" href="/manifest.webmanifest">
    <link rel="stylesheet" href="/assets/css/styles.css">${opts.head ?? ""}${
      opts.script ? `\n    <script defer src="${escapeHtml(opts.script)}"></script>` : ""
    }
  </head>
  <body>
    <header class="site">
      <a class="brand" href="/">Albums</a>
      <nav>
        <a href="/"${current("albums")}>List</a>
        <a href="/random">Random</a>
        <a href="/about"${current("about")}>About</a>
        <a href="/admin"${current("admin")}>Admin</a>
      </nav>
    </header>
    <main>
${body}
    </main>
    <footer class="site">
      <p>Albums worth playing from start to finish. Listen on Apple Music.</p>
    </footer>
  </body>
</html>
`;
}
