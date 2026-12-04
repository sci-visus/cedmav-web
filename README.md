# CEDMAV website

Jekyll site, published to GitHub Pages on every push to `main`.

## Preview locally

```bash
bundle install
bundle exec jekyll serve   # http://localhost:4000/cedmav-web/
```


## Add a news item

Create `_posts/YYYY-MM-DD-short-title.md` (image optional, put it in `assets/images/uploads/`):

```markdown
---
title: "CEDMAV receives new NSF award"
date: 2026-12-04
image: /assets/images/uploads/nsf-award.jpg
---

Text in Markdown. The first paragraph is used as the teaser.
```

Commit and push. The site updates in about a minute.

