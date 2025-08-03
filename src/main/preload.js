const { contextBridge } = require('electron');

// Minimal preload script - no PDF export needed with blob approach
contextBridge.exposeInMainWorld('electronAPI', {
  // Future APIs can be added here if needed
});