# CEDMAV website

Links:
- https://cedmav.org (GoDaddy)
- https://cedmav.com (hard redirect by GoDaddy)
- https://cedmav.sci.utah.edu (hard redirect by SCI IT)


Jekyll site, published to GitHub Pages on every push to `main`.

## Preview locally

```bash
bundle install
bundle exec jekyll serve   # http://localhost:4000/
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

