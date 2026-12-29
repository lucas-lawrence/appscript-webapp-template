# Apps Script Web App Template

A starting point for building small web apps, for personal projects or teams, on Google Apps Script, with a Google Sheet as the database and a Rails-style MVC structure.

> **Status: early.** Pages, models, the Google Sheet connection, Google sign-in and the first theme are built. Forms are not. Anything marked _planned_ is a design we intend to build. See the [roadmap](#roadmap).

## Contents

- [How it works](#how-it-works)
- [Prerequisites](#prerequisites)
- [Create a new app from this template](#create-a-new-app-from-this-template)
- [Users and access](#users-and-access)
- [Daily workflow](#daily-workflow)
- [Models](#models)
- [Themes](#themes)
- [Release a new version](#release-a-new-version)
- [Folder structure](#folder-structure)
- [Conventions](#conventions)
- [Roadmap](#roadmap)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## How it works

| Layer | Rails equivalent | Here |
|---|---|---|
| Database | PostgreSQL / MySQL | One Google Sheet |
| Table | Table | One tab per model |
| Column | Column | The tab's header row |
| Model | `app/models` | `src/models` |
| Controller | `app/controllers` | `src/controllers` |
| View | `app/views` | `src/views` |
| Routes | `config/routes.rb` | `src/config/routes.js` |

You write code locally, keep it in Git, and upload it to Apps Script with [clasp](https://github.com/google/clasp), Google's command-line tool. The script is attached to the Google Sheet that stores its data.

**Good fit:** internal tools, trackers, approval forms and simple dashboards.

**Poor fit:** large datasets, many people writing at the same time, or data that needs row-level security in the database.

## Prerequisites

You need a Google account, [Git](https://git-scm.com/), and [Node.js](https://nodejs.org/) 22 or later. The [GitHub CLI](https://cli.github.com/) (`gh`) is optional.

The remaining steps are done once per computer or Google account.

### 1. Install clasp

This guide uses clasp 3 commands. Many clasp 2 commands had different names.

```bash
npm install -g @google/clasp
clasp --version
```

### 2. Turn on the Apps Script API

Open <https://script.google.com/home/usersettings> and switch **Google Apps Script API** on.

### 3. Create your own OAuth client

clasp's built-in login client [will be disabled on March 1, 2027](https://github.com/google/clasp#readme), so set up your own. A team can share one Google Cloud project for this.

1. Create a project in the [Google Cloud console](https://console.cloud.google.com/).
2. Enable these APIs in it:
   - Apps Script API (required)
   - Google Drive API (to list scripts and create new ones attached to a Sheet)
   - Service Usage API (to manage APIs from clasp)
   - Cloud Logging API (to read logs)
3. Configure the OAuth consent screen. On Google Workspace, choose **Internal**.
4. Create an OAuth client of type **Desktop app** and download its JSON file.
5. Save the file outside any Git repository, for example as `~/.config/clasp/client_secret.json`.

### 4. Log in

```bash
clasp login --creds ~/.config/clasp/client_secret.json
clasp show-authorized-user
```

clasp opens your browser to sign in, then saves the login in `~/.clasprc.json`. You stay logged in across projects, so you only repeat this if the login expires or you switch accounts. Never commit that file or the client secret.

To use a second Google account, save it under a name and add that name to each command:

```bash
clasp login --user work --creds ~/.config/clasp/client_secret.json
clasp push --user work
```

## Create a new app from this template

The examples use `my-app`. Replace it with your app's name.

### 1. Copy the template

On GitHub, click **Use this template → Create a new repository**, then clone your new repository. Or use the GitHub CLI:

```bash
gh repo create my-app --template lucas-lawrence/appscript-webapp-template --private --clone
cd my-app
```

Your app gets its own repository with a fresh history and is no longer connected to the template.

### 2. Create the Google Sheet and its script

1. Create a Google Sheet at <https://sheets.new> and name it after your app.
2. In the Sheet, open **Extensions → Apps Script**.
3. Click **Untitled project** and give the script the same name.
4. Open **Project Settings** (the gear icon) and copy the **Script ID**.
5. Copy the **Sheet ID** from the Sheet's URL: `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`

### 3. Connect the repository to the script

Copy the example file:

```bash
cp .clasp.json.example .clasp.json
```

Open `.clasp.json` and replace `YOUR_SCRIPT_ID` and `YOUR_SHEET_ID` with the IDs you copied:

- `scriptId` is the script that `clasp push` uploads to.
- `parentId` lets `clasp open-container` open the Sheet.
- `rootDir` limits uploads to `src/`, so docs and tooling stay out of Apps Script.

Git ignores `.clasp.json`, so your IDs stay out of the repository and each developer can point to their own script. Anyone who clones your app later repeats this step.

> Copy this file instead of running `clasp clone`. Cloning downloads the new script's default files into `src/` and can overwrite the template's `appsscript.json`.

### 4. Rename the app

- Set the app's name in `src/config/app.js`.
- Set `timeZone` in `src/appsscript.json` if you are not in Singapore.
- Replace this README's title and introduction with your app's own, and remove the sections that only describe the template.

### 5. Push the code

```bash
clasp show-file-status   # lists what will be uploaded
clasp push
clasp open-script
```

The first push asks whether to overwrite the manifest (`appsscript.json`). Answer yes.

### 6. Set up the Sheet

1. Reload the script editor if it was already open, because it doesn't show newly pushed files by itself. Then open `setup.gs`, select `setupDatabase` and click **Run**.
2. Approve the permissions Google asks for. If Google warns that the app is not verified, that is expected for your own script.
3. Check the Sheet. It now has a `roles` tab and a `users` tab, with you as the first admin.
4. In the script editor, choose **Deploy → Test deployments** and open the web app URL. You should see "Your app is running". Click the circle at the top right to see your email address and role.

For a dashboard that needs no user list, set `requireUser: false` in `src/config/app.js` before you run `setupDatabase`. The two tabs are then not created.

### 7. Commit

```bash
git add .
git commit -m "Set up my-app"
git push
```

`git status` should not list `.clasp.json`. If it does, check that `.gitignore` came across from the template.

## Users and access

Visitors sign in with their Google account, and the app looks up their email in the `users` tab. There are no passwords to store. Anyone who is not listed, or whose `active` value is not `TRUE`, sees a "no access" page.

### Choose who can sign in

Set these in the `webapp` section of `src/appsscript.json`:

| | Any Google account, including Gmail (default) | Company accounts only |
|---|---|---|
| `access` | `ANYONE` | `DOMAIN` |
| `executeAs` | `USER_ACCESSING` | `USER_DEPLOYING` |
| The app runs as | Each visitor | You |
| Share the Sheet with users? | Yes | No |
| Needs Google Workspace? | No | Yes |

The app runs as each visitor by default because Google usually hides a visitor's email when an app runs as you, unless you are both in the same Workspace organisation. The app cannot recognise a Gmail user without that email.

> **With the default setting, users can open the Sheet directly.** They can see everything in it, and editors can change most of it without going through the app. Editors can also change the attached script. Only give edit access to people you trust, and don't store data that some users must not see. `setupDatabase` locks the `users` and `roles` tabs so other editors can't give themselves a different role.

### Add a user

1. Open **Users** in the app and choose **Add user**. Only admins see this page.
2. With the default setting, also share the Sheet with them: **Viewer** if they only read data, **Editor** if they need to save it.

To stop someone using the app, edit them and turn **Active** off. This keeps their row, so other records can still point to it. With the default setting, also stop sharing the Sheet with them. The app always keeps at least one active admin.

**Let another admin manage users:** with the default setting, only the Sheet's owner can change the locked `users` tab. The owner can open it, go to **Data → Protect sheets and ranges**, choose "Controls who can use the app" and add the other admin under **Change permissions**. They also need edit access to the Sheet.

### Limit a page to a role

Add `roles` to its line in `src/config/routes.js`:

```js
'users': { roles: ['admin'], action: (request) => UsersController.index(request) },
```

Controllers receive the signed-in person as `request.user`, including `request.user.role`.

## Daily workflow

```bash
git switch -c my-change   # start a branch
clasp push --watch        # upload each time you save
```

To see your changes, open the script editor and choose **Deploy → Test deployments**. The test URL ends in `/dev`, always runs the latest pushed code, and only works for people who can edit the script.

When the change works, commit it and open a pull request.

> **`clasp push` replaces all the code in the Apps Script project.** Make edits locally, not in the online editor. If someone did edit online, commit your local work first, then run `clasp pull` and review the difference with `git diff`.

### Add a page

1. Add an action to a controller in `src/controllers/`. It returns `render_('products/index', { title: 'Products' })`.
2. Create the view, here `src/views/products/index.html`. Print values with `<?= value ?>`, which escapes HTML.
3. Add a line to `src/config/routes.js`: `'products': (request) => ProductsController.index(request),`
4. To show it in the menu, add it to `src/config/navigation.js`. People only see links to pages their role can open.
5. Open the app's URL with `?page=products` at the end. In views, build links with `urlFor_('products')`.

End helper function names with an underscore, as in `render_`. Anyone who can open the app can call any other top-level function from their browser. Also avoid `c` and `sid` as URL parameter names, because Apps Script reserves them.

### Work with others

If several people are developing at once, give each person their own Sheet and script, set in their own `.clasp.json`, so they don't overwrite each other.

### Useful commands

| Command | What it does |
|---|---|
| `clasp push` | Upload local code |
| `clasp pull` | Download the online code |
| `clasp show-file-status` | List the files that will be uploaded |
| `clasp open-script` | Open the script editor |
| `clasp open-container` | Open the Google Sheet |
| `clasp list-deployments` | List deployments and their IDs |
| `clasp open-web-app <deploymentId>` | Open a deployed web app |

## Models

A model is one file in `src/models/` and one tab in the Sheet. This is the `User` model:

```js
const User = defineModel_('User', {
  columns: {
    email: { type: 'string', required: true, unique: true },
    name: { type: 'string' },
    active: { type: 'boolean', default: true },
  },
  belongsTo: ['Role'],   // adds a required role_id column
});
```

### Add a model

For example, to keep a list of members:

1. Create `src/models/member.js`:

   ```js
   const Member = defineModel_('Member', {
     columns: {
       name: { type: 'string', required: true },
       email: { type: 'string', unique: true },
       joined_on: { type: 'date' },
     },
   });
   ```

2. Run `clasp push`, then run `setupDatabase` in the script editor. It creates a `members` tab with these columns.
3. Run `node scripts/generate-erd.js` to update the [database diagram](docs/erd.md).

`Member.all()`, `Member.create(...)` and the other calls below now work in any controller. To show members in the app, [add a page](#add-a-page).

`User` is only for people who sign in to the app. Use a separate model for people you keep records about, such as members or customers.

### Column types and rules

Column types are `string`, `number`, `boolean`, `date` and `datetime`. A `date` is text such as `2026-12-29`, so time zones can't shift it by a day. Column options are `required`, `unique`, `default` and `pattern`, a regular expression that text must match. For any other rule, add a `validate` function, as in `src/models/user.js`.

After you add or change a model, push the code and run `setupDatabase`.

### Read and save records

| Call | Result |
|---|---|
| `User.all()` | Every record |
| `User.find(id)` | One record, or `null` |
| `User.where({ active: true })` | Records that match every value |
| `User.create({ email, role_id })` | Checks and saves a new record |
| `User.update(id, { name })` | Checks and changes only those columns |
| `User.delete(id)` | Removes the row, unless another record still points to it |

If a value is invalid, `create` and `update` save nothing and throw a `ValidationError`. Its `errors` property lists the problem for each column.

The [database diagram](docs/erd.md) shows every model and how they connect. After you change a model, update it with [Node.js](https://nodejs.org):

```bash
node scripts/generate-erd.js
```

## Themes

The app uses the `floating-pill` theme: a floating menu, rounded cards and a dotted page. It follows each visitor's light or dark setting until they choose a mode with the switch in the header. See the [theme gallery](docs/themes/README.md) for every theme and the idea behind it.

![The style guide page in the floating-pill theme](docs/themes/floating-pill-light.png)

- **Choose a theme:** set `theme` in `src/config/app.js` to a file name in `src/views/themes/`, without `.html`.
- **Change colours, fonts or shapes:** edit the values in the theme's file. Every page updates.
- **See every component:** open the app with `?page=styleguide` at the end of the URL, then copy the HTML you need from `src/views/styleguide/index.html`. To hide this page in a finished app, remove it from `routes.js` and `navigation.js`.
- **Add your own:** follow [Add a theme](CONTRIBUTING.md#add-a-theme). For a company theme, add the file to your app's private repository.

### Form fields

Print fields with `field_()` so every form looks and behaves the same:

```html
<div class="card form">
  <div class="form-grid">
    <?!= field_({ name: 'title', label: 'Title', required: true }) ?>
    <?!= field_({ name: 'due', label: 'Due date', type: 'date' }) ?>
  </div>
</div>
```

| Option | Use |
|---|---|
| `type` | `text` (default), `email`, `number`, `textarea`, `select`, `toggle`, `date` or `datetime` |
| `value` | The current value. You can pass a value from a `date` or `datetime` column as it is. |
| `options` | Choices for a `select`: `[{ value: 'a', label: 'Option A' }]` |
| `hint`, `error` | Text shown under the field |
| `required` | Fields that are not required are marked "Optional" |
| `wide` | Uses the full width of the form |

In the calendar, click `December 2026` to choose a month, then `2026` to choose a year. Today has a ring around it. Dropdowns and the calendar also work with the keyboard.

### Show a record

`details_()` shows one record of any model, with a readable label and value for each column:

```html
<?!= details_(recordRows_(Task, task)) ?>
```

Dates are written as `29 Dec 2026`, and a column such as `role_id` shows the role's name. If that model has its own page, named like `roles/show`, the name links to it. For the whole pattern, see `show` in `src/controllers/users_controller.js` and `src/views/users/show.html`.

To leave columns out, pass your own rows: `details_([{ label: 'Title', value: task.title }])`.

### Show a table

This table has a search pill, filters, sorting and clickable rows:

```html
<div class="data-table" data-table>
  <?!= tableTools_({
    search: 'Search and filter tasks',
    views: [{ value: 'open', label: 'Open' }, { value: 'done', label: 'Done' }],
  }) ?>
  <div class="table-card">
    <table>
      <thead><tr><th data-sort>Task</th><th data-sort data-filterable>Status</th><th data-sort>Due</th></tr></thead>
      <tbody>
        <? tasks.forEach((task) => { ?>
        <tr class="clickable" data-view="<?= task.status ?>">
          <td><a class="row-link" href="<?= urlFor_('tasks/show', { id: task.id }) ?>"><?= task.title ?></a></td>
          <td><?= task.status ?></td>
          <td data-value="<?= task.due ?>"><?= display_('date', task.due) ?></td>
        </tr>
        <? }); ?>
      </tbody>
    </table>
  </div>
</div>
```

Use only the parts you need:

| Part | How to add it |
|---|---|
| Search | `tableTools_({ search: 'Search tasks' })` |
| Views | Add `views` to `tableTools_`, and `data-view` with the matching value to each row. They appear in a dropdown that starts on "All". |
| Filters | `data-filterable` on the heading. Clicking the search box then offers that column, with the values found in it and "Is" or "Is not". Best for columns with a few repeated values, such as a status or an owner. |
| Sorting | `data-sort` on the heading. Add `data-value` to a cell to sort by something other than its text, such as a date. |
| Column picker | `columns: true` in `tableTools_`, and `data-optional` on each heading people may hide. Their choice is not remembered. |
| Clickable rows | `clickable` on the row and `row-link` on its main link. Other links and buttons keep their own action. |
| Faded rows | `faded` on rows that need less attention, such as finished tasks |
| Status dots | `badge dot` for a filled dot, `badge dot-open` for a hollow one |
| Checkboxes | `<input class="checkbox" type="checkbox">` in a `check-cell` cell. One in the heading row selects every row shown. What happens to selected rows is up to your app. |

The style guide page shows all of them together. Views, search, filters and sorting work on the rows already on the page. That suits hundreds of rows; for thousands, filter in the controller and send fewer rows.

### Save a form

The Users pages are a complete example. A form needs three parts:

1. **The view.** Name the form in `data-form`, and use the model's column names for the fields.

   ```html
   <form class="card form" data-form="tasks/save">
     <div class="form-grid">
       <?!= field_({ name: 'title', label: 'Title', required: true }) ?>
     </div>
     <div class="row"><button class="button primary" type="submit">Save</button></div>
   </form>
   ```

2. **A line in `FORMS`** in `src/config/routes.js`. Add `roles` here too, because limiting only the page does not protect the form.

   ```js
   'tasks/save': { roles: ['admin'], action: (request) => TasksController.save(request) },
   ```

3. **The controller action.** Pick the values you expect from `request.params`, save them, and return a message.

   ```js
   save(request) {
     const { title } = request.params;
     Task.create({ title });
     return { message: 'Task added.', links: [{ label: 'Back to tasks', url: urlFor_('tasks') }] };
   },
   ```

If the model refuses a value, the form shows the problem under that field and keeps what was typed. Every save checks the user and their role again on the server.

## Release a new version

Users open a URL ending in `/exec`, which stays on a fixed version until you release again.

**First release:** check [who can sign in](#choose-who-can-sign-in). Change those settings in `src/appsscript.json`, not in the online editor, because `clasp push` replaces the online settings. Then push and create the deployment:

```bash
clasp push
clasp create-deployment --description "First release"
clasp open-web-app <deploymentId>
```

With `requireUser: false` and `USER_DEPLOYING`, everyone allowed by `access` can see what the app shows. Only use that combination for data they may all see.

**Later releases:** update the same deployment so the URL stays the same.

```bash
clasp push
clasp list-deployments
clasp update-deployment <deploymentId> --description "What changed"
```

Creating a new deployment instead gives you a new URL.

## Folder structure

```text
.
├── src/                        # The only folder uploaded to Apps Script
│   ├── appsscript.json         # Manifest: time zone and web app access
│   ├── main.js                 # Entry points: doGet for pages, submitForm for forms
│   ├── setup.js                # setupDatabase: creates tabs, roles and the first admin
│   ├── config/
│   │   ├── app.js              # App name, theme and whether users must be listed
│   │   ├── icons.js            # Icons for the menu
│   │   ├── navigation.js       # Links in the menu and footer
│   │   └── routes.js           # Maps each page and form to a controller action
│   ├── core/                   # Shared framework code; apps rarely change this
│   │   ├── auth.js             # Finds the signed-in user and their role
│   │   ├── database.js         # Reads and writes the Sheet
│   │   ├── model.js            # defineModel_ and validation
│   │   ├── router.js           # Checks access, finds the action, handles errors
│   │   ├── util.js             # Small shared helpers
│   │   └── view.js             # Renders a view inside the layout
│   ├── models/                 # One file per model, one Sheet tab per model
│   ├── controllers/            # One file per resource
│   └── views/
│       ├── layouts/            # Page shell and shared styles
│       ├── components/         # Form fields, calendar, saving, tables and details
│       ├── themes/             # One file per theme
│       ├── errors/             # "Not found", "no access" and other error pages
│       ├── home/               # One folder per resource
│       ├── styleguide/
│       └── users/
├── docs/
│   ├── erd.md                  # Database diagram, made by the script below
│   └── themes/                 # Theme gallery and screenshots
├── scripts/
│   └── generate-erd.js         # Draws docs/erd.md from src/models
├── .clasp.json.example         # Copy to .clasp.json and add your IDs
├── .gitignore
├── AGENTS.md                   # Rules for AI coding agents
├── CONTRIBUTING.md             # How to add a theme or change the code
├── LICENSE
└── README.md
```

## Conventions

- **One model, one tab.** The `User` model is stored in the `users` tab.
- **Models define the schema.** `setupDatabase` creates missing tabs and headers. Don't rename columns in the Sheet by hand.
- **Every row has an `id`, `created_at` and `updated_at`.** The `id` is a random UUID, not 1, 2, 3, so it is never reused. Records are found by `id`, never by row number, because sorting or deleting rows changes the numbers.
- **Tabs stay small.** Google Sheets allows [20 million cells](https://support.google.com/drive/answer/37603) in one Sheet, and empty cells count. `setupDatabase` removes the empty rows and columns after each model's data, and the app adds a row whenever it needs one. Other tabs are left alone, so delete the empty `Sheet1` yourself if you don't use it.
- **Relationships use `<model>_id` columns**, such as `role_id`.
- **Only models touch the Sheet.** Controllers call models, and views only display what they are given.
- **Writes use a lock**, so two people saving at once don't overwrite each other's rows.
- **Helper functions end in an underscore**, so browsers can't call them.

## Roadmap

- [x] Setup guide
- [x] `.clasp.json.example` and `.gitignore`
- [x] Project skeleton: manifest, page routing, controller, layout and error pages
- [x] Models: Sheet setup, validation, and create, read, update and delete
- [x] User access: Google sign-in, users and roles
- [x] First theme, style guide and contributor guide
- [x] Form fields and calendar
- [x] Forms: send data from a page to a controller
- [x] Manage users from the app
- [x] Script that generates the Mermaid ER diagram from the models
- [x] `AGENTS.md` for AI coding agents

## Troubleshooting

| Problem | Fix |
|---|---|
| "User has not enabled the Apps Script API" | Turn it on in [user settings](https://script.google.com/home/usersettings), wait a few minutes and try again. |
| clasp warns about the default OAuth client, or login stops working | Log in again with [your own OAuth client](#3-create-your-own-oauth-client). |
| Google blocks the login | Your Workspace admin may restrict third-party apps. Use an **Internal** OAuth client or ask them to allow it. |
| "You don't have access" | Check that the email is in the `users` tab once only, with `active` set to `TRUE` and a valid `role_id`. With the default setting, also share the Sheet with that person. |
| "Your Google account can't change this data" | The Sheet is not shared with that person as an editor, or the tab is protected. See [Add a user](#add-a-user). |
| "Setup needed" | Run `setupDatabase` in the script editor. |
| `defineModel_ is not defined` | Files loaded in the wrong order. Run `clasp push` again; it uploads `core/` before `models/`. |
| `clasp push` uploads nothing | Check that `rootDir` in `.clasp.json` is `src`, then run `clasp show-file-status`. |
| Changes appear at `/dev` but not `/exec` | `/exec` only changes when you [release](#release-a-new-version). |
| `clasp push` went to the wrong script | Check `scriptId` in `.clasp.json`. Restore the other script by pushing its own code from Git. |

## License

[MIT](LICENSE). You can use, change and share this template, including in commercial projects, as long as you keep the copyright notice.
