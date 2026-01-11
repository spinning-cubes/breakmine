import Timer from "../util/Timer.js";
import RecipeRegistry from "./inventory/recipes/RecipeRegistry.js";
import GameSettings from "./GameSettings.js";
import GameWindow from "./GameWindow.js";
import WorldRenderer from "./render/WorldRenderer.js";
import ScreenRenderer from "./render/gui/ScreenRenderer.js";
import ItemRenderer from "./render/gui/ItemRenderer.js";
import TooltipRenderer from "./render/gui/TooltipRenderer.js";
import StackRenderer from "./render/gui/StackRenderer.js";
import IngameOverlay from "./gui/overlay/IngameOverlay.js";
import SoundManager from "./sound/SoundManager.js";
import generateUsername from "./UsernameGenerator.js";
import StickyKeysEasterEgg from "./easter_eggs/StickyKeys.js";
import Block from "./world/block/Block.js";
import BoundingBox from "../util/BoundingBox.js";
import World from "./world/World.js";
import ChunkProviderGenerate from "./world/provider/ChunkProviderGenerate.js";
import {BlockRegistry} from "./world/block/BlockRegistry.js";
import FontRenderer from "./render/gui/FontRenderer.js";
import GrassColorizer from "./render/GrassColorizer.js";
import GuiMainMenu from "./gui/screens/GuiMainMenu.js";
import GuiLoadingScreen from "./gui/screens/GuiLoadingScreen.js";
import * as THREE from "../../../../../libraries/three.module.js";
import ParticleRenderer from "./render/particle/ParticleRenderer.js";
import GuiChat from "./gui/screens/GuiChat.js";
import GuiError from "./gui/screens/GuiError.js";
import CommandHandler from "./command/CommandHandler.js";
import GuiContainerCreative from "./gui/screens/container/GuiContainerCreative.js";
import GuiContainerSurvival from "./gui/screens/container/GuiContainerSurvival.js";
import GameProfile from "../util/GameProfile.js";
import UUID from "../util/UUID.js";
import FocusStateType from "../util/FocusStateType.js";
import Session from "../util/Session.js";
import { applyModFromUrl, promptAndApplyMod } from './ModLoader.js';
import { createErrorWindow } from './WindowDraggable.js';
import PlayerController from "./network/controller/PlayerController.js";
import ItemEntity from "./entity/ItemEntity.js";
import Random from "../util/Random.js";
import Long from "../../../../../libraries/long.js";
import PlayerControllerMultiplayer from "./network/controller/PlayerControllerMultiplayer.js";
import PlayerControllerLAN from "./network/controller/PlayerControllerLAN.js";
import Filesystem from "../util/Filesystem.js";
import VoxelPeer from "../../../com/vp2p/VoxelPeer.js";
import PlayerEntity from "./entity/PlayerEntity.js";
import ConsoleOverlay from "./gui/overlay/ConsoleOverlay.js";
import GuiReportPlayer from "./gui/screens/GuiReportPlayer.js";

// "LAN" here is actually VP2P protocol on WebRTC.
// (c) 2026 Kai W. Randall

export default class Minecraft {

    static MODE = 1; //0=regular,1=dev,2=nomenu,3=demo
    static DISPLAY_DEV = false;

    static VERSION = "1.9.7";
    static URL_GITHUB = "";
    static PROTOCOL_VERSION = 47; //758;

    static BUILD_VERSION = Math.floor(Math.random() * (99999 - 10000 + 1)) + 10000; // :P

    // TODO Add to settings
    static PROXY = {
        "url": "ws://147.185.221.29:62017/"
    };
    
    static SIGNAL = {
        "url": "ws://127.0.0.1:8765/"
    };

    static changeProxy(url) {
        Minecraft.PROXY = url;
    }

    // TODO make a config file
    static WHATS_NEW = {
        "display": false,
        "message": ""
    };

    /**
     * Create Breakmine instance and render it on a canvas
     */
    constructor(canvasWrapperId, resources) {
        console.log(`Breakmine ${Minecraft.VERSION} (${Minecraft.PROTOCOL_VERSION}), build ${Minecraft.BUILD_VERSION}`);

        this.resources = resources;
    
        this.currentScreen = null;
        this.loadingScreen = null;
        this.world = null;
        this.player = null;
        this.playerController = null;
        this.fps = 0;
        this.maxFps = 0;

        this.fs = new Filesystem();

        this.consoleOverlay = new ConsoleOverlay(this);

        this.blockHitCount = 0;
        this.lastHitX = 0;
        this.lastHitY = 0;
        this.lastHitZ = 0;
    
        window.onerror = (message, source, lineno, colno, error) => {
            // Prevent the browser's default error handling
            console.error(error.stack);
            event.preventDefault();
            const errorMessage = error.stack;
            this.displayErrorScreen(errorMessage, `${source} @ ${lineno}:${colno}`);
            return true;
        };

        // Tick timer
        this.timer = new Timer(20);

        this.settings = new GameSettings();
        this.settings.load();

        this.recipeRegistry = null;

        // Load session from settings
        if (this.settings.session === null) {
            let username = generateUsername();
            let profile = new GameProfile(UUID.randomUUID(), username);
            this.setSession(new Session(profile, ""));
        } else {
            this.setSession(Session.fromJson(this.settings.session));
        }

        // Create window and world renderer
        this.window = new GameWindow(this, canvasWrapperId);

        // Create renderers
        this.worldRenderer = new WorldRenderer(this, this.window);
        this.screenRenderer = new ScreenRenderer(this, this.window);
        this.itemRenderer = new ItemRenderer(this, this.window);

        // Create current screen and overlay
        this.ingameOverlay = new IngameOverlay(this, this.window);

        // Command handler
        this.commandHandler = new CommandHandler(this);

        this.frames = 0;
        this.lastTime = Date.now();

        // World name/data
        this.worldName = 'New_World';
        this.worldData = {};

        // Create all blocks
        BlockRegistry.create();

        // Expose Block and BlockRegistry to window for addons
        window.Block = Block;
        window.BlockRegistry = BlockRegistry;

        this.itemRenderer.initialize();

        // Create font renderer
        this.fontRenderer = new FontRenderer(this);

        // Grass colorizer
        this.grassColorizer = new GrassColorizer(this);

        this.particleRenderer = new ParticleRenderer(this);

        // Tooltip renderer
        this.tooltipRenderer = new TooltipRenderer(this, this.window.canvasTooltips);

        // Item stack renderer
        this.stackRenderer = new StackRenderer(this, this.window.canvasToptext);

        // Update window size
        this.window.updateWindowSize();

        // Create sound manager
        this.soundManager = new SoundManager();

        if (Minecraft.MODE === 2) {
            let seed = "";
            if (seed.length === 0) {
                seed = new Random().nextLong();
            } else if (isNaN(seed)) {
                let h = 0;
                for (let i = 0; i < seed.length; i++) {
                    h = 31 * h + seed.charCodeAt(i);
                }
                seed = Long.fromNumber(h);
            }
            console.log(seed);
            let world = new World(this);
            world.setChunkProvider(new ChunkProviderGenerate(world, seed, 1)); //0=regular,1=flat,2=amplified
            world.getChunkProvider().findSpawn();

            this.playerController = new PlayerController(this);
            this.loadWorld(world, 1); //0=survival,1=creative
        } else {
            this.displayScreen(new GuiMainMenu());
        }

        // Addons
        this.addons = [];
        this.modList = [];

        // Shader stuff
        this.defaultVertShader = `varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
            }
        `;
        
        this.defaultFragShader = `#include <common>
            uniform float intensity;
            uniform bool grayscale;
            uniform float time;
            uniform sampler2D tDiffuse;
            varying vec2 vUv;
            void main() {
                vec4 base = texture2D( tDiffuse, vUv );
                vec3 color = base.rgb;
                color = mix( base.rgb, color, intensity );
                float v = (base.r +base.g + base.b) / 3.0;
                if (grayscale) {
                    color = vec3( v ); // assuming linear-srgb
                }
                gl_FragColor = vec4( color, base.a );
            }
        `;
            
        this.vertShader = this.defaultVertShader;
        this.fragShader = this.defaultFragShader;

        this.voxelPeer = null;

        this.toggleX = false;

        // Initialize
        this.init();
    }

    newSessionFromUsername(username) {
        let profile = new GameProfile(UUID.randomUUID(), username);
        this.setSession(new Session(profile, ""));
        this.settings.save();
    }

    addNewAddonFromJs(js) {
        let gotAddonClass = eval(js);
        let gotAddon = new gotAddonClass(this);
        gotAddon.init();
        this.registerAddon(gotAddon);
    }

    addNewAddonFromContext(addonContext) {
        const mainJs = addonContext.files.get('main.js');
        if (!mainJs) {
            throw new Error("Addon missing main.js");
        }
        
        try {
            const modJson = JSON.parse(addonContext.files.get('mod.json'));
            if (!modJson) {
                throw new Error("Addon missing mod.json");
            }
            this.modList.push({
                name: modJson.name ?? "Unknown mod",
                author: modJson.author ?? "Unknown author",
                version: modJson.version ?? "v1.0.0",
                desc: modJson.description ?? "No description",
                id: modJson.id ?? modJson.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
            });
        } catch(e) {
            throw new Error(e);
        }

        // addon context
        const contextCode = `
            (function(addonContext) {
                const minecraft = addonContext.minecraft;
                const game = addonContext.minecraft;
                
                ${mainJs}
            })
        `;

        try {
            const addonFn = eval(`(${contextCode})`);
            addonFn(addonContext);
        } catch (err) {
            console.error("Error loading addon:", err);
            throw err;
        }
    }

    handlePortalPlace(event) {
        if (this.currentScreen !== null) return;
        
        const isLeft = event.button === 0; // Blue portal
        const isRight = event.button === 2; // Orange portal
        
        if (!isLeft && !isRight) return;
        
        const player = this.player;
        if (!player) return;

        const hitResult = player.rayTrace(7.0, this.timer.partialTicks); 

        if (hitResult && hitResult.face) {
            const portalType = isLeft ? 'blue' : 'orange';
            this.worldRenderer.placePortal(portalType, hitResult);
        }
    }

    openWorldToLAN() {
        if (this.world === null || this.voxelPeer !== null) {
            console.warn("World must be loaded or peer already active.");
            console.warn(this.world, this.voxelPeer);
            return;
        }

        const signalingUrl = Minecraft.SIGNAL.url;
        const roomName = this.session.getProfile().getUsername();
        
        this.addMessageToChat(`Opening world for: ${roomName} via ${signalingUrl}`);

        const onOpen = () => {
            this.addMessageToChat("P2P Host connection established.");
            console.log("P2P Host connection established.");
            this.playerController = new PlayerControllerLAN(this, this.voxelPeer);
            this.sendOverLAN({type: 6, id: 6666, x: 0, y: 65, z: 0, username: this.player.username});
            // this.playerController.sendWorldState(); 
        };

        const onMessage = (data) => {
            console.log(data);
            if (data.type === 5) {
                this.addMessageToChat(`<${data.username ?? 'LAN_User'}> ${data.message ?? ''}`);
                if (data.r === true) {this.sendOverLAN({r: false, type: 5, message: data.message, username: data.username})};
            } else if (data.type === 6) { // other user adds entity
                let world = this.world;
                console.warn(data.username);
                let entity = new PlayerEntity(this, world, data.id, data.username ?? 'LAN_User');

                entity.serverPositionX = data.x;
                entity.serverPositionY = data.y;
                entity.serverPositionZ = data.z;

                let x = entity.serverPositionX / 32;
                let y = entity.serverPositionY / 32;
                let z = entity.serverPositionZ / 32;

                let yaw = data.rotation ? data.yaw * 360 / 256 : entity.rotationYaw;
                let pitch = data.rotation ? data.pitch * 360 / 256 : entity.rotationPitch;

                entity.setPosition(x, y, z);
                entity.setRotation(yaw, pitch);

                world.addEntity(entity);
            }
        };

        const onMovement = (data) => {
            // Handle unreliable data from clients (e.g., player position updates)
            // Example: this.world.updateClientPosition(data.playerID, data.px, data.py, data.pz);
        };

        this.voxelPeer = new VoxelPeer(signalingUrl, onOpen, onMessage, onMovement);

        this.voxelPeer.signaling.onopen = () => {
            this.voxelPeer.signaling.send(JSON.stringify({
                type: 'host',
                room: roomName
            }));
            this.addMessageToChat(`Host registered on signaling server, waiting for client...`);
        };
    }

    joinWorldFromLAN(room) {
        if (this.world === null || this.voxelPeer !== null) {
            console.warn("Cannot join: World is not ready or peer is already active");
            console.warn(this.world, this.voxelPeer);
            return;
        }

        const signalingUrl = Minecraft.SIGNAL.url;
        const roomName = room;
        
        this.addMessageToChat(`Attempting to join world ${roomName} via ${signalingUrl}`);

        const onOpen = () => {
            this.addMessageToChat(`P2P Client connection established with host at ${roomName}`);
            console.log("P2P Client connection established");

            this.playerController = new PlayerControllerLAN(this, this.voxelPeer, 0);
            this.sendOverLAN({type: 6, id: 6666, x: 0, y: 65, z: 0, username: this.player.username});
        };

        const onMessage = (data) => {
            console.log(data);
            if (data.type === 5) {
                this.addMessageToChat(`<${data.username ?? 'LAN_User'}> ${data.message ?? '.. no message ..'}`);
                if (data.r === true) {this.sendOverLAN({r: false, type: 5, message: data.message, username: data.username})};
            } else if (data.type === 6) { // other user adds entity
                let world = this.world;
                console.warn(data.username);
                let entity = new PlayerEntity(this, world, data.id, data.username ?? 'LAN_User');

                entity.serverPositionX = data.x;
                entity.serverPositionY = data.y;
                entity.serverPositionZ = data.z;

                let x = entity.serverPositionX / 32;
                let y = entity.serverPositionY / 32;
                let z = entity.serverPositionZ / 32;

                let yaw = data.rotation ? data.yaw * 360 / 256 : entity.rotationYaw;
                let pitch = data.rotation ? data.pitch * 360 / 256 : entity.rotationPitch;

                entity.setPosition(x, y, z);
                entity.setRotation(yaw, pitch);

                world.addEntity(entity);
            }
        };

        const onMovement = (data) => {
            //
        };

        this.voxelPeer = new VoxelPeer(signalingUrl, onOpen, onMessage, onMovement);

        this.voxelPeer.signaling.onopen = () => {
            console.log(`Requesting to join room: ${roomName}`);
            this.voxelPeer.joinClient(roomName);
        };
    }

    disconnectLAN() {
        if (this.voxelPeer) {
            this.voxelPeer.pc.close();
            this.voxelPeer.signaling.close();
            this.voxelPeer = null;
            console.log("Disconnected from peer");
        }
        this.loadWorld(null);
    }

    async searchLANRooms(successCallback, errorCallback) {
        const signalingUrl = Minecraft.SIGNAL.url;
        
        console.log(`Searching for active rooms...`);

        // Await the Promise result from the static method
        const rooms = await VoxelPeer.requestRoomList(signalingUrl);

        if (rooms === null) {
            console.log(`Could not connect to signaling server or request failed`);
            if (errorCallback) errorCallback();
        } else {
            console.log(`Found ${rooms.length} active room(s).`);
            if (successCallback) successCallback(rooms);
        }
    }

    sendOverLAN(data, reliable = true) {
        if (!this.voxelPeer) {
            console.warn("Cannot send data: Not connected to a LAN world");
            return;
        }
        if (this.playerController instanceof PlayerControllerLAN) {
            if (reliable) {
                this.voxelPeer.sendReliable(data);
            } else {
                this.voxelPeer.sendUnreliable(data);
            }
        } else {
            console.warn("Cannot send data: World is not in a multiplayer state");
        }
    }

    applyMod() {
        promptAndApplyMod(this);
    }

    registerAddon(addon) {
        this.addons.push(addon);
    }

    /**
     * Register a custom block texture for runtime stitching
     * Used primarily by addons/mods to add custom block textures
     * @param {Image|HTMLImageElement|Canvas} textureImage - The 16x16 texture image
     * @param {string} textureName - Identifier for the texture
     * @returns {number} - The atlas index for this texture (or -1 if failed)
     */
    registerCustomBlockTexture(textureImage, textureName) {
        if (!this.worldRenderer) {
            console.error('Minecraft: Cannot register custom texture - world renderer not initialized');
            return -1;
        }
        return this.worldRenderer.registerCustomBlockTexture(textureImage, textureName);
    }

    /**
     * Rebuild the terrain texture atlas with all registered custom textures
     * Should be called after registering all custom block textures
     */
    rebuildTextureAtlas() {
        if (!this.worldRenderer) {
            console.error('Minecraft: Cannot rebuild texture atlas - world renderer not initialized');
            return;
        }
        this.worldRenderer.rebuildTextureAtlas();
    }

    loadFromJson(filename, worldname, json) {
        let seed = json.seed ?? "";
        if (seed.length === 0) {
            seed = new Random().nextLong();
        } else if (isNaN(seed)) {
            let h = 0;
            for (let i = 0; i < seed.length; i++) {
                h = 31 * h + seed.charCodeAt(i);
            }
            seed = Long.fromNumber(h);
        }
        console.log(seed);
        let world = new World(this);
        world.setChunkProvider(new ChunkProviderGenerate(world, seed, json.type ?? 1));
        world.getChunkProvider().findSpawn();
        this.worldData.time = json.time ?? 0;
        world.time = this.worldData.time;
        this.playerController = new PlayerController(this);
        this.loadWorld(world, json.mode ?? 1, json.changes ?? {}, json.states ?? {}, json.data ?? {}, json.playerPos ?? "0,70,0", json.inv ?? null);
    }

    displayErrorScreen(message, msg2) {
        createErrorWindow(msg2, message);
        if (this.currentScreen !== null) {
            this.currentScreen.onClose();
        }
        this.running = false;
        this.worldRenderer.reset();
        this.itemRenderer.reset();
        this.screenRenderer.reset();
        document.getElementById("background").style.display = "none";
		document.body.style.backgroundColor = "#7c7c7cff";
    }

    reportError(message, msg2) {
        createErrorWindow(msg2, message, true);
    }

    init() {
        // Start render loop
        this.running = true;
        this.requestNextFrame();
        this.recipeRegistry = new RecipeRegistry();
        this.recipeRegistry.create();
        this.stickyKeysEasterEgg = new StickyKeysEasterEgg(this);
        //this.stickyKeysEasterEgg.init();

        if (Minecraft.WHATS_NEW.display === true) {
            this.reportError(Minecraft.WHATS_NEW.message ?? "Nothing new", `${Minecraft.VERSION} Updates - Minecraft.js`);
        }
        
        const baseData = {
            name: 'Public Server',
            details: this.settings.publicProxy,
            address: this.settings.publicServerAddress,
        }

        this.fs.saveFile(JSON.stringify(baseData), `servers/Public_Server.json`).then(() => {
            //
        }).catch(error => {
            console.error(error);
        });

        window.addEventListener('keydown', (event) => {
            if (event.code === "Backquote" && event.ctrlKey) {
                this.consoleOverlay.toggle();
                event.preventDefault();
                return;
            }
            if (this.consoleOverlay.isOpen) {
                this.consoleOverlay.handleInput(event);
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        }, true);

        //add nullblocks
        applyModFromUrl('http://147.185.221.22:56656/api/mod/download/1.0.0/Null%20Blocks', this);
    }

    loadWorld(world, mode = 0, changes = {}, states = {}, data = {}, playerPos = "0,70,0", inv = null) {
        if (world === null) {
            this.worldRenderer.reset();
            this.itemRenderer.reset();
            BlockRegistry.clearTemp();

            // Disconnect from server
            if (this.playerController instanceof PlayerControllerMultiplayer) {
                let networkHandler = this.playerController.getNetworkHandler();
                if (networkHandler.getNetworkManager().isConnected()) {
                    networkHandler.getNetworkManager().close();
                }

                // Reset header and footer
                this.ingameOverlay.playerListOverlay.setHeader(null);
                this.ingameOverlay.playerListOverlay.setFooter(null);
            }
            this.playerController = null;

            if (this.world !== null) {
                if (this.isSingleplayer()) {
                    this.worldData.mode = this.player.creative ? 1 : 0;
                    this.worldData.modeName = ["Survival", "Creative"][this.worldData.mode] ?? "Creative"
                    this.worldData.inv = this.player.inventory.toBase64();
                    this.worldData.version = Minecraft.VERSION;
                    this.fs.saveFile(JSON.stringify(this.worldData), `data/${this.worldName}.json`).then(() => {
                        //
                    }).catch(error => {
                        console.error(error);
                    });
                }
                this.worldData = {};
                this.worldName = {};
                this.world.getChunkProvider().getChunks().clear();
                this.world.clearEntities();
                this.world = null;
                this.player = null;
                this.loadingScreen = null;
            }
            this.displayScreen(new GuiMainMenu());
        } else {
            // Display loading screen
            this.loadingScreen = new GuiLoadingScreen();
            this.loadingScreen.setTitle("Building terrain...");
            this.displayScreen(this.loadingScreen);

            // Clear previous world
            if (this.world !== null) {
                this.world.getChunkProvider().getChunks().clear();
                this.world.clearEntities();
                this.worldRenderer.reset();
                this.itemRenderer.reset();
            }

            this.ingameOverlay = new IngameOverlay(this, this.window);

            // Create world
            this.world = world;
            this.worldRenderer.scene.add(this.world.group);

            // Create player
            this.player = this.playerController.createPlayer(this.world);
            this.player.username = this.session.getProfile().getUsername();
            if (inv) {this.player.inventory.fromBase64(inv)};
            this.world.addEntity(this.player);

            this.player.creative = false; //CHANGEME (mode >= 1)

            // Load spawn chunks and respawn player
            this.world.loadSpawnChunks();
            if (playerPos === false) {
                this.player.respawn();
            } else {
                let posArray = playerPos.split(',');
                let x = parseFloat(posArray[0]);
                let y = parseFloat(posArray[1]);
                let z = parseFloat(posArray[2]);
                this.player.setPosition(x, y, z);
            }

            this.player.health = 20;

            this.world.applyChangesFromJson(changes, 0);
            this.world.applyChangesFromJson(states, 1);
            this.world.applyChangesFromJson(data, 2);
        }
    }

    hasInGameFocus() {
        //if (this.consoleOverlay && this.consoleOverlay.isOpen) return false;
        return this.window.isLocked() && this.currentScreen === null;
    }

    isInGame() {
        return this.world !== null && this.worldRenderer !== null && this.player !== null;
    }

    addMessageToChat(message) {
        this.ingameOverlay.chatOverlay.addMessage(message);
    }

    requestNextFrame() {
        requestAnimationFrame(() => {
            if (this.running) {
                this.requestNextFrame();
                this.onLoop();
            }
        });
    }

    onLoop() {
        // Update the timer
        if (this.isPaused() && this.isInGame() || this.currentScreen?.cantPauseGame === true) {
            let prevPartialTicks = this.timer.partialTicks;
            this.timer.advanceTime();
            this.timer.partialTicks = prevPartialTicks;
        } else {
            this.timer.advanceTime();
        }

        // Call the tick to reach 20 updates per second
        for (let i = 0; i < this.timer.ticks; i++) {
            this.onTick();
        }
        
        this.onRedstoneTick();

        // Render the game
        this.onRender(this.timer.partialTicks);

        // Increase rendered frame
        this.frames++;

        // Loop if a second passed
        while (Date.now() >= this.lastTime + 1000) {
            this.fps = this.frames;
            this.maxFps = Math.max(this.maxFps, this.fps);
            this.lastTime += 1000;
            this.frames = 0;
        }
    }

    onRender(partialTicks) {
        if (this.isInGame()) {
            // Update player immediately
            if (this.player) {
                this.player.onImmediateUpdate();
            }

            // Player rotation
            if (this.hasInGameFocus()) {
                let deltaX = this.window.pullMouseMotionX();
                let deltaY = this.window.pullMouseMotionY();
                this.player.turn(deltaX, deltaY);
            }

            // Update lights
            while (this.world.updateLights()) {
                //
            }

            // Render the game
            if (this.isInGame() && !this.isPaused() || this.currentScreen?.cantPauseGame === true) {
                this.worldRenderer.render(partialTicks);
            }
        }

        // Render items in GUI
        this.itemRenderer.render(partialTicks);

        // Render current screen
        this.screenRenderer.render(partialTicks);

        let stack = this.window.canvasConsole.getContext('2d');
        this.consoleOverlay.render(stack);
    }

    displayScreen(screen) {
        if (screen === this.currentScreen) {
            return;
        }

        if (typeof screen === "undefined") {
            console.error("Tried to display an undefined screen");
            return;
        }

        // Fallback screen
        if (screen === null && !this.isInGame()) {
            screen = new GuiMainMenu();
        }

        // Close previous screen
        if (this.currentScreen !== null) {
            this.currentScreen.onClose();
        }

        // Switch screen
        this.currentScreen = screen;

        // Update window size
        this.window.updateWindowSize();

        // Initialize new screen
        if (screen === null) {
            this.window.updateFocusState(FocusStateType.REQUEST_LOCK);
        } else {
            this.window.updateFocusState(FocusStateType.REQUEST_EXIT);
            screen.setup(this, this.window.width, this.window.height);
        }

        // Update items
        this.itemRenderer.rebuildAllItems();
    }

    onRedstoneTick() {
        if (this.isInGame() && !this.isPaused() || this.currentScreen?.cantPauseGame === true) {
            // Tick blocks
            this.world.onBlockRedstoneTick();
        }
    }
    
    onTick() {
        if (this.isInGame() && !this.isPaused() || this.currentScreen?.cantPauseGame === true) {
            // Tick overlay
            this.ingameOverlay.onTick();

            // Tick world
            this.world.onTick();

            // Tick blocks
            this.world.onBlockTick();

            // Tick renderer
            this.worldRenderer.onTick();

            // Tick particle renderer
            this.particleRenderer.onTick();
        }

        // Tick addons
        this.addons.forEach(addon => {
            addon.onTick();
        });

        // Tick the screen
        if (this.currentScreen !== null) {
            this.currentScreen.updateScreen();
        }

        // Update loading progress
        if (this.loadingScreen !== null && this.isInGame()) {
            let cameraChunkX = Math.floor(this.player.x) >> 4;
            let cameraChunkZ = Math.floor(this.player.z) >> 4;

            let renderDistance = this.settings.viewDistance;
            let requireXdChunks = this.isSingleplayer() ? Math.pow(renderDistance * 2 - 1, 2) : 1;
            let loadedChunks = this.world.getChunkProvider().getChunks().size;

            // Load chunks and count
            setTimeout(() => {
                for (let x = -renderDistance + 1; x < renderDistance; x++) {
                    for (let z = -renderDistance + 1; z < renderDistance; z++) {
                        if (this.world) this.world.getChunkAt(cameraChunkX + x, cameraChunkZ + z);
                    }
                }
            }, 0);

            // Update progress
            let progress = 1 / requireXdChunks * Math.max(0, loadedChunks - this.world.lightUpdateQueue.length / 1000);
            this.loadingScreen.setProgress(progress);

            // Finish loading
            if (progress >= 0.99) {
                this.loadingScreen = null;
                this.displayScreen(null);
            }
        }
    }

    onKeyPressed(button) {
        // Notify addons
        this.addons.forEach(addon => {
            addon.onEvent({name: 'KeyPress', key: button});
        });

        // Select slot
        for (let i = 1; i <= 9; i++) {
            if (button === 'Digit' + i) {
                this.player.inventory.selectedSlotIndex = i - 1;
            }
        }

        // Toggle perspective
        if (button === this.settings.keyTogglePerspective) {
            this.settings.thirdPersonView = (this.settings.thirdPersonView + 1) % 3;
            this.settings.save();
            this.addons.forEach(addon => {
                addon.onEvent({name: 'PerspectiveChanged'}, this);
            });
        }

        // Open chat
        if (button === this.settings.keyOpenChat) {
            this.displayScreen(new GuiChat());
            this.addons.forEach(addon => {
                addon.onEvent({name: 'ChatOpened'}, this);
            });
        }

        // Toggle debug overlay
        if (button === this.settings.keyToggleDebug) {
            this.settings.debugOverlay = !this.settings.debugOverlay;
            this.settings.save();
            console.log(this.settings.debugOverlay);
            this.addons.forEach(addon => {
                addon.onEvent({name: 'DebugOverlayToggled'}, this);
            });
        }

        if (button === 'KeyK') {
            //this.displayScreen(new GuiReportPlayer(this.currentScreen, this));
        }

        if (button === this.settings.keyDropItem) {
            if (this.player.inventory.getItemInSelectedSlot() !== 0 && this.player.inventory.getItemInSelectedSlot() !== null) {
                this.world.addEntity(new ItemEntity(this, this.world, this.player.inventory.getItemInSelectedSlot(), this.player.x, this.player.y, this.player.z));
                this.player.inventory.setItemInSelectedSlot(0);
                this.itemRenderer.destroy("inventory");
                this.itemRenderer.scheduleDirty("hotbar");
            }
            this.addons.forEach(addon => {
                addon.onEvent({name: 'ItemDropped'}, this);
            });
        }

        // Open inventory
        if (button === this.settings.keyOpenInventory) {
            if (this.player.creative === true) {
                this.displayScreen(new GuiContainerCreative(this.player));
            } else {
                this.displayScreen(new GuiContainerSurvival(this.player));
            }
            this.addons.forEach(addon => {
                addon.onEvent({name: 'InventoryOpened'}, this);
            });
        }
    }

    onMouseClicked(button) {
        if (this.window.isLocked()) {
            this.addons.forEach(addon => {
                addon.onEvent({name: 'MouseClick', button: button}, this);
            });
            let hitResult = this.player.rayTrace(5, this.timer.partialTicks);
            
            // Destroy block
            if (button === 0) {
                if (hitResult != null) {
                    if (hitResult.type === 'entity') {
                        this.playerController.attackEntity(this.player, hitResult.entity);
                    } else {
                        // Play sound
                        let typeId = this.world.getBlockAt(hitResult.x, hitResult.y, hitResult.z);
                        let block = Block.getById(typeId);

                        block.onLeftClick(this, this.world, hitResult.x, hitResult.y, hitResult.z);

                        if (!(this.lastHitX === hitResult.x && this.lastHitY === hitResult.y && this.lastHitZ === hitResult.z)) {
                            this.blockHitCount = 0;
                            this.lastHitX = hitResult.x;
                            this.lastHitY = hitResult.y;
                            this.lastHitZ = hitResult.z;
                        }

                        const canBreak = !block.unbreakable || this.player.creative;

                        if (typeId !== 0 && canBreak && hitResult.y !== 0) {
                            let selectedItemId = this.player.inventory.getItemInSelectedSlot()
                            const itemInHand = Block.getById(selectedItemId)
                            let efficiency = 1
                            if (itemInHand && itemInHand.tool && block.correctTool) {efficiency = itemInHand.tool instanceof block.correctTool ? itemInHand.efficiency : 1}
                            let hitsrequireXd = block.hardness || 8
                            this.blockHitCount += efficiency
                            console.log(this.blockHitCount);
                            if (this.blockHitCount >= hitsrequireXd || this.player.creative) {
                                let soundName = block.getSound().getBreakSound();
        
                                // Send packet
                                if (this.player?.sendBlockUpdate(0, hitResult.x, hitResult.y, hitResult.z) === true) {
                                    this.soundManager.playSound(
                                        soundName,
                                        hitResult.x + 0.5,
                                        hitResult.y + 0.5,
                                        hitResult.z + 0.5,
                                        1.0,
                                        1.0
                                    );

            
                                    // Spawn particle
                                    this.particleRenderer.spawnBlockBreakParticle(this.world, hitResult.x, hitResult.y, hitResult.z);
                                    this.world.setBlockAt(hitResult.x, hitResult.y, hitResult.z, 0, true);
                                }
                                
                                //block.onBlockRemoved(this.world, hitResult.x, hitResult.y, hitResult.z)

                                this.blockHitCount = 0;

                                let slotIndex = 0;

                                if (!this.player.creative) {
                                    let newTypeId = Block?.getById(typeId)?.drops ?? 0;
                                    while (this.player.inventory.getItemInSlot(slotIndex) !== 0 && this.player.inventory.getItemInSlot(slotIndex) !== newTypeId) {
                                        if (slotIndex > 35) {
                                            break;
                                        }
                                        slotIndex++;
                                    }
                                    
                                    let prevAmount = this.player.inventory.getItemDataInSlot(slotIndex)['stack_num'] ?? 1;
                                    let isNew = this.player.inventory.getItemInSlot(slotIndex) === 0;
                                    this.player.inventory.setItem(slotIndex, newTypeId);
                                    if (isNew) {
                                        this.player.inventory.setItemDataInSlot(slotIndex, {'stack_num': 1});
                                    } else {
                                        this.player.inventory.setItemDataInSlot(slotIndex, {'stack_num': prevAmount + 1});
                                    }
                                }
                            }
                        }
                    }
                }
                this.player.swingArm();
            }
      
            // Pick block
            if (button === 1 && this.player.creative) {
                if (hitResult != null) {
                    let typeId = this.world.getBlockAt(hitResult.x, hitResult.y, hitResult.z);
                    if (typeId === 70) {
                        typeId = 44;
                    }
                    if (typeId !== 0) {
                        // Switch to slot if item is already in hotbar
                        for (const item of this.player.inventory.items) {
                            const index = this.player.inventory.items.indexOf(item);
                            if (item === typeId && index <= 8) {
                                this.player.inventory.selectedSlotIndex = index;
                                return;
                            }
                        }

                        // Set item in hotbar
                        this.player.inventory.setItemInSelectedSlot(typeId);
                    }
                }
            }

            // Place block
            if (button === 2) {
                if (hitResult != null) {
                    let x = hitResult.x + hitResult.face.x;
                    let y = hitResult.y + hitResult.face.y;
                    let z = hitResult.z + hitResult.face.z;

                    let placedBoundingBox = new BoundingBox(x, y, z, x + 1, y + 1, z + 1);

                    let localBlock = Block.getById(this.world.getBlockAt(hitResult.x, hitResult.y, hitResult.z));
                    localBlock.onRightClick(this, this.world, hitResult.x, hitResult.y, hitResult.z);
                    Block.getById(this.player.inventory.getItemInSelectedSlot())?.onUse(this, this.world, hitResult.x, hitResult.y, hitResult.z, this.player.inventory, this.player.inventory.getItemDataInSelectedSlot());

                    // Don't place blocks if the player is standing there
                    if (!placedBoundingBox.intersects(this.player.boundingBox)) {
                        // Handle left mouse clicked in block
                        let GuiLeftMouseCliked;
                        if (!this.player.isSneaking()) {
                            let typeId = this.world.getBlockAt(hitResult.x, hitResult.y, hitResult.z);
                            let block = Block.getById(typeId);
                            GuiLeftMouseCliked = block.getGuiLeftMouseCliked()
                        }
                        
                        if (GuiLeftMouseCliked) {
                            this.displayScreen(new GuiLeftMouseCliked(this.player))
                        } else if (localBlock.canPlaceOn()) {
                            let typeId = this.player.inventory.getItemInSelectedSlot();

                            // Get previous block
                            let prevTypeId = this.world.getBlockAt(x, y, z);
        
                            if (typeId !== 0 && prevTypeId !== typeId && Block.getById(typeId).canBePlaced()) {
                                // Swing player arm
                                this.player.swingArm();

                                let block = Block.getById(typeId);

                                // Send packet
                                if (this.player?.sendBlockUpdate(typeId, x, y, z) === true) {
                                    // Place block
                                    this.world.setBlockAt(x, y, z, typeId, true);
                                    if (typeId === 44) { // TODO: add check for any slab, via isSlab()
                                        this.world.setBlockstateAt(x, y, z, this.player.rayTraceSlab(5, this.timer.partialTicks));
                                    }
                                    // Handle block abilities
                                    block.onBlockPlaced(this.world, x, y, z, hitResult.face);
                                }

                                // Play sound
                                let sound = block.getSound();
                                let soundName = sound.getStepSound();
                                this.soundManager.playSound(
                                    soundName,
                                    hitResult.x + 0.5,
                                    hitResult.y + 0.5,
                                    hitResult.z + 0.5,
                                    1.0,
                                    sound.getPitch() * 0.8
                                );

                                if (!this.player.creative) {
                                    let inventoryPlayer = this.player.inventory;
                                    let typeId = this.player.inventory.getItemInSelectedSlot();
                                    let data = this.player.inventory.getItemDataInSelectedSlot();
                                    let itemData = data['stack_num'] ?? 1;
                                    
                                    if (itemData <= 1) {
                                        this.player.inventory.setItemInSelectedSlot(0);
                                        return;
                                    } else {
                                        this.player.inventory.setItemDataInSelectedSlot({'stack_num': itemData - 1});
                                    }

                                    this.itemRenderer.destroy("inventory");
                                    this.itemRenderer.scheduleDirty("hotbar");
                                    this.itemRenderer.rebuildAllItems();
                                    // bug!
                                }
                            } 
                        }
                    }
                }
            }

            // Rebuild multiple chunk sections
            this.worldRenderer.flushRebuild = true;
        }
    }

    gameSendPacket(packet_id, x, y, z, faceOrBlockId) {
        //
    }

    onMouseScroll(delta) {
        if (this.isInGame()) {
            this.player.inventory.shiftSelectedSlot(delta);
        }
    }

    isPaused() {
        return !this.hasInGameFocus() && this.loadingScreen === null && this.isSingleplayer();
    }

    setSession(session, save = false) {
        this.session = session;

        // Save session
        if (save) {
            this.settings.session = session.toJson();
            this.settings.save();
        }
    }

    updateAccessToken(token) {
        this.session.setAccessToken(token);
        this.setSession(this.session, true);
    }

    getSession() {
        return this.session;
    }

    isSingleplayer() {
        return this.isInGame() && !(this.playerController instanceof PlayerControllerMultiplayer) && !(this.playerController instanceof PlayerControllerLAN);
    }

    stop() {
        if (this.currentScreen !== null) {
            this.currentScreen.onClose();
        }
        this.running = false;
        this.worldRenderer.reset();
        this.itemRenderer.reset();
        this.screenRenderer.reset();
        this.window.close();
    }

    getThreeTexture(id) {
        if (!(id in this.resources)) {
            console.error("Texture not found: " + id);
            return;
        }

        let image = this.resources[id];
        let canvas = document.createElement('canvas');
        let context = canvas.getContext("2d");
        canvas.width = image.width;
        canvas.height = image.height;
        context.imageSmoothingEnabled = false;
        context.drawImage(image, 0, 0, image.width, image.height);
        return new THREE.CanvasTexture(canvas);
    }
}
