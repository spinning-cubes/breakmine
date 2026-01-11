import EnumBlockFace from "../../util/EnumBlockFace.js";
import ClientChatPacket from "../network/packet/play/client/ClientChatPacket.js";

class BasicApi {
    constructor(context) {
        this.context = context;
    }

    sendJson(json) {
        // extended class implements
    }
}

class ServerApi extends BasicApi { // server-side
    constructor(context, server) {
        super(context);
        this.server = server;
        this.clients = server?.clients ?? [];
    }

    sendJson(client, json) {
        client.write('chat', {
            message: JSON.stringify({text: JSON.stringify(json)}),
            position: 3
        });
    }
}

class ClientApi extends BasicApi { // client-side
    constructor(context) {
        super(context);
    }

    sendJson(json) {
        this.context.minecraft.networkHandler?.sendPacket(new ClientChatPacket(JSON.stringify({type: 2, json: json})));
    }
}

export default class AddonContext {
    constructor(minecraft, addonMetadata, addonFiles, addonAssets) {
        this.minecraft = minecraft;
        this.metadata = addonMetadata;
        this.files = addonFiles;
        this.assets = addonAssets;
        
        this.minecraft = minecraft;
        this.game = this.minecraft; //backwards compatibilty
        this.worldRenderer = minecraft.worldRenderer;
        this.player = minecraft.player;
        this.MixinSystem = AddonContext.MixinSystem;
    }

    static ServerApi = new ServerApi(this, null); // client doesn't need this

    static ClientApi = new ClientApi(this);

    static MixinSystem = {
        events: new Map(),

        registerEvent(eventName, callback) {
            if (!this.events.has(eventName)) {
                this.events.set(eventName, []);
            }
            this.events.get(eventName).push(callback);
        },

        callEvent(eventName, data) {
            const handlers = this.events.get(eventName);
            if (!handlers) return data;

            let currentData = data;
            for (const handler of handlers) {
                const result = handler(currentData);
                
                if (result && result.data) {
                    currentData = result.data;
                }

                if (result && result.preventOthers) {
                    break;
                }
            }
            return currentData;
        }
    };

    static NotificationSystem = {
        notifications: new Map(),

        registerNotification(eventName, callback) {
            if (!this.notifications.has(eventName)) {
                this.notifications.set(eventName, []);
            }
            this.notifications.get(eventName).push(callback);
        },

        callNotification(eventName, data) {
            const handlers = this.notifications.get(eventName);
            if (!handlers) return;
            for (const handler of handlers) {
                handler(data);
            }
        }
    };

    async loadJSON(filename) {
        const content = this.files.get(filename);
        if (!content) throw new Error(`File not found: ${filename}`);
        return JSON.parse(content);
    }

    getFile(filename) {
        return this.files.get(filename);
    }

    enumBlockFace() {
        return EnumBlockFace;
    }

    getAsset(assetPath) {
        return this.assets.get(assetPath);
    }

    hasAsset(assetPath) {
        return this.assets.has(assetPath);
    }

    async registerBlockTextureFromAsset(assetPath, blockName) {
        const blob = this.getAsset(assetPath);
        if (!blob) throw new Error(`Asset not found: ${assetPath}`);
        
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const img = new Image();
                    img.onload = () => {
                        const textureIndex = this.minecraft.registerCustomBlockTexture(img, blockName);
                        resolve(textureIndex);
                    };
                    img.onerror = () => reject(new Error(`Failed to load image: ${assetPath}`));
                    img.src = e.target.result;
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error(`Failed to read asset: ${assetPath}`));
            reader.readAsDataURL(blob);
        });
    }

    async importExtendedClass(filename) {
        const moduleCode = this.files.get(`extended/${filename}`);
        if (!moduleCode) {
            throw new Error(`Extended class not found: extended/${filename}`);
        }

        if (!window.Block || !window.BlockRegistry) {
            throw new Error(`Block or BlockRegistry not available as globals!`);
        }

        const wrappedCode = `
            (function() {
                const exports = {};
                const Block = window.Block;
                const BlockRegistry = window.BlockRegistry;
                ${moduleCode}
                return exports;
            })()
        `;
        
        try {
            const resultExports = eval(wrappedCode);
            return resultExports;
        } catch (err) {
            throw new Error(`Failed to load extended class ${filename}: ${err.message}`);
        }
    }

    rebuildTextureAtlas() {
        this.minecraft.rebuildTextureAtlas();
    }

    getTextureStitcherDiagnostics() {
        return this.minecraft.getTextureStitcherDiagnostics();
    }
}
