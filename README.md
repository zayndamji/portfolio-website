# Portfolio Website

View the live portfolio at [zayndamji.dev](https://zayndamji.dev).

## Running locally

Option 1: open `index.html` directly. It works out of the box.  

Option 2: run `npm install` once, then start an Express server with `npm start`. The site will be live on <http://localhost:8000>.

## Layout

```text
index.html      html source code
404.html        page for missing URLs
styles.css      tokens, layout, and components
script.js       scripts for dynamic components
server.js       local development server
og-card.html    source for the link-preview image
build-og.js     renders og-card.html to og.png
og.png          link-preview image (1800x945)
screenshots/    project captures
fonts/          self-hosted fonts
favicon.png     favicon
apple-touch-icon.png  icon for iOS home screens
robots.txt      crawler rules
sitemap.xml     page list for search engines
_headers        response headers for the host
```
