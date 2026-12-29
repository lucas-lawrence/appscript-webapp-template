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
  const { page, user } = currentRequest_;
  const html = renderTemplate_('layouts/application', {
    content,
    page,
    user,
    mainMenu: menuFor_(NAVIGATION.main, user),
    footerMenu: menuFor_(NAVIGATION.footer, user),
  });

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

/** Keeps only the menu items this person can open. */
function menuFor_(items, user) {
  if (APP.requireUser !== false && !user) return [];
  return items.filter((item) => hasOwn_(ROUTES, item.page) && canOpen_(ROUTES[item.page], user));
}

/** Returns an icon from src/config/icons.js as HTML. Print it with <?!= ?>. */
function icon_(name) {
  if (!hasOwn_(ICONS, name)) return '';
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

/** First letter of a person's name or email, for their avatar. */
function initial_(user) {
  const [letter = '?'] = (user.name || user.email || '').trim();
  return letter.toUpperCase();
}

/**
 * Returns one form field as HTML. Print it with <?!= ?>.
 *
 *   field_({ name: 'email', label: 'Email', type: 'email', required: true })
 *
 * type: text (default), email, number, textarea, select, toggle, date, datetime
 * Also: value, hint, error, wide (full width), options ([{ value, label }] for select).
 * Values from `date` and `datetime` columns can be passed as they are.
 */
function field_(options) {
  const settings = {
    type: 'text', label: options.name, value: '', hint: '', error: '', required: false, wide: false, options: [], ...options,
  };
  if (settings.value === null || settings.value === undefined) settings.value = '';
  if (typeof settings.value.getTime === 'function') {
    settings.value = Utilities.formatDate(settings.value, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm");
  }
  return renderTemplate_('components/field', { ...settings, id: `field-${settings.name}` });
}
