import * as ImportedJSZip from './JSZip.js';
import { createErrorWindow } from './WindowDraggable.js';
import AddonContext from './addon/AddonContext.js';

const processAndUploadMod = async (zipBlob, game) => {
    try {
        let JSZipConstructor = ImportedJSZip.default || ImportedJSZip;
        
        if (typeof JSZipConstructor.loadAsync !== 'function' && typeof window.JSZip === 'function') {
            JSZipConstructor = window.JSZip;
            console.info('Using JSZip from global window scope.');
        } else if (typeof JSZipConstructor.loadAsync === 'function') {
            console.info('Using JSZip from module scope.');
        } else {
            throw new Error("JSZip library not found on module export or global scope.");
        }
        
        console.log('Starting mod processing...');
        const zip = await JSZipConstructor.loadAsync(zipBlob);
        
        let hasModJson = false;
        let modName = 'Unnamed Mod';
        let modMetadata = {};
        
        const addonFiles = new Map(); // filename -> content
        const addonAssets = new Map(); // assetPath -> blob
        const filePromises = [];

        zip.forEach((relativePath, zipEntry) => {
            if (!zipEntry.dir) {
                const fileKey = relativePath;
                const blobPromise = zipEntry.async("blob");

                if (fileKey === 'mod.json') {
                    hasModJson = true;
                    
                    filePromises.push(blobPromise.then(b => {
                        return new Promise((resolve) => {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                                try {
                                    modMetadata = JSON.parse(e.target.result);
                                    modName = modMetadata.name || 'Unnamed Mod';
                                    addonFiles.set('mod.json', e.target.result);
                                } catch(err) {
                                    console.error("Failed to parse mod.json:", err);
                                }
                                resolve();
                            };
                            reader.readAsText(b);
                        });
                    })); 
                } else if (fileKey === 'main.js') {
                    filePromises.push(blobPromise.then(b => {
                        return new Promise((resolve) => {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                                addonFiles.set('main.js', e.target.result);
                                resolve();
                            };
                            reader.readAsText(b);
                        });
                    }));
                } else if (fileKey.startsWith('extended/')) {
                    // Store extended class files
                    filePromises.push(blobPromise.then(b => {
                        return new Promise((resolve) => {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                                addonFiles.set(fileKey, e.target.result);
                                resolve();
                            };
                            reader.readAsText(b);
                        });
                    }));
                } else if (fileKey.startsWith('src/') || fileKey.endsWith('.js')) {
                    // Store source files that aren't main.js or extended
                    filePromises.push(blobPromise.then(b => {
                        return new Promise((resolve) => {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                                addonFiles.set(fileKey, e.target.result);
                                resolve();
                            };
                            reader.readAsText(b);
                        });
                    }));
                } else if (fileKey.startsWith('assets/')) {
                    // Store asset files (images, sounds, etc.)
                    filePromises.push(blobPromise.then(b => {
                        addonAssets.set(fileKey, b);
                        return Promise.resolve();
                    }));
                }
            }
        });

        await Promise.all(filePromises);

        if (!hasModJson) {
            throw new Error("Mod must contain a 'mod.json' file in its root.");
        }
        
        if (!addonFiles.has('main.js')) {
            throw new Error("Mod must contain a 'main.js' file in its root.");
        }

        // Create addon context and load addon
        const addonContext = new AddonContext(game, modMetadata, addonFiles, addonAssets);
        game.addNewAddonFromContext(addonContext);
        
        console.log(`Mod uploaded successfully. Name: ${modName}`);

    } catch (error) {
        console.error(`Mod Processing Error: ${error.message}`);
        throw error;
    }
}

// --- Public API Functions (Exported) ---

/** * Prompts the user to select a mod ZIP file, uploads it, and then notifies the user to reload.
 */
export const promptAndApplyMod = (game) => {
    console.log('Prompting user for mod file...');
    
    // Create a temporary, hidden file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.jmf';
    input.style.display = 'none';

    // Set up the change listener
    input.onchange = async (event) => {
        const file = event.target.files[0];
        if (file) {
            await processAndUploadMod(file, game);
        }
        
        document.body.removeChild(input);
    };

    document.body.appendChild(input);
    input.click();
}

export const applyModFromUrl = async (url, game) => {
    if (!url) {
        throw new Error("URL must be provided.");
    }

    console.log(`Fetching mod from URL: ${url}`);
    
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error fetching mod: status ${response.status}`);
    }
    
    const blob = await response.blob();
    return processAndUploadMod(blob, game);
}

export const applyModFromBlob = (zipBlob, game) => {
    if (!(zipBlob instanceof Blob)) {
        throw new Error("Input must be a Blob or File object.");
    }
    return processAndUploadMod(zipBlob, game);
}