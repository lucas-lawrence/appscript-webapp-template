/**
 * Maps the `page` URL parameter to a controller action.
 *
 *   <app url>                      -> 'home'
 *   <app url>?page=products/show   -> 'products/show'
 *
 * To limit a page to certain roles, use { roles: [...], action: ... }.
 *
 * Keep the `(request) =>` wrapper. Apps Script loads files one after another,
 * so a controller may not exist yet when this file is read.
 */
const ROUTES = {
  'home': (request) => HomeController.index(request),
  'users': { roles: ['admin'], action: (request) => UsersController.index(request) },
  'styleguide': (request) => StyleguideController.index(request),
};

const DEFAULT_PAGE = 'home';
