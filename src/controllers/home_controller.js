const HomeController = {
  index(request) {
    return render_('home/index', { title: 'Home', user: request.user });
  },
};
