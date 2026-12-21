(() => {
  const key = 'rti_cookie_notice_v1';
  const read = () => { try { return localStorage.getItem(key) === 'accepted'; } catch { return false; } };
  const save = () => { try { localStorage.setItem(key, 'accepted'); } catch {} };
  const clear = () => { try { localStorage.removeItem(key); } catch {} };
  const panel = document.createElement('section');
  panel.className = 'cookie-notice';
  panel.setAttribute('role','region');
  panel.setAttribute('aria-label','Cookie-Hinweis');
  panel.hidden = true;
  panel.innerHTML = '<div><h2>Cookie-Hinweis</h2><p>Wir verwenden ausschließlich technisch notwendige Funktionen und speichern Ihre Bestätigung im Browser. Weitere Informationen finden Sie in unserer <a href="datenschutz.html">Datenschutzerklärung</a>.</p></div><button type="button" class="btn">Notwendige akzeptieren</button>';
  document.body.append(panel);
  const close = () => { save(); panel.hidden = true; };
  panel.querySelector('button').addEventListener('click', close);
  document.querySelectorAll('[data-cookie-settings]').forEach(button => button.addEventListener('click', () => { clear(); panel.hidden = false; panel.querySelector('button').focus(); }));
  if (!read()) panel.hidden = false;
})();
