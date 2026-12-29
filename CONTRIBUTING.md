# Contributing

Bug fixes, new themes and improvements are welcome. For a large change, open an issue first so we can agree on the approach.

## Add a theme

A theme is one file of colours, fonts and shapes. The layout and components are shared, so a theme never needs to change them.

1. Copy `src/views/themes/floating-pill.html` to `src/views/themes/<your-theme>.html`.
2. Change the values, but keep every variable name. Colours are written as `light-dark(light value, dark value)`. Update the comment at the top to describe the look. Then run `node scripts/check-theme.js <your-theme>`, which finds missing variables and colours that are hard to read.
3. Set `theme: '<your-theme>'` in `src/config/app.js` and run `clasp push`.
4. Open the app with `?page=styleguide` at the end of the URL. It shows every component.
5. Take a screenshot of the style guide in light mode and in dark mode, using the switch in the header. Save them as `docs/themes/<your-theme>-light.png` and `docs/themes/<your-theme>-dark.png`. Hide or replace any real names and emails.
6. Add your theme to the [theme gallery](docs/themes/README.md), using the same headings as the others.
7. Set `theme` back to `'floating-pill'` and open a pull request.

A theme is ready to merge when:

- Every colour has a light and a dark value.
- Text has a contrast ratio of at least 4.5:1 against its background, and field borders and focus outlines have at least 3:1. `scripts/check-theme.js` checks this for you.
- It works at phone width.
- It works without downloads. If you add a web font, list system fonts after it.
- It contains no company names, logos or fonts you don't have the right to share.

If a theme needs something the variables can't do, add a variable to `src/views/layouts/components.html` and give it a value in every theme.

## Change the code

- Follow the [conventions in the README](README.md#conventions). In particular, end helper function names with an underscore, so browsers can't call them.
- Print values in views with `<?= ?>`, which escapes HTML. Use `<?!= ?>` only for HTML the app generated itself.
- Test your change in your own Sheet and script. Say in the pull request what you tested.
- If you use an AI coding agent, have it read [AGENTS.md](AGENTS.md) first. Check its work yourself before you open a pull request.
- Never commit `.clasp.json`, login files or real people's data.
