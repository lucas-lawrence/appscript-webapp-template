/** Finds the controller action for a request and returns its page. */
function handleRequest_(event) {
  const params = (event && event.parameter) || {};
  const page = params.page || DEFAULT_PAGE;

  // Own keys only, so ?page=constructor is a 404 and not a built-in property.
  if (!Object.prototype.hasOwnProperty.call(ROUTES, page)) {
    return render_('errors/not_found', { title: 'Page not found' });
  }

  try {
    return ROUTES[page]({ page, params });
  } catch (error) {
    // Full details go to the logs. The user sees a general message.
    console.error(`Error on page "${page}": ${(error && error.stack) || error}`);
    return render_('errors/server_error', { title: 'Something went wrong' });
  }
}

/** Builds a link to a page: urlFor_('products/show', { id: 'abc' }) */
function urlFor_(page, params = {}) {
  const query = Object.entries({ page, ...params })
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  return `${ScriptApp.getService().getUrl()}?${query}`;
}
