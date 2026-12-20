(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var LN = C.Plugins.LocalNotifications;
  var perm = 'default';
  LN.checkPermissions().then(function (r) {
    perm = r.display === 'granted' ? 'granted' : (r.display === 'denied' ? 'denied' : 'default');
  });
  function NativeNotification(title, opts) {
    opts = opts || {};
    LN.schedule({ notifications: [{
      id: Math.floor(Date.now() % 2147483647),
      title: title,
      body: opts.body || '',
      smallIcon: 'ic_stat_saha360'
    }]});
  }
  Object.defineProperty(NativeNotification, 'permission', { get: function () { return perm; } });
  NativeNotification.requestPermission = function () {
    return LN.requestPermissions().then(function (r) {
      perm = r.display === 'granted' ? 'granted' : 'denied';
      return perm;
    });
  };
  window.Notification = NativeNotification;
})();
