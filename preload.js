const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  fetch: (u) => ipcRenderer.invoke('fetch', u),
  fetchbin: (u) => ipcRenderer.invoke('fetchbin', u),
  setRef: (u, r) => ipcRenderer.invoke('setref', u, r),
  pickLocal: () => ipcRenderer.invoke('picklocal'),
  pickFolder: () => ipcRenderer.invoke('pickfolder'),
  readTags: (f) => ipcRenderer.invoke('readtags', f),
  tgStatus: () => ipcRenderer.invoke('tgStatus'),
  tgSendCode: (p) => ipcRenderer.invoke('tgSendCode', p),
  tgVerify: (c, pw) => ipcRenderer.invoke('tgVerify', c, pw),
  tgSaved: () => ipcRenderer.invoke('tgSaved'),
  tgImport: (ids) => ipcRenderer.invoke('tgImport', ids),
  tgLogout: () => ipcRenderer.invoke('tgLogout'),
  tgProgress: (cb) => { ipcRenderer.removeAllListeners('tgprog'); ipcRenderer.on('tgprog', (_, d) => cb(d)); },
  onMedia: (cb) => { ipcRenderer.removeAllListeners('media'); ipcRenderer.on('media', (_, ch) => cb(ch)); }
});
