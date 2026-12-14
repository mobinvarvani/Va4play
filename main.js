const { app, BrowserWindow, ipcMain, session, dialog, Tray, Menu, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const refs = new Map();
let win = null, tray = null, quitting = false;

function sendMedia(ch) { if (win && !win.isDestroyed()) win.webContents.send('media', ch); }

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createTray() {
  try {
    tray = new Tray(path.join(__dirname, 'build', 'icon.png'));
    tray.setToolTip('Va4play');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Show Va4play', click: showWindow },
      { type: 'separator' },
      { label: 'Play / Pause', click: () => sendMedia('playpause') },
      { label: 'Next', click: () => sendMedia('next') },
      { label: 'Previous', click: () => sendMedia('prev') },
      { type: 'separator' },
      { label: 'Quit', click: () => { quitting = true; app.quit(); } }
    ]));
    tray.on('click', showWindow);
  } catch (e) { console.error('tray failed:', e); }
}

function registerMediaKeys() {
  const map = [['MediaPlayPause', 'playpause'], ['MediaNextTrack', 'next'], ['MediaPreviousTrack', 'prev']];
  for (const [key, ch] of map) {
    try { globalShortcut.register(key, () => sendMedia(ch)); } catch {}
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 760, minWidth: 860, minHeight: 600,
    backgroundColor: '#000000', autoHideMenuBar: true, icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.loadFile('index.html');
  // closing the window hides to tray; quit from the tray menu
  win.on('close', e => {
    if (!quitting) { e.preventDefault(); win.hide(); }
  });
}

app.whenReady().then(() => {
  // Many sites block hotlinked audio without a Referer: set it to the file's own origin
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['http://*/*', 'https://*/*'] },
    (d, cb) => {
      if (d.resourceType === 'media' || d.resourceType === 'image') {
        try { d.requestHeaders['Referer'] = refs.get(d.url) || new URL(d.url).origin + '/'; } catch {}
        d.requestHeaders['User-Agent'] = UA;
      }
      cb({ requestHeaders: d.requestHeaders });
    }
  );

  ipcMain.handle('fetch', async (_, url) => {
    try {
      const r = await fetch(url, {
        headers: { 'User-Agent': UA, 'Accept-Language': 'fa,en;q=0.8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(12000)
      });
      return { ok: r.ok, url: r.url, html: await r.text() };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  });

  ipcMain.handle('fetchbin', async (_, url) => {
    try {
      const r = await fetch(url, {
        headers: { 'User-Agent': UA },
        redirect: 'follow',
        signal: AbortSignal.timeout(12000)
      });
      if (!r.ok) return { ok: false };
      const buf = Buffer.from(await r.arrayBuffer());
      return { ok: true, b64: buf.toString('base64'), url: r.url };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  });

  ipcMain.handle('setref', (_, u, r) => { if (r) refs.set(u, r); });

  /* ---------- local music: pickers ---------- */
  const AUDIO_EXT = /\.(mp3|m4a|ogg|wav|flac|aac)$/i;

  ipcMain.handle('picklocal', async () => {
    const r = await dialog.showOpenDialog(win, {
      title: 'Add local songs',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Audio', extensions: ['mp3', 'm4a', 'ogg', 'wav', 'flac', 'aac'] }]
    });
    return r.canceled ? [] : r.filePaths.filter(f => AUDIO_EXT.test(f));
  });

  ipcMain.handle('pickfolder', async () => {
    const r = await dialog.showOpenDialog(win, {
      title: 'Add a music folder',
      properties: ['openDirectory']
    });
    if (r.canceled) return [];
    const out = [];
    const walk = (dir, depth) => {
      if (out.length >= 600 || depth > 5) return;
      let ents = [];
      try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const e of ents) {
        if (out.length >= 600) break;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p, depth + 1);
        else if (AUDIO_EXT.test(e.name)) out.push(p);
      }
    };
    for (const d of r.filePaths) walk(d, 0);
    return out;
  });

  /* ---------- local music: ID3v2 tag reader ---------- */
  const syncsafe = b => ((b[0] & 0x7f) << 21) | ((b[1] & 0x7f) << 14) | ((b[2] & 0x7f) << 7) | (b[3] & 0x7f);
  const decText = (buf, enc) => {
    try {
      if (enc === 1) return buf.toString('utf16le').replace(/\uFEFF/, '');
      if (enc === 2) return buf.swap16().toString('utf16le');
      if (enc === 3) return buf.toString('utf8');
      return buf.toString('latin1');
    } catch { return ''; }
  };
  const stripNulls = s => s.replace(/\0+$/g, '').replace(/^\0+/g, '').trim();

  ipcMain.handle('readtags', async (_, file) => {
    try {
      const out = { title: '', artist: '', album: '', img: '' };
      let fd;
      try { fd = fs.openSync(file, 'r'); } catch { return out; }
      const head = Buffer.alloc(10);
      let size = fs.fstatSync(fd).size;
      if (fs.readSync(fd, head, 0, 10, 0) < 10 || head.toString('latin1', 0, 3) !== 'ID3') {
        // try ID3v1 (last 128 bytes)
        if (size > 128) {
          const v1 = Buffer.alloc(128);
          fs.readSync(fd, v1, 0, 128, size - 128);
          if (v1.toString('latin1', 0, 3) === 'TAG') {
            out.title = stripNulls(v1.toString('latin1', 3, 33));
            out.artist = stripNulls(v1.toString('latin1', 33, 63));
          }
        }
        fs.closeSync(fd);
        return out;
      }
      const tagSize = syncsafe(head.subarray(6, 10)) + 10;
      const readLen = Math.min(tagSize, 3 * 1024 * 1024);
      const buf = Buffer.alloc(readLen);
      fs.readSync(fd, buf, 0, readLen, 0);
      fs.closeSync(fd);
      let off = 10;
      const v4 = head[3] >= 4;
      while (off + 10 <= Math.min(tagSize, readLen - 16)) {
        const id = buf.toString('latin1', off, off + 4);
        if (!/^[A-Z0-9]{4}$/.test(id)) break;
        let fsize = v4
          ? syncsafe(buf.subarray(off + 4, off + 8))
          : buf.readUInt32BE(off + 4);
        if (fsize <= 0 || off + 10 + fsize > readLen) break;
        const body = buf.subarray(off + 10, off + 10 + fsize);
        if (id === 'TIT2') out.title = stripNulls(decText(body.subarray(1), body[0]));
        else if (id === 'TPE1') out.artist = stripNulls(decText(body.subarray(1), body[0]));
        else if (id === 'TALB') out.album = stripNulls(decText(body.subarray(1), body[0]));
        else if (id === 'APIC' && !out.img) {
          try {
            let p = 1;
            while (p < body.length && body[p] !== 0) p++;
            const mime = body.toString('latin1', 1, p) || 'image/jpeg';
            p++; // picture type
            const enc = body[0];
            if (enc === 1 || enc === 2) { while (p + 1 < body.length && !(body[p] === 0 && body[p + 1] === 0)) p += 2; p += 2; }
            else { while (p < body.length && body[p] !== 0) p++; p++; }
            if (p < body.length) {
              const img = body.subarray(p);
              if (img.length > 100) out.img = 'data:' + mime + ';base64,' + img.toString('base64');
            }
          } catch {}
        }
        off += 10 + fsize;
      }
      return out;
    } catch {
      return { title: '', artist: '', album: '', img: '' };
    }
  });

  /* ---------- telegram: saved messages (GramJS) ---------- */
  // Public api credentials are flood-banned one by one; these two still validate.
  const TG_PAIRS = [
    { id: 2040, hash: 'b18441a1ff607e10a989891a5462e627' },
    { id: 94575, hash: 'a3406de8d171bb422bb6ddf3bbd800e2' }
  ];
  const tgStore = () => path.join(app.getPath('userData'), 'telegram-session.json');
  const tgDir = () => path.join(app.getPath('userData'), 'TelegramMusic');
  let tgc = null, tgHash = null, tgPhone = '', tgApi = null;
  const tgReadStore = () => { try { return JSON.parse(fs.readFileSync(tgStore(), 'utf8')) || {}; } catch { return {}; } };
  const tgReadSession = () => tgReadStore().session || '';
  const tgWriteStore = (session, api) => { try { fs.writeFileSync(tgStore(), JSON.stringify({ session, api })); } catch {} };
  const tgCleanErr = e => {
    const m = String((e && (e.errorMessage || e.message)) || e);
    const w = /FLOOD_WAIT_(\d+)/.exec(m);
    if (w) return 'Telegram rate limit — try again in ' + Math.ceil(+w[1] / 60) + ' min';
    if (/PHONE_NUMBER_INVALID/.test(m)) return 'Phone number is not valid';
    if (/PHONE_NUMBER_UNOCCUPIED/.test(m)) return 'No Telegram account exists for this number';
    if (/PHONE_CODE_INVALID/.test(m)) return 'The code is wrong — check and try again';
    if (/PHONE_CODE_EXPIRED/.test(m)) return 'The code expired — send a new one';
    if (/FLOOD_WAIT/.test(m)) return 'Too many attempts — wait a few minutes and retry';
    if (/PASSWORD_HASH_INVALID/.test(m)) return 'Wrong 2FA password';
    if (/AUTH_KEY_UNREGISTERED|SESSION_REVOKED/.test(m)) return 'Session was logged out — log in again';
    return m.length > 140 ? m.slice(0, 140) : m;
  };
  async function tgConnect(session, api) {
    const { TelegramClient } = require('telegram');
    const { StringSession } = require('telegram/sessions');
    const p = api || tgApi || TG_PAIRS[0];
    const c = new TelegramClient(new StringSession(session || ''), p.id, p.hash, {
      connectionRetries: 3, requestRetries: 2, useWSS: true, timeout: 15
    });
    await c.connect();
    return c;
  }
  const tgClient = async () => {
    if (tgc) return tgc;
    const st = tgReadStore();
    tgc = await tgConnect(st.session, st.api);
    return tgc;
  };

  ipcMain.handle('tgStatus', () => ({ loggedIn: !!tgReadSession(), phone: tgPhone }));

  ipcMain.handle('tgSendCode', async (_, phone) => {
    const { Api } = require('telegram');
    tgPhone = String(phone).replace(/[\s()-]/g, '');
    let lastErr = null;
    for (const p of TG_PAIRS) {
      try {
        tgc = await tgConnect('', p);
        const res = await tgc.invoke(new Api.auth.SendCode({
          phoneNumber: tgPhone, apiId: p.id, apiHash: p.hash,
          settings: new Api.CodeSettings({})
        }));
        tgHash = res.phoneCodeHash;
        tgApi = p;
        tgWriteStore('', p);
        return { ok: true, phone: tgPhone };
      } catch (e) {
        lastErr = e;
        const m = String((e && (e.errorMessage || e.message)) || e);
        if (/API_ID_INVALID|API_ID_PUBLISHED_FLOOD/.test(m)) { try { await tgc.disconnect(); } catch {} tgc = null; continue; }
        tgApi = p;
        tgWriteStore('', p);
        return { ok: false, error: tgCleanErr(e) };
      }
    }
    return { ok: false, error: tgCleanErr(lastErr) };
  });

  ipcMain.handle('tgVerify', async (_, code, pw) => {
    try {
      const { Api } = require('telegram');
      const p = tgApi || tgReadStore().api || TG_PAIRS[0];
      if (!tgc) return { ok: false, error: 'Session expired — send the code again' };
      if (pw) {
        await tgc.signInWithPassword({ apiId: p.id, apiHash: p.hash }, {
          password: async () => pw,
          onError: err => { throw err; } // stop GramJS's retry loop; surface wrong-password errors
        });
      } else {
        await tgc.invoke(new Api.auth.SignIn({ phoneNumber: tgPhone, phoneCodeHash: tgHash, phoneCode: String(code) }));
      }
      tgWriteStore(tgc.session.save(), p);
      return { ok: true };
    } catch (e) {
      const m = String((e && (e.errorMessage || e.message)) || e);
      if (/SESSION_PASSWORD_NEEDED/.test(m)) return { needPw: true };
      return { ok: false, error: tgCleanErr(e) };
    }
  });

  ipcMain.handle('tgSaved', async () => {
    try {
      const { Api } = require('telegram');
      const c = await tgClient();
      const items = [];
      for await (const m of c.iterMessages('me', { filter: new Api.InputMessagesFilterMusic(), limit: 300 })) {
        const d = m.document;
        if (!d || !String(d.mimeType || '').startsWith('audio')) continue;
        const at = (d.attributes || []).find(a => a.className === 'DocumentAttributeAudio');
        const size = d.size ? (d.size.toNumber ? d.size.toNumber() : Number(d.size)) : 0;
        items.push({
          id: m.id,
          title: (at && at.title) || m.message || 'Audio ' + m.id,
          performer: (at && at.performer) || '',
          duration: (at && at.duration) || 0,
          size, mime: d.mimeType
        });
      }
      return { ok: true, items };
    } catch (e) { return { ok: false, error: tgCleanErr(e) }; }
  });

  ipcMain.handle('tgImport', async (ev, ids) => {
    try {
      const c = await tgClient();
      const dir = tgDir();
      fs.mkdirSync(dir, { recursive: true });
      const out = [];
      let i = 0;
      for (const id of ids) {
        i++;
        const [m] = await c.getMessages('me', { ids: [id] });
        if (!m || !m.document) continue;
        const at = (m.document.attributes || []).find(a => a.className === 'DocumentAttributeAudio');
        const title = ((at && at.title) || m.message || ('audio_' + id)).replace(/[\\/:*?"<>|]/g, '_').slice(0, 80).trim() || ('audio_' + id);
        let ext = String(m.document.mimeType || '').split('/')[1] || 'mp3';
        ext = ext.replace(/[^a-z0-9]/gi, '');
        if (ext === 'mpeg' || ext === 'mpga') ext = 'mp3';
        const file = path.join(dir, title + '_' + id + '.' + ext);
        if (!fs.existsSync(file)) {
          await c.downloadMedia(m, {
            outputFile: file,
            progressCallback: (r, t) => {
              try { ev.sender.send('tgprog', { done: i, total: ids.length, pct: t ? Math.min(100, Math.round(r / t * 100)) : 0, title }); } catch {}
            }
          });
        }
        out.push(file);
        try { ev.sender.send('tgprog', { done: i, total: ids.length, pct: 100, title }); } catch {}
      }
      try { ev.sender.send('tgprog', { done: ids.length, total: ids.length, pct: 100, finished: true }); } catch {}
      return { ok: true, files: out };
    } catch (e) {
      try { ev.sender.send('tgprog', { finished: true }); } catch {}
      return { ok: false, error: tgCleanErr(e) };
    }
  });

  ipcMain.handle('tgLogout', async () => {
    try { if (tgc) { await tgc.invoke(new (require('telegram').Api).auth.LogOut({})); } } catch {}
    try { fs.rmSync(tgStore(), { force: true }); } catch {}
    try { if (tgc) { tgc.destroy(); } } catch {}
    tgc = null; tgHash = null; tgPhone = '';
    return { ok: true };
  });

  createWindow();
  createTray();
  registerMediaKeys();
});

app.on('before-quit', () => { quitting = true; });

app.on('will-quit', () => { try { globalShortcut.unregisterAll(); } catch {} });

app.on('window-all-closed', () => app.quit());
