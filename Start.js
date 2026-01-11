import Minecraft from './net/minecraft/client/Minecraft.js';
import * as aesjs from '../../libraries/aes.js';

// Check for the global constant defined by Webpack's DefinePlugin
const IS_WEBPACK_BUNDLE = typeof __WEBPACK_BUILD__ !== 'undefined';
let TEXTURE_ASSET_MAP = {};

if (IS_WEBPACK_BUNDLE) {
    // CAUTION: This path must be correct relative to Start.js (src/js/)
    const textureContext = require.context('../resources/', true, /\.(png|jpe?g|gif|svg)$/);
    
    textureContext.keys().forEach(key => {
        const basePath = key.replace('./', 'src/resources/');
        TEXTURE_ASSET_MAP[basePath] = textureContext(key); 
    });
}

class Start {
    
    // Utility to get the correct path based on environment
    resolveAssetPath(originalPath) {
        if (IS_WEBPACK_BUNDLE) {
            return TEXTURE_ASSET_MAP[originalPath] || originalPath;
        } else {
            return originalPath;
        }
    }

    loadTextures(textures) {
        const resources = {};
        let index = 0;

        return textures.reduce((currentPromise, texturePath) => {
            return currentPromise.then(() => {
                return new Promise((resolve, reject) => {
                    let image = new Image();
                    
                    const originalPath = "src/resources/" + texturePath;
                    image.src = this.resolveAssetPath(originalPath); 
                    
                    image.onload = () => resolve();
                    image.onerror = (e) => reject(new Error(`Failed to load: ${texturePath}`));
                    
                    resources[texturePath] = image;
                    index++;
                });
            });
        }, Promise.resolve()).then(() => {
            return resources;
        });
    }

    async launch(canvasWrapperId) {
        // Load textures
        const resources = await this.loadTextures([
            "misc/grasscolor.png", "gui/font.png", "gui/gui.png", "gui/background.png", "gui/icons.png",
            "terrain/terrain.png", "terrain/sun.png", "terrain/moon.png", "char.png", "gui/title/minecraft.png",
            "gui/title/background/panorama_0.png", "gui/title/background/panorama_1.png", "gui/title/background/panorama_2.png", 
            "gui/title/background/panorama_3.png", "gui/title/background/panorama_4.png", "gui/title/background/panorama_5.png",
            "gui/container/creative.png", "gui/container/inventory.png", "gui/container/crafting_table.png", 
            "gui/heart.png", "gui/heartHalf.png", "gui/heartEmpty.png"
        ]);
		
        setTimeout(function() {
			document.getElementById("background").style.display = "block";
			document.getElementById("modload").style.display = "none";
			document.body.style.backgroundColor = "#fff";
			setTimeout(function() {
				document.getElementById("vfslogo").style.display = "none";
				window.app = new Minecraft(canvasWrapperId, resources);
			}, 1000);
		}, 1000);
    }
}

// Listen on history back
window.addEventListener('pageshow', function (event) {
    if (window.app) {
        if (!window.app.running) {
            window.location.reload();
        }
    } else {
        new Start().launch("canvas-container");
    }
});

export function requireX(module) {
    return window[module];
}