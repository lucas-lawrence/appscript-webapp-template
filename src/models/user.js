/** People who can open the app. They sign in with this Google account. */
const User = defineModel_('User', {
  columns: {
    email: { type: 'string', required: true, unique: true },
    name: { type: 'string' },
    active: { type: 'boolean', default: true },
  },
  belongsTo: ['Role'],
});
