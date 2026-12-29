const UsersController = {
  index(request) {
    const roleNames = {};
    Role.all().forEach((role) => { roleNames[role.id] = role.name; });
    const users = User.all().map((user) => ({ ...user, role: roleNames[user.role_id] || 'No role' }));
    return render_('users/index', { title: 'Users', users });
  },
};
