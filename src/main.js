/**
 * Entry point. Apps Script calls this when someone opens the web app.
 *
 * Browser code can call any global function through google.script.run unless
 * its name ends in an underscore. End helper names with `_` to keep them private.
 */
function doGet(event) {
  return handleRequest_(event);
}
