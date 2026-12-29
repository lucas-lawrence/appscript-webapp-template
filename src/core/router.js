/** The request being handled. Apps Script runs each request separately. */
let currentRequest_ = null;

/** Checks access, finds the controller action for a request and returns its page. */
function handleRequest_(event) {
  const params = (event && event.parameter) || {};
  const page = params.page || DEFAULT_PAGE;
  currentRequest_ = { page, params, user: null };

  try {
    // Anything except an explicit false keeps the check on.
    if (APP.requireUser !== false) {
      currentRequest_.user = currentUser_();
      if (!currentRequest_.user) return renderNoAccess_();
    }

    // Own keys only, so ?page=constructor is a 404 and not a built-in property.
    if (!hasOwn_(ROUTES, page)) {
      return render_('errors/not_found', { title: 'Page not found' });
    }

    if (!canOpen_(page, currentRequest_.user)) return renderNoAccess_();

    const route = ROUTES[page];
    const action = typeof route === 'function' ? route : route.action;
    return action(currentRequest_);
  } catch (error) {
    // Full details go to the logs. The user sees a general message.
    console.error(`Error on page "${page}": ${(error && error.stack) || error}`);
    if (error && error.name === 'DatabaseAccessError') return renderNoAccess_();
    if (error && error.name === 'SetupError') {
      return render_('errors/setup_needed', { title: 'Setup needed' });
    }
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
