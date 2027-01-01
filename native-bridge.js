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
    /* gələn zəng kanalı: səs res/raw/call.mp3 */
    if (P.createChannel) P.createChannel({
      id: 'a360_call', name: 'Zənglər', description: 'Gələn zəng səsi',
      importance: 5, visibility: 1, sound: 'call.mp3', vibration: true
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

/* APK yeniləməsi: version.json-dakı "apk" bölməsi quraşdırılmış versiyadan yenidirsə zolaq göstərilir */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var U = C.Plugins && C.Plugins.ApkUpdater;
  if (!U) return; /* köhnə APK: yeniləmə modulu yoxdur */
  var bar = null;
  function num(v) { var a = String(v).split('.'); return (+a[0] || 0) * 1e6 + (+a[1] || 0) * 1e3 + (+a[2] || 0); }
  function show(apk) {
    if (bar || !document.body) return;
    bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:2147483002;display:flex;align-items:center;gap:10px;padding:12px;border-radius:14px;background:#0b7a43;color:#fff;font:600 14px system-ui,sans-serif';
    var t = document.createElement('span'); t.style.flex = '1';
    var text = 'Tətbiqin yeni versiyası: ' + apk.v + (apk.note ? ' · ' + apk.note : '');
    t.textContent = text;
    var b = document.createElement('button'); b.textContent = 'Yenilə';
    b.style.cssText = 'border:0;border-radius:8px;padding:9px 16px;background:#fff;color:#0b7a43;font:700 14px system-ui,sans-serif';
    b.onclick = function () {
      b.disabled = true; t.textContent = 'Yüklənir…';
      U.install({ url: apk.url }).then(function () {
        b.disabled = false; t.textContent = text;
      }).catch(function (e) {
        b.disabled = false;
        t.textContent = e && e.code === 'PERMISSION' ? 'İcazəni açın, geri qayıdıb yenə «Yenilə» basın' : 'Yüklənmədi, yenidən cəhd edin';
      });
    };
    bar.appendChild(t); bar.appendChild(b); document.body.appendChild(bar);
  }
  function check() {
    U.info().then(function (i) {
      return fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j.apk && num(j.apk.v) > num(i.version)) show(j.apk); });
    }).catch(function () {});
  }
  setTimeout(check, 4000);
  setInterval(check, 10 * 60 * 1000);
})();
