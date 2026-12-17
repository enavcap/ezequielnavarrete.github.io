# Projects & Publications page

The page `projects.html` reads its content from `data/projects.csv`.
Each row is one card. Fields are separated by semicolons (`;`). Wrap a field in
double quotes if it contains a semicolon or a line break.

| Column | What to put |
| --- | --- |
| `title` | Name of the project or publication |
| `category` | `publication` or `app` (controls the filter buttons and the icon) |
| `year` | Year of publication or release (optional) |
| `subtitle_en` / `subtitle_es` | One short line, e.g. the publisher or the kind of app |
| `description_en` / `description_es` | A short description in each language |
| `imageUrl` | Optional cover or screenshot, e.g. `images/projects/harmogym.jpg` (or a full https URL). Without it, or if it fails to load, the card shows an icon |
| `link` | Optional URL (publisher page, App Store, Google Play, web app...) |

The order of the rows is the order of the cards on the page.
