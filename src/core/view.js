/**
 * Renders src/views/<view>.html inside the shared layout.
 * Each key in `data` becomes a variable in the view.
 *
 * In views, use <?= value ?> to print data. It escapes HTML.
 * Only use <?!= value ?> for HTML the app generated itself.
 */
function render_(view, data = {}) {
  const title = data.title ? `${data.title} | ${APP.name}` : APP.name;
  const content = renderTemplate_(view, data);
  const html = renderTemplate_('layouts/application', { content });

  return HtmlService.createHtmlOutput(html)
    .setTitle(title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Renders one view file to an HTML string, without the layout. */
function renderTemplate_(view, data = {}) {
  const template = HtmlService.createTemplateFromFile(`views/${view}`);
  Object.assign(template, data);
  return template.evaluate().getContent();
}
