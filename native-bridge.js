/* Sahə360 · yalnız Android tətbiqində (Capacitor) işləyir; brauzerdə heç nə etmir */
(function () {
  try {
    var C = window.Capacitor;
    if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
    var P = C.Plugins && C.Plugins.PushNotifications;
    if (!P) return;
    var devTok = null, sentFor = null;
    P.addListener('registration', function (t) { devTok = t && t.value; });
    P.addListener('registrationError', function (e) { console.warn('[push] qeydiyyat xətası', e); });
    /* arxa fonda gələn push üçün kanal: səs res/raw/notify.wav faylından (cihazın standart səsi deyil).
       Android kanalın səsini yaradıldıqdan sonra dəyişmir; səsi dəyişsəniz id-ni dəyişin (məs. a360_msg2) */
    if (P.createChannel) P.createChannel({
      id: 'a360_msg', name: 'Mesajlar', description: 'Tətbiqin öz bildiriş səsi',
      importance: 5, visibility: 1, sound: 'notify.wav', vibration: true
    }).catch(function () {});
    /* elan/bildiriş kanalı: səs res/raw/notif.mp3 faylından.
       Fayl APK-da olmalıdır; səsi dəyişsəniz id-ni dəyişin (məs. a360_notif2) və send-push-da da yeniləyin */
    if (P.createChannel) P.createChannel({
      id: 'a360_notif', name: 'Bildirişlər', description: 'Platforma elanları',
      importance: 5, visibility: 1, sound: 'notif.mp3', vibration: true
    }).catch(function () {});
    P.requestPermissions().then(function (r) {
      if (r && r.receive === 'granted') P.register();
    }).catch(function () {});
    /* giriş edildikdən sonra tokeni serverə yaz (tətbiqin öz TOK və sbRpc-sindən istifadə olunur) */
    setInterval(function () {
      try {
        if (!devTok || typeof TOK === 'undefined' || !TOK || typeof sbRpc !== 'function') return;
        var key = devTok + '|' + TOK;
        if (sentFor === key) return;
        sbRpc('app_push_register', { p: { token: devTok, platform: 'android' } }, TOK).then(function (j) {
          if (j && !j.error) sentFor = key;
        }).catch(function () {});
      } catch (e) {}
    }, 5000);
  } catch (e) { console.warn('[native-bridge]', e); }
})();
