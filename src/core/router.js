/** Checks access, finds the controller action for a request and returns its page. */
function handleRequest_(event) {
  const params = (event && event.parameter) || {};
  const page = params.page || DEFAULT_PAGE;

  try {
    // Anything except an explicit false keeps the check on.
    const user = APP.requireUser === false ? null : currentUser_();
    if (APP.requireUser !== false && !user) return renderNoAccess_();

    // Own keys only, so ?page=constructor is a 404 and not a built-in property.
    if (!hasOwn_(ROUTES, page)) {
      return render_('errors/not_found', { title: 'Page not found' });
    }

    const route = typeof ROUTES[page] === 'function' ? { action: ROUTES[page] } : ROUTES[page];
    if (route.roles && !(user && route.roles.includes(user.role))) return renderNoAccess_();

    return route.action({ page, params, user });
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
