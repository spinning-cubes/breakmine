const { contextBridge, ipcRenderer } = require('electron');

// --- Console Overrides (Previous implementation retained for standard console logs) ---
const consoleLevels = ['log', 'error', 'warn'];
const originalConsole = console;

// Helper to safely serialize arguments for IPC
const serializeArgs = (args) => {
    return args.map(arg => {
        if (typeof arg === 'object' && arg !== null) {
            try {
                return JSON.stringify(arg);
            } catch (e) {
                return arg.toString ? arg.toString() : '[Object/Non-Serializable]';
            }
        }
        return String(arg);
    });
};

for (const level of consoleLevels) {
    const originalFn = originalConsole[level];
    
    // Override the function to send a message to main.js
    originalConsole[level] = (...args) => {
        try {
            // Send standard console logs with 'default' level
            ipcRenderer.send('console-message', level, ...serializeArgs(args));
        } catch (ipcError) {
            originalFn.apply(originalConsole, ['[IPC_ERROR]', ipcError, ...args]);
        }
        
        // Always call the original function to display in the renderer's DevTools
        originalFn.apply(originalConsole, args);
    };
}
// ---------------------------------------------------------------------------------


contextBridge.exposeInMainWorld('electronAPI', {
    onAssetRequest: () => {
        ipcRenderer.removeAllListeners('renderer-file-request');
        
        ipcRenderer.on('renderer-file-request', (event, fileName) => {
            const modloadElement = document.getElementById('modload');
            if (modloadElement) {
                modloadElement.innerHTML += `<span class="log-entry">[AssetLoader] ${fileName}</span><br>`;
                modloadElement.scrollTop = modloadElement.scrollHeight;
            }
        });
    },

    /**
     * Exposes a specific function for game.html to send logs to the main process.
     * Use like: window.electronAPI.logToMain('info', 'My game is starting!');
     * @param {string} level - The log level (e.g., 'info', 'error', 'warn')
     * @param {...any} args - The messages to log
     */
    logToMain: (level, ...args) => {
        // Use a different channel ('renderer-log') to distinguish from the automatic console overrides
        ipcRenderer.send('renderer-log', level, ...serializeArgs(args));
    }
});
