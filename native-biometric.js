(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var NB = C.Plugins.NativeBiometric;
  var SERVER = 'aa1baza-sistemi.github.io';

  window.A360Bio = {
    available: async function () {
      try { var r = await NB.isAvailable({ useFallback: false }); return !!r.isAvailable; }
      catch (e) { return false; }
    },
    verify: async function () {
      try {
        await NB.verifyIdentity({
          reason: 'Giriş üçün barmaq izini təsdiqləyin',
          title: 'Sahə360',
          subtitle: 'Barmaq izi ilə giriş',
          negativeButtonText: 'Ləğv et',
          maxAttempts: 3
        });
        return true;
      } catch (e) { return false; }
    },
    save: async function (username, password) {
      await NB.setCredentials({ username: username, password: password, server: SERVER });
    },
    get: async function () {
      try { return await NB.getCredentials({ server: SERVER }); }
      catch (e) { return null; }
    },
    clear: async function () {
      try { await NB.deleteCredentials({ server: SERVER }); } catch (e) {}
    }
  };
})();
