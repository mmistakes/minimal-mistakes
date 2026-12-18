# ruimaranhao.com

Personal site, built by GitHub Pages with Jekyll.

- `_layouts/default.html`: the split layout. The left panel is a code "minimap" drawn by `assets/js/minimap.js`; on each visit it marks one random line as the most suspicious.
- `assets/css/site.css`: all styles. Colours and fonts are CSS variables at the top.
- `index.html`: the home-page bio.
- `_pages/*.md`: inner pages. Dated rows use `<ul class="entries">`.
- `_config.yml`: name, email, the big menu (`nav`) and profile links (`links`).

Run it locally with `bundle exec jekyll serve`.
