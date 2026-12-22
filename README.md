# bikrambhattarai.com

Source for my portfolio: <https://bikrambhattarai.com>

It is a Jekyll site, built by GitHub Pages on every push to `main`. No build step to run and nothing to deploy by hand.

## Layout

| Path | What lives there |
|:--|:--|
| `index.html` | Home page |
| `projects/` | Work index and the vehicle weight case study |
| `articles/` | Articles index |
| `learn/` | The Learn page, and one file per course |
| `_posts/` | One Markdown file per article |
| `_data/projects.yml` | Text for every project on the site |
| `_data/crash.json` | Numbers behind the case study charts, taken from the project's output tables |
| `_data/courses.yml` | Name, link and short text of each course, for the Learn page and the tabs on top of the courses |
| `_data/elsewhere.yml` | Links to posts made on LinkedIn, X or Facebook |
| `_layouts/`, `_includes/` | Page templates, header, footer and figures |
| `assets/css/site.css` | Styles for the site, light and dark |
| `assets/css/course.css` | Fonts, menu and tabs on the course pages. Each course keeps its own styles inside its file |
| `assets/js/charts.js` | Small SVG chart helpers (dot plot, line chart), no libraries |
| `assets/js/crash.js` | Charts for the case study |

## Write an article

Add a file to `_posts/` named `YYYY-MM-DD-title.md`:

```markdown
---
title: Your title here
description: One or two sentences. Shown in lists and in link previews.
tags: [statistics]
---

Start writing here.
```

Commit it and it is live in about a minute. The date and the web address come from the file name. Add `published: false` to keep a draft out of sight. Images go in `assets/posts/`.

The page at `/write/` has one-click shortcuts for all of this.

To put a YouTube video in an article, add this line where it should appear:

```liquid
{% include youtube.html id="PnMeck8WoIA" title="The video's title" %}
```

The player comes from youtube-nocookie.com, loads only when it scrolls near the screen, and has a plain link underneath for feed readers that drop video.

## List a post made somewhere else

Add an entry to `_data/elsewhere.yml` with the date, where it was posted, a title and the link. It appears on the Articles page under "Posted elsewhere".

## Change a course

Each course is one file: `learn/data-engineering.html` or `learn/machine-learning.html`. Edit the text, commit, and it is live in about a minute.

Leave the `{% raw %}` and `{% endraw %}` marks where they are. The lessons show dbt code with `{{ }}` in it, and those marks stop Jekyll from treating it as its own.

## Run it locally

```bash
bundle install
bundle exec jekyll serve
```

Then open <http://localhost:4000>. The `Gemfile` uses the `github-pages` gem, so the local build matches the live one.

## Charts

The charts are plain SVG drawn by `assets/js/charts.js`. Each one has a table of its numbers underneath, follows the light or dark theme, responds to hover and arrow keys, and stays still for visitors who ask for reduced motion.

## Typefaces

Archivo and Source Serif 4. The course pages use Archivo, Overpass, Overpass Mono and Literata. All are under the SIL Open Font License and served from `assets/fonts/`.
