# Apps Script Web App Template

A starting point for building small internal web apps on Google Apps Script, with a Google Sheet as the database and a Rails-style MVC structure.

> **Status: early.** The setup steps below are ready to follow. The app code is not built yet, so there is nothing in `src/` to push. Anything marked _planned_ is a design we intend to build. See the [roadmap](#roadmap).

## Contents

- [How it works](#how-it-works)
- [Prerequisites](#prerequisites)
- [Create a new app from this template](#create-a-new-app-from-this-template)
- [Daily workflow](#daily-workflow)
- [Release a new version](#release-a-new-version)
- [Folder structure](#folder-structure)
- [Conventions](#conventions)
- [Roadmap](#roadmap)
- [Troubleshooting](#troubleshooting)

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

Replace this README's title and introduction with your app's own, and remove the sections that only describe the template.

### 5. Push the code

```bash
clasp show-file-status   # lists what will be uploaded
clasp push
clasp open-script
```

The first push asks whether to overwrite the manifest (`appsscript.json`). Answer yes.

### 6. Commit

```bash
git add .
git commit -m "Set up my-app"
git push
```

`git status` should not list `.clasp.json`. If it does, check that `.gitignore` came across from the template.

## Daily workflow

```bash
git switch -c my-change   # start a branch
clasp push --watch        # upload each time you save
```

To see your changes, open the script editor and choose **Deploy → Test deployments**. The test URL ends in `/dev`, always runs the latest pushed code, and only works for people who can edit the script.

When the change works, commit it and open a pull request.

> **`clasp push` replaces all the code in the Apps Script project.** Make edits locally, not in the online editor. If someone did edit online, commit your local work first, then run `clasp pull` and review the difference with `git diff`.

If several people are developing at once, give each person their own Sheet and script, set in their own `.clasp.json`, so they don't overwrite each other.

| Command | What it does |
|---|---|
| `clasp push` | Upload local code |
| `clasp pull` | Download the online code |
| `clasp show-file-status` | List the files that will be uploaded |
| `clasp open-script` | Open the script editor |
| `clasp open-container` | Open the Google Sheet |
| `clasp list-deployments` | List deployments and their IDs |
| `clasp open-web-app <deploymentId>` | Open a deployed web app |

## Release a new version

Users open a URL ending in `/exec`, which stays on a fixed version until you release again.

**First release:** in the script editor, choose **Deploy → New deployment → Web app** and set:

- **Execute as**
  - **Me:** users don't need access to the Sheet. The app must check for itself what each user is allowed to do.
  - **User accessing the web app:** the app uses each user's own permissions, so every user needs access to the Sheet.
- **Who has access:** choose the smallest group that works.

**Later releases:** update the same deployment so the URL stays the same.

```bash
clasp push
clasp list-deployments
clasp update-deployment <deploymentId> --description "What changed"
```

Creating a new deployment instead gives you a new URL.

## Folder structure

_Planned._ Only `README.md`, `.clasp.json.example` and `.gitignore` exist today.

```text
.
├── src/                    # The only folder uploaded to Apps Script
│   ├── appsscript.json     # Manifest: time zone, permissions, web app settings
│   ├── main.js             # Entry points: doGet and doPost
│   ├── config/
│   │   └── routes.js       # Maps each page to a controller action
│   ├── core/               # Shared framework code; apps rarely change this
│   ├── models/             # One file per model, one Sheet tab per model
│   ├── controllers/        # One file per resource
│   └── views/
│       ├── layouts/        # Page shell shared by every page
│       ├── theme/          # Colours, type and shared components
│       └── products/       # Example: the pages for one resource
├── docs/
│   ├── prd/                # Product requirements, one file per feature
│   └── erd.md              # Generated diagram; do not edit by hand
├── scripts/
│   └── generate-erd.js     # Builds docs/erd.md from src/models
├── .clasp.json.example     # Copy to .clasp.json and add your IDs
├── .gitignore
├── AGENTS.md               # Project rules for AI coding agents
└── README.md
```

Write the PRD in `docs/prd/` before building a feature. It gives both developers and AI agents the same description of what to build.

## Conventions

_Planned._ These are the rules the framework will follow.

- **One model, one tab.** A `Product` model is stored in a `products` tab.
- **Models define the schema.** A setup function creates missing tabs and headers from the model files. Don't add or rename columns in the Sheet by hand.
- **Every row has an `id`, `created_at` and `updated_at`.** Records are found by `id`, never by row number, because sorting or deleting rows changes the numbers.
- **Relationships use `<model>_id` columns**, such as `category_id`.
- **Only models touch the Sheet.** Controllers call models, and views only display what they are given.
- **Reads and writes are done in batches**, because calling the Sheet cell by cell is slow.
- **Writes use a lock**, so two people saving at once don't overwrite each other.

A model could look like this (draft syntax):

```js
const Product = defineModel('Product', {
  columns: {
    name: { type: 'string', required: true },
    price: { type: 'number' },
  },
  belongsTo: ['Category'],
});
```

That one definition would drive the Sheet tab, validation and this diagram:

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : has
    CATEGORY {
        string id PK
        string name
        datetime created_at
        datetime updated_at
    }
    PRODUCT {
        string id PK
        string category_id FK
        string name
        number price
        datetime created_at
        datetime updated_at
    }
```

## Roadmap

- [x] Setup guide
- [x] `.clasp.json.example` and `.gitignore`
- [ ] Project skeleton: `src/` and manifest
- [ ] Models: base model, Sheet setup, and create, read, update and delete
- [ ] Controllers and routing
- [ ] Views: layout and first theme
- [ ] Example resource that uses every layer
- [ ] User access: who can sign in and what each person can do
- [ ] Script that generates the Mermaid ER diagram from the models
- [ ] `AGENTS.md` and a PRD template

## Troubleshooting

| Problem | Fix |
|---|---|
| "User has not enabled the Apps Script API" | Turn it on in [user settings](https://script.google.com/home/usersettings), wait a few minutes and try again. |
| clasp warns about the default OAuth client, or login stops working | Log in again with [your own OAuth client](#3-create-your-own-oauth-client). |
| Google blocks the login | Your Workspace admin may restrict third-party apps. Use an **Internal** OAuth client or ask them to allow it. |
| `clasp push` uploads nothing | Check that `rootDir` in `.clasp.json` is `src`, then run `clasp show-file-status`. |
| Changes appear at `/dev` but not `/exec` | `/exec` only changes when you [release](#release-a-new-version). |
| `clasp push` went to the wrong script | Check `scriptId` in `.clasp.json`. Restore the other script by pushing its own code from Git. |
