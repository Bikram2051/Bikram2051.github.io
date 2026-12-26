# bikrambhattarai.com

Source for my portfolio: <https://bikrambhattarai.com>

It is a Jekyll site, built by GitHub Pages on every push to `main`. No build step to run and nothing to deploy by hand.

## Layout

| Path | What lives there |
|:--|:--|
| `index.html` | Home page |
| `projects/` | Work index and the vehicle weight case study |
| `articles/` | Articles index |
| `learn/` | The Learn page, and one folder per course with one file per lesson |
| `_posts/` | One Markdown file per article |
| `_data/projects.yml` | Text for every project on the site |
| `_data/crash.json` | Numbers behind the case study charts, taken from the project's output tables |
| `_data/courses.yml` | The two courses and every lesson in them, in order. The dashboard, the lesson lists, the counts and the search all read it |
| `_data/elsewhere.yml` | Links to posts made on LinkedIn, X or Facebook |
| `_layouts/`, `_includes/` | Page templates, header, footer and figures. `lesson.html` and `course.html` are for the courses |
| `assets/css/site.css` | Styles for the site, light and dark |
| `assets/css/course.css` | Styles for the course pages |
| `assets/css/learn.css` | What the Learn page and the course pages share: lesson lists, search and moving figures |
| `assets/js/course.js` | Copy buttons, ticks, quizzes, flash cards and the lists beside a lesson |
| `assets/js/learn.js` | The dashboard tabs, your progress and the search |
| `assets/js/motion.js`, `assets/js/scenes.js` | Figures that move, and the two on the Learn page |
| `assets/js/courses/` | The "try it" boxes of each course |
| `assets/learn/` | Files that lessons 17 and 18 of the machine learning course use: a copy of the course's words from December 2026, and the tiny language model trained on them. The numbers in those two lessons belong to these exact files, so leave them as they are |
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

Every lesson is its own file, for example `learn/data-engineering/git-and-github.html`. Edit the text, commit, and it is live in about a minute.

Leave the `{% raw %}` and `{% endraw %}` marks where they are. The lessons show dbt code with `{{ }}` in it, and those marks stop Jekyll from treating it as its own.

### Add a lesson

1. Copy a lesson in the same folder and give it a short name. The name becomes the address: `learn/machine-learning/clustering.html` is `/learn/machine-learning/clustering/`.
2. Add one line for it in `_data/courses.yml`, in the part where it belongs:

```yaml
- { page: clustering, code: L14, title: "Find groups nobody labelled", time: "1 hour" }
```

That's all. The dashboard, the lesson list, Previous and Next, the counts and the search pick it up by themselves.

If the lesson has something to try that needs a script of its own, put the script in `assets/js/courses/` and name it at the top of the lesson, for example `script: ml-clustering`. Only that lesson loads it.

### Add a course

Copy a whole block in `_data/courses.yml`, then make a folder in `learn/` with an `index.html` and the lessons. The Learn page grows a tab for it.

### Make a diagram move

Wrap the parts of the drawing in `<g data-say="What happens in this step.">`, in the order they should appear. The play button, the steps and the caption come by themselves. The options are listed at the top of `assets/js/motion.js`. Visitors who ask for less motion get the finished drawing.

### Old links

Each course used to be one long page. Links such as `/learn/data-engineering/#lesson-5` still work, because every older lesson keeps its old name under `was` in `_data/courses.yml`. Saved ticks use the same names, so leave them alone.

## Run it locally

```bash
bundle install
bundle exec jekyll serve
```

Then open <http://localhost:4000>. The `Gemfile` uses the `github-pages` gem, so the local build matches the live one.

## Charts

The charts are plain SVG drawn by `assets/js/charts.js`. Each one has a table of its numbers underneath, follows the light or dark theme, responds to hover and arrow keys, and stays still for visitors who ask for reduced motion.

## Typefaces

Archivo and Source Serif 4, and Overpass Mono for code. All are under the SIL Open Font License and served from `assets/fonts/`.
