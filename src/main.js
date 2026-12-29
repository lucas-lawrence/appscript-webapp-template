/**
 * The line below limits the app's permission to its own Sheet, not every
 * spreadsheet in the user's account.
 *
 * @OnlyCurrentDoc
 */

/**
 * Entry point. Apps Script calls this when someone opens the web app.
 *
 * Browser code can call any global function through google.script.run unless
 * its name ends in an underscore. End helper names with `_` to keep them private.
 */
function doGet(event) {
  return handleRequest_(event);
}
