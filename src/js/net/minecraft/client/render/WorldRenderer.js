import BlockRenderer from "./BlockRenderer.js";
import EntityRenderManager from "./entity/EntityRenderManager.js";
import MathHelper from "../../util/MathHelper.js";
import Block from "../world/block/Block.js";
import Tessellator from "./Tessellator.js";
import ChunkSection from "../world/ChunkSection.js";
import Random from "../../util/Random.js";
import Vector3 from "../../util/Vector3.js";
import EnumBlockFace from "../../util/EnumBlockFace.js";
import TextureStitcher from "./TextureStitcher.js";
import { EffectComposer } from "../../../../../../libraries/EffectComposer.js";
import { RenderPass } from "../../../../../../libraries/RenderPass.js";
import { ShaderPass } from "../../../../../../libraries/ShaderPass.js";
import { FilmShader } from "../../../../../../libraries/shaders/FilmShader.js";
import * as THREE from "../../../../../../libraries/three.module.js";

export default class WorldRenderer {

    static THIRD_PERSON_DISTANCE = 4;
    static EYE_HEIGHT = 1.62;
    static PORTAL_RADIUS = 1.0; 
    static PORTAL_BORDER_RADIUS = 1.1; 
    static PORTAL_SEGMENTS = 32;

    static SHADERPAX_VERSION = '1.0.0';
    static SHADERPAX_NAME = 'Shaderpax';

    constructor(minecraft, window) {
        this.minecraft = minecraft;
        this.window = window;
        this.chunkSectionUpdateQueue = [];

        this.tessellator = new Tessellator();
        this.tessellator2 = new Tessellator(true);

        // Initialize texture stitcher for custom blocks
        this.textureStitcher = new TextureStitcher();

        // Load terrain texture
        this.textureTerrain = minecraft.getThreeTexture('terrain/terrain.png');
        this.textureTerrain.magFilter = THREE.NearestFilter;
        this.textureTerrain.minFilter = THREE.NearestFilter;

        // Load sun texture
        this.textureSun = minecraft.getThreeTexture('terrain/sun.png');
        this.textureSun.magFilter = THREE.NearestFilter;
        this.textureSun.minFilter = THREE.NearestFilter;

        // Load moon texture
        this.textureMoon = minecraft.getThreeTexture('terrain/moon.png');
        this.textureMoon.magFilter = THREE.NearestFilter;
        this.textureMoon.minFilter = THREE.NearestFilter;

        // Block Renderer
        this.blockRenderer = new BlockRenderer(this);

        // Entity render manager
        this.entityRenderManager = new EntityRenderManager(this);

        this.equippedProgress = 0;
        this.prevEquippedProgress = 0;
        this.itemToRender = 0;

        this.prevFogBrightness = 0;
        this.fogBrightness = 0;

        this.flushRebuild = false;

        this.lastHitResult = null;

        this.initialize();
    }

    safeDivide(a, b) {
        if (b === 0 || a === 0) {
            return 0;
        } else {
            return a / b;
        }
    }

    initialize() {
        // Create world camera
        this.camera = new THREE.PerspectiveCamera(0, 1, 0.001, 1000);
        this.camera.rotation.order = 'ZYX';
        this.camera.up = new THREE.Vector3(0, 0, 1);

        // Frustum
        this.frustum = new THREE.Frustum();

        // Create background scene
        this.background = new THREE.Scene();
        this.background.matrixAutoUpdate = false;

        // Create world scene
        this.scene = new THREE.Scene();
        this.scene.matrixAutoUpdate = false;

        // Create overlay for first person model rendering
        this.overlay = new THREE.Scene();
        this.overlay.matrixAutoUpdate = false;

        // Create web renderer
        this.webRenderer = new THREE.WebGLRenderer({
            canvas: this.window.canvasWorld,
            antialias: false,
            alpha: true,
            logarithmicDepthBuffer: true // fixes Intel glitches
        });

        // Settings
        this.webRenderer.setSize(this.window.width, this.window.height);
        this.webRenderer.shadowMap.enabled = true;
        this.webRenderer.shadowMap.type = THREE.PCFSoftShadowMap; // default THREE.PCFShadowMap
        this.webRenderer.autoClear = false;
        this.webRenderer.sortObjects = false;
        this.webRenderer.setClearColor(0x000000, 0);
        this.webRenderer.clear();

        // 1. Create EffectComposer
        this.composer = new EffectComposer(this.webRenderer);
        this.composer.setSize(this.window.width, this.window.height);
        
        // 2. Add RenderPass for the Background Scene (Initial render, clears the screen)
        this.backgroundPass = new RenderPass(this.background, this.camera);
        this.backgroundPass.clear = true; 
        this.backgroundPass.clearDepth = true;
        this.composer.addPass(this.backgroundPass);
        
        // 3. Add RenderPass for the Main World Scene (Draws on top of background)
        this.worldPass = new RenderPass(this.scene, this.camera);
        this.worldPass.clear = false; // Do NOT clear color
        this.worldPass.clearDepth = true; // DO clear depth
        this.composer.addPass(this.worldPass);
        
        // 4. Add RenderPass for the Overlay/Hand Scene (Draws on top of world)
        this.overlayPass = new RenderPass(this.overlay, this.camera);
        this.overlayPass.clear = false;
        this.overlayPass.clearDepth = false; // CRITICAL: Prevents hand from being clipped
        this.composer.addPass(this.overlayPass);

        // 5. Add FilmShaderPass (The Effect)
        this.postShaderPass = new ShaderPass(FilmShader);
        this.postShaderPass.renderToScreen = true; // Render the final output to the screen
        this.composer.addPass(this.postShaderPass);

        // Create sky
        this.generateSky();

        // Create block hit box
        let geometry = new THREE.BoxGeometry(1, 1, 1);
        let edges = new THREE.EdgesGeometry(geometry);
        /*this.blockHitBox = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({
            color: 0x000000
        }));
        */
        this.blockHitBoxMaterial = new THREE.LineBasicMaterial({
            color: 0x000000
        });
        
        this.blockHitBox = new THREE.Object3D();
        this.scene.add(this.blockHitBox);

        this.sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.bias = 0.0000;
        
        let d = 50; 
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 500; 
        this.sunLight.shadow.mapSize.width = 4024;
        this.sunLight.shadow.mapSize.height = 4024;

        this.ambientLight = new THREE.AmbientLight(0xFFFFFF, this.safeDivide(this.minecraft.settings.brightness, 100));

        this.scene.add(this.sunLight);
        this.scene.add(this.sunLight.target);
        this.scene.add(this.ambientLight);

        const renderTargetBlue = new THREE.WebGLRenderTarget(1024, 1024);
        const renderTargetOrange = new THREE.WebGLRenderTarget(1024, 1024);
        
        this.portalBlue = { mesh: null, active: false, dest: null, target: renderTargetBlue, color: 0x0077ff, matrixToB: new THREE.Matrix4(), normal: null };
        this.portalOrange = { mesh: null, active: false, dest: null, target: renderTargetOrange, color: 0xff7700, matrixToB: new THREE.Matrix4(), normal: null };
        
        this.portalBlue.dest = this.portalOrange;
        this.portalOrange.dest = this.portalBlue;

        // The virtual camera is added to this.scene
        this.portalCamera = new THREE.PerspectiveCamera(75, 1.0, 0.1, 1000); 
        this.scene.add(this.portalCamera);
        
        this.createPortalMesh(this.portalBlue);
        this.createPortalMesh(this.portalOrange);
    }

    createPortalMesh(portalObj) {
        // FIXED: Reduced portal size from 4 units to 1 unit radius (2 blocks wide)
        const geo = new THREE.CircleGeometry(
            WorldRenderer.PORTAL_RADIUS, 
            WorldRenderer.PORTAL_SEGMENTS
        );
        const mat = new THREE.MeshBasicMaterial({ 
            map: portalObj.target.texture, 
            side: THREE.DoubleSide,
            // You may want to set transparency if the portal texture supports it
            // transparent: true,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false; 
        this.scene.add(mesh);
        portalObj.mesh = mesh;
        
        // Adjusting the border size to match the new portal radius
        const borderGeo = new THREE.RingGeometry(
            WorldRenderer.PORTAL_RADIUS,        // Inner radius
            WorldRenderer.PORTAL_BORDER_RADIUS, // Outer radius (1.1 blocks)
            WorldRenderer.PORTAL_SEGMENTS
        );
        const borderMat = new THREE.MeshBasicMaterial({ 
            color: portalObj.color, 
            side: THREE.DoubleSide 
        });
        const border = new THREE.Mesh(borderGeo, borderMat);
        mesh.add(border);
    }

    updatePortalMatrices(portalA, portalB) {
        if (!portalA.active || !portalB.active) return;

        const matrixAInv = portalA.mesh.matrixWorld.clone().invert();
        const matrixB = portalB.mesh.matrixWorld.clone();

        portalA.matrixToB.copy(matrixB).multiply(matrixAInv);
    }

    placePortal(portalType, hitResult) {
        // Ensure we have a valid MovingObjectPosition
        if (!hitResult || !hitResult.face || !hitResult.vector) return;

        const portal = portalType === 'blue' ? this.portalBlue : this.portalOrange;
        
        // 1. Use hitResult.vector (a custom Vector3 from MovingObjectPosition) and convert to THREE.Vector3
        const hitPoint = new THREE.Vector3(hitResult.vector.x, hitResult.vector.y, hitResult.vector.z); 
        
        let normal;
        
        // 2. Map the EnumBlockFace constant to the corresponding THREE.Vector3 normal
        const face = hitResult.face;

        if (face === EnumBlockFace.WEST) {
            normal = new THREE.Vector3(-1, 0, 0); // -X
        } else if (face === EnumBlockFace.EAST) {
            normal = new THREE.Vector3(1, 0, 0); // +X
        } else if (face === EnumBlockFace.NORTH) {
            normal = new THREE.Vector3(0, 0, -1); // -Z
        } else if (face === EnumBlockFace.SOUTH) {
            normal = new THREE.Vector3(0, 0, 1); // +Z
        } else if (face === EnumBlockFace.BOTTOM) {
            normal = new THREE.Vector3(0, -1, 0); // -Y
        } else if (face === EnumBlockFace.TOP) {
            normal = new THREE.Vector3(0, 1, 0); // +Y
        } else {
             console.error("Unknown EnumBlockFace encountered: " + face);
             return;
        }

        portal.mesh.position.copy(hitPoint);
        // Offset the portal slightly off the wall
        portal.mesh.position.add(normal.clone().multiplyScalar(0.1)); 

        // Orient the portal mesh to face the player (i.e., look along the normal direction)
        portal.mesh.lookAt(portal.mesh.position.clone().add(normal));
        
        // CRITICAL: Update the world matrix
        portal.mesh.updateWorldMatrix(true, false);

        portal.active = true;
        portal.mesh.visible = true;
        portal.normal = normal;
    }

    renderPortalView(thisPortal, otherPortal) {
        if (!thisPortal.active || !otherPortal.active || !this.window.renderer) return;
        
        this.updatePortalMatrices(thisPortal, otherPortal);

        const playerCamera = this.camera; 
        
        this.portalCamera.matrixWorld.copy(playerCamera.matrixWorld).premultiply(thisPortal.matrixToB);
        
        this.portalCamera.matrixWorld.decompose(
            this.portalCamera.position, 
            this.portalCamera.quaternion, 
            this.portalCamera.scale
        );
        this.portalCamera.updateMatrixWorld(true);

        otherPortal.mesh.visible = false;
        
        this.window.renderer.setRenderTarget(thisPortal.target);
        this.window.renderer.render(this.scene, this.portalCamera); 
        this.window.renderer.setRenderTarget(null); 

        otherPortal.mesh.visible = true;
    }
    
    renderPortals() {
        if (this.portalBlue.active && this.portalOrange.active) {
            this.renderPortalView(this.portalBlue, this.portalOrange);
            this.renderPortalView(this.portalOrange, this.portalBlue);
        }
    }

    performTeleport(entry, exit) {
        const player = this.minecraft.player;
        if (!player) return;

        this.updatePortalMatrices(entry, exit);

        // 1. Construct the player's current camera matrix
        const playerMatrix = new THREE.Matrix4();
        const pitchRad = MathHelper.toRadians(player.rotationPitch);
        const yawRad = MathHelper.toRadians(player.rotationYaw);
        
        const playerCameraPos = new THREE.Vector3(player.x, player.y + WorldRenderer.EYE_HEIGHT, player.z);
        const rotationEuler = new THREE.Euler(pitchRad, yawRad, 0, 'YXZ');
        const rotationQuat = new THREE.Quaternion().setFromEuler(rotationEuler);
        
        playerMatrix.compose(playerCameraPos, rotationQuat, new THREE.Vector3(1, 1, 1));

        // 2. Calculate the new player transformation matrix: New = Current * (Entry -> Exit)
        const newPlayerMatrix = playerMatrix.premultiply(entry.matrixToB);
        
        const newPosition = new THREE.Vector3();
        const newQuaternion = new THREE.Quaternion();
        
        newPlayerMatrix.decompose(newPosition, newQuaternion, new THREE.Vector3());
        
        // 3. Convert new Quaternion back to Minecraft pitch/yaw
        const newEuler = new THREE.Euler().setFromQuaternion(newQuaternion, 'YXZ');
        
        // 4. Apply the transformation to the player entity
        player.x = newPosition.x;
        player.y = newPosition.y - WorldRenderer.EYE_HEIGHT;
        player.z = newPosition.z;
        
        player.rotationYaw = MathHelper.toDegrees(newEuler.y);
        player.rotationPitch = MathHelper.toDegrees(newEuler.x);

        const lookVectorLocal = player.getLook(0.0);
        const forwardVector = new THREE.Vector3(lookVectorLocal.x, lookVectorLocal.y, lookVectorLocal.z); 
        
        // FIX: Reduced the offset distance from 2.0 to 0.1 blocks to prevent clipping.
        forwardVector.multiplyScalar(1.1); 
        
        player.x += forwardVector.x;
        //player.y += forwardVector.y;
        player.z += forwardVector.z;

        // Reset motion
        player.motionX = 0;
        player.motionY = 0;
        player.motionZ = 0;
        player.updateBoundingBox(); 
    }

    checkTeleportation() {
        if (!this.portalBlue.active || !this.portalOrange.active || !this.minecraft.player) return;
        
        const player = this.minecraft.player;
        const playerPos = new THREE.Vector3(player.x, player.y, player.z); 
        
        if (playerPos.distanceTo(this.portalBlue.mesh.position) < 1.0) {
            this.performTeleport(this.portalBlue, this.portalOrange);
        } 
        else if (playerPos.distanceTo(this.portalOrange.mesh.position) < 1.0) {
            this.performTeleport(this.portalOrange, this.portalBlue);
        }
    }

    /**
     * Register a custom block texture for stitching into the main atlas
     * @param {Image|HTMLImageElement|Canvas} textureImage - The 16x16 texture image
     * @param {string} textureName - Identifier for the texture
     * @returns {number} - The atlas index for this texture (or -1 if failed)
     */
    registerCustomBlockTexture(textureImage, textureName) {
        return this.textureStitcher.registerCustomTexture(textureImage, textureName);
    }

    /**
     * Rebuild the terrain texture atlas with all registered custom textures
     * Should be called after registering custom textures
     */
    rebuildTextureAtlas() {
        this.textureTerrain = this.textureStitcher.stitchTextures(this.textureTerrain);
        
        // Update all tessellators to use the new texture
        this.blockRenderer.tessellator.bindTexture(this.textureTerrain);
        this.blockRenderer.tessellator2.bindTexture(this.textureTerrain);
        
        console.log('WorldRenderer: Terrain atlas rebuilt with custom textures');
    }

    /**
     * Get diagnostics about custom textures
     * @returns {Object}
     */
    getTextureStitcherDiagnostics() {
        return this.textureStitcher.getDiagnostics();
    }

    render(partialTicks) {
        // Setup camera
        this.orientCamera(partialTicks);

        // Render chunks
        let player = this.minecraft.player;
        let cameraChunkX = Math.floor(player.x) >> 4;
        let cameraChunkZ = Math.floor(player.z) >> 4;
        this.renderChunks(cameraChunkX, cameraChunkZ);

        // Render sky
        this.renderSky(partialTicks);

        // Render target block
        this.renderBlockHitBox(player, partialTicks);

        // Render particles
        this.minecraft.particleRenderer.renderParticles(player, partialTicks);

        // Hide all entities and make them visible during rendering
        for (let entity of this.minecraft.world.entities) {
            entity.renderer.group.visible = false;
        }

        // Render entities
        for (let entity of this.minecraft.world.entities) {
            if (entity === player && this.minecraft.settings.thirdPersonView === 0) {
                continue;
            }

            if (entity.isDead) {
                entity.renderer.group.visible = false;
                continue;
            } else {  
                entity.renderer.group.visible = true;
            }

            entity.renderer.group.traverse(function(object) {
                if (object.isMesh) {
                    object.castShadow = true;
                    object.receiveShadow = true;
                }
            });

            // Render entity
            entity.renderer.render(entity, partialTicks);
        }

        this.renderPortals();

        // Render hand
        this.renderHand(partialTicks);

        // Render overlay with a static FOV
        this.camera.updateProjectionMatrix();

        this.backgroundPass.camera = this.camera;
        this.worldPass.camera = this.camera;
        this.overlayPass.camera = this.camera;
        
        this.composer.render(partialTicks);
    }

    updateShader(newVertexCode, newFragmentCode) {
        if (!this.postShaderPass || !this.postShaderPass.material) {
            console.error("ShaderPass or its material not initialized.");
            return;
        }

        const material = this.postShaderPass.material;

        // Modify the Vertex Shader
        if (newVertexCode !== undefined) {
            material.vertexShader = newVertexCode;
        }
        
        // Modify the Fragment Shader
        if (newFragmentCode !== undefined) {
            material.fragmentShader = newFragmentCode;
        }

        // Force Recompilation
        material.needsUpdate = true;
    }

    onTick() {
        const size = new THREE.Vector2();
        this.webRenderer.getSize(size);
        if (this.composer) {
            this.composer.setSize(size.width, size.height);
        }

        // Rebuild 2 chunk sections each tick
        for (let i = 0; i < 2; i++) {
            if (this.chunkSectionUpdateQueue.length !== 0) {
                let chunkSection = this.chunkSectionUpdateQueue.shift();
                if (chunkSection != null) {
                    // Rebuild chunk
                    chunkSection.rebuild(this);
                }
            }
        }

        this.prevFogBrightness = this.fogBrightness;
        this.prevEquippedProgress = this.equippedProgress;

        let player = this.minecraft.player;
        let itemStack = player.inventory.getItemInSelectedSlot();

        let showHand = false;
        if (this.itemToRender != null && itemStack != null) {
            if (this.itemToRender !== itemStack) {
                showHand = true;
            }
        } else if (this.itemToRender == null && itemStack == null) {
            showHand = false;
        } else {
            showHand = true;
        }

        // Update equip progress
        this.equippedProgress += MathHelper.clamp((showHand ? 0.0 : 1.0) - this.equippedProgress, -0.4, 0.4);

        if (this.equippedProgress < 0.1) {
            this.itemToRender = itemStack;
        }

        // Update fog brightness
        let brightnessAtPosition = this.minecraft.world.getLightBrightnessForEntity(player);
        let renderDistance = this.minecraft.settings.viewDistance / 32.0;
        let fogBrightness = brightnessAtPosition * (1.0 - renderDistance) + renderDistance;
        this.fogBrightness += (fogBrightness - this.fogBrightness) * 0.1;

        this.checkTeleportation();

        const enableShadows = !this.minecraft.settings.noFrustum;
        
        // Update shadows
        if (this.sunLight.castShadow !== enableShadows) {
            this.sunLight.castShadow = enableShadows;
        }
        
        if (this.minecraft.settings.shadowType === 0) {
            this.webRenderer.shadowMap.type = THREE.BasicShadowMap;
            this.sunLight.shadow.bias = 0.0000;
            
            let d = 50; 
            this.sunLight.shadow.camera.left = -d;
            this.sunLight.shadow.camera.right = d;
            this.sunLight.shadow.camera.top = d;
            this.sunLight.shadow.camera.bottom = -d;
            this.sunLight.shadow.camera.near = 0.5;
            this.sunLight.shadow.camera.far = 500; 
            this.sunLight.shadow.mapSize.width = 4096;
            this.sunLight.shadow.mapSize.height = 4096;
        } else if (this.minecraft.settings.shadowType === 1) {
            this.webRenderer.shadowMap.type = THREE.PCFShadowMap;
            this.sunLight.shadow.bias = 0.0000;
            
            let d = 50; 
            this.sunLight.shadow.camera.left = -d;
            this.sunLight.shadow.camera.right = d;
            this.sunLight.shadow.camera.top = d;
            this.sunLight.shadow.camera.bottom = -d;
            this.sunLight.shadow.camera.near = 0.5;
            this.sunLight.shadow.camera.far = 500; 
            this.sunLight.shadow.mapSize.width = 4096;
            this.sunLight.shadow.mapSize.height = 4096;
        } else if (this.minecraft.settings.shadowType >= 2) {
            this.webRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.sunLight.shadow.bias = 0.0000;
            
            let d = 50; 
            this.sunLight.shadow.camera.left = -d;
            this.sunLight.shadow.camera.right = d;
            this.sunLight.shadow.camera.top = d;
            this.sunLight.shadow.camera.bottom = -d;
            this.sunLight.shadow.camera.near = 0.5;
            this.sunLight.shadow.camera.far = 1000; 
            this.sunLight.shadow.mapSize.width = 4096;
            this.sunLight.shadow.mapSize.height = 4096;
        }

        // Update brightness
        this.ambientLight.intensity = this.safeDivide(this.minecraft.settings.brightness, 100);
        this.webRenderer.powerPreference = this.minecraft.settings.powerPreference ? "low-power" : "high-performance";
        this.webRenderer.antialias = this.minecraft.settings.antialias;
        this.webRenderer.setPixelRatio(this.minecraft.settings.pixelRatio);
        this.webRenderer.logarithmicDepthBuffer = this.minecraft.settings.logarithmicDepthBuffer ?? true;
        
        if (this.postShaderPass && this.postShaderPass.uniforms.time) {
            this.postShaderPass.uniforms.time.value += 0.01;
        }
    }

    orientCamera(partialTicks) {
        let player = this.minecraft.player;

        // Reset rotation stack
        let stack = this.camera;

        // Position
        let x = player.prevX + (player.x - player.prevX) * partialTicks;
        let y = player.prevY + (player.y - player.prevY) * partialTicks + player.getEyeHeight();
        let z = player.prevZ + (player.z - player.prevZ) * partialTicks;

        // Rotation
        let yaw = player.prevRotationYaw + (player.rotationYaw - player.prevRotationYaw) * partialTicks;
        let pitch = player.prevRotationPitch + (player.rotationPitch - player.prevRotationPitch) * partialTicks;

        // Add camera offset
        let mode = this.minecraft.settings.thirdPersonView;
        if (mode !== 0) {
            let distance = WorldRenderer.THIRD_PERSON_DISTANCE;
            let frontView = mode === 2;

            // Calculate vector of yaw and pitch
            let vector = player.getVectorForRotation(pitch, yaw);

            // Calculate max possible position of the third person camera
            let maxX = x - vector.x * distance * (frontView ? -1 : 1);
            let maxY = y - vector.y * distance * (frontView ? -1 : 1);
            let maxZ = z - vector.z * distance * (frontView ? -1 : 1);

            // Make 8 different ray traces to make sure we don't get stuck in walls
            for (let i = 0; i < 8; i++) {
                // Calculate all possible offset variations (Basically a binary counter)
                let offsetX = ((i & 1) * 2 - 1) * 0.1;
                let offsetY = ((i >> 1 & 1) * 2 - 1) * 0.1;
                let offsetZ = ((i >> 2 & 1) * 2 - 1) * 0.1;

                // Calculate ray trace from and to position
                let from = new Vector3(x, y, z);
                let to = new Vector3(maxX, maxY, maxZ);

                // Add offset of this variation
                from = from.addVector(offsetX, offsetY, offsetZ);
                to = to.addVector(offsetX, offsetY, offsetZ);

                // Make ray trace
                let target = this.minecraft.world.rayTraceBlocks(from, to);
                if (target === null) {
                    continue;
                }

                // Calculate distance to collision
                let distanceToCollision = target.vector.distanceTo(new Vector3(x, y, z));
                if (distanceToCollision < distance) {
                    distance = distanceToCollision;
                }
            }

            // Move camera to third person sphere
            x -= vector.x * distance * (frontView ? -1 : 1);
            y -= vector.y * distance * (frontView ? -1 : 1);
            z -= vector.z * distance * (frontView ? -1 : 1);

            // Flip camera around if front view is enabled
            if (frontView) {
                pitch *= -1;
                yaw += 180;
            }
        }

        // Update camera rotation
        stack.rotation.x = -MathHelper.toRadians(pitch);
        stack.rotation.y = -MathHelper.toRadians(yaw + 180);
        stack.rotation.z = 0;

        // Update camera position
        stack.position.set(x, y, z);

        // Apply bobbing animation
        if (mode === 0 && this.minecraft.settings.viewBobbing) {
            this.bobbingAnimation(player, stack, partialTicks);
        }

        // Update FOV
        this.camera.fov = this.minecraft.settings.fov + player.getFOVModifier();
        this.camera.updateProjectionMatrix();

        // Update frustum
        this.frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));

        // Setup fog
        this.setupFog(x, z, player.isHeadInWater(), partialTicks);
    }

    generateSky() {
        // Create background center group
        this.backgroundCenter = new THREE.Object3D();
        this.background.add(this.backgroundCenter);

        let size = 64;
        let scale = 256 / size + 2;

        // Generate sky color
        {
            let y = 16;
            this.listSky = new THREE.Object3D();
            this.tessellator2.startDrawing();
            this.tessellator2.setColor(1, 1, 1);
            for (let x = -size * scale; x <= size * scale; x += size) {
                for (let z = -size * scale; z <= size * scale; z += size) {
                    this.tessellator2.addVertex(x + size, y, z);
                    this.tessellator2.addVertex(x, y, z);
                    this.tessellator2.addVertex(x, y, z + size);
                    this.tessellator2.addVertex(x + size, y, z + size);
                }
            }
            let mesh = this.tessellator2.draw(this.listSky);
            mesh.material.depthTest = false;
            this.backgroundCenter.add(this.listSky);
        }

        // Generate sunrise/sunset color
        {
            this.listSunset = new THREE.Object3D();
            this.tessellator2.startDrawing();

            let amount = 16;
            let width = (Math.PI * 2.0) / amount;

            for (let index = 0; index < amount; index++) {
                let rotation = (index * Math.PI * 2.0) / amount;

                let x1 = Math.sin(rotation);
                let y1 = Math.cos(rotation);

                let x2 = Math.sin(rotation + width);
                let y2 = Math.cos(rotation + width);

                this.tessellator2.setColor(1, 1, 1, 1);
                this.tessellator2.addVertex(0.0, 100, 0.0);
                this.tessellator2.addVertex(0.0, 100, 0.0);

                this.tessellator2.setColor(1, 1, 1, 0);
                this.tessellator2.addVertex(x1 * 120, y1 * 120, -y1 * 40);
                this.tessellator2.addVertex(x2 * 120, y2 * 120, -y2 * 40);
            }

            let mesh = this.tessellator2.draw(this.listSunset);
            mesh.material = mesh.material.clone();
            mesh.material.depthTest = false;
            mesh.material.opacity = 0.6;
            mesh.material.side = THREE.DoubleSide;
            this.backgroundCenter.add(this.listSunset);
        }

        // Create cycle group
        this.cycleGroup = new THREE.Object3D();

        // Generate stars
        {
            this.listStars = new THREE.Object3D();
            this.tessellator2.startDrawing();
            this.tessellator2.setColor(1, 1, 1);

            // Generate 1500 stars
            let random = new Random(10842);
            for (let i = 0; i < 1500; i++) {
                // Random vector
                let vectorX = random.nextFloat() * 2.0 - 1.0;
                let vectorY = random.nextFloat() * 2.0 - 1.0;
                let vectorZ = random.nextFloat() * 2.0 - 1.0;

                // Skip invalid vectors
                let distance = vectorX * vectorX + vectorY * vectorY + vectorZ * vectorZ;
                if (distance >= 1.0 || distance <= 0.01) {
                    continue;
                }

                // Create sphere
                distance = 1.0 / Math.sqrt(distance);
                vectorX *= distance;
                vectorY *= distance;
                vectorZ *= distance;

                // Increase sphere size
                let x = vectorX * 100;
                let y = vectorY * 100;
                let z = vectorZ * 100;

                // Rotate the stars on the sphere
                let rotationX = Math.atan2(vectorX, vectorZ);
                let sinX = Math.sin(rotationX);
                let cosX = Math.cos(rotationX);

                // Face the stars to the middle of the sphere
                let rotationY = Math.atan2(Math.sqrt(vectorX * vectorX + vectorZ * vectorZ), vectorY);
                let sinY = Math.sin(rotationY);
                let cosY = Math.cos(rotationY);

                // Tilt the stars randomly
                let rotationZ = random.nextFloat() * Math.PI * 2;
                let sinZ = Math.sin(rotationZ);
                let cosZ = Math.cos(rotationZ);

                // Random size of the star
                let size = 0.15 + random.nextFloat() * 0.15;

                // Add vertices for each edge of the star
                for (let edge = 0; edge < 4; edge++) {
                    // Calculate the position of the edge on a 2D plane
                    let tileX = ((edge & 2) - 1) * size;
                    let tileZ = ((edge + 1 & 2) - 1) * size;

                    // Project tile position onto the sphere
                    let sphereX = tileX * cosZ - tileZ * sinZ;
                    let sphereY = tileZ * cosZ + tileX * sinZ;
                    let sphereZ = -sphereX * cosY;

                    // Calculate offset of the edge on the sphere
                    let offsetX = sphereZ * sinX - sphereY * cosX;
                    let offsetY = sphereX * sinY;
                    let offsetZ = sphereY * sinX + sphereZ * cosX;

                    // Add vertex for the edge of the star
                    this.tessellator2.addVertex(x + offsetX, y + offsetY, z + offsetZ);
                }
            }

            let mesh = this.tessellator2.draw(this.listStars);
            mesh.material = mesh.material.clone();
            mesh.material.side = THREE.BackSide;
            this.cycleGroup.add(this.listStars);
        }

        // Create sun
        let geometry = new THREE.PlaneGeometry(1, 1);
        let materialSun = new THREE.MeshBasicMaterial({
            side: THREE.FrontSide,
            map: this.textureSun,
            alphaMap: this.textureSun,
            blending: THREE.AdditiveBlending,
            transparent: true
        });
        this.sun = new THREE.Mesh(geometry, materialSun);
        this.sun.translateZ(-2);
        this.sun.material.depthTest = false;
        this.sun.scale.setScalar(3);
        this.cycleGroup.add(this.sun);

        // Create moon
        let materialMoon = new THREE.MeshBasicMaterial({
            side: THREE.BackSide,
            map: this.textureMoon,
            alphaMap: this.textureMoon,
            blending: THREE.AdditiveBlending,
            transparent: true
        });
        this.moon = new THREE.Mesh(geometry, materialMoon);
        this.moon.translateZ(2);
        this.moon.material.depthTest = false;
        this.moon.scale.setScalar(3);
        this.cycleGroup.add(this.moon);

        // Add cycle group before the void to hide the cycling elements behind the void
        this.backgroundCenter.add(this.cycleGroup);

        // Generate void color
        {
            let y = -16;
            this.listVoid = new THREE.Object3D();
            this.tessellator.startDrawing();
            this.tessellator.setColor(1, 1, 1);
            for (let x = -size * scale; x <= size * scale; x += size) {
                for (let z = -size * scale; z <= size * scale; z += size) {
                    this.tessellator.addVertex(x, y, z);
                    this.tessellator.addVertex(x + size, y, z);
                    this.tessellator.addVertex(x + size, y, z + size);
                    this.tessellator.addVertex(x, y, z + size);
                }
            }
            let mesh = this.tessellator.draw(this.listVoid);
            mesh.material = mesh.material.clone();
            mesh.material.depthTest = false;
            mesh.material.opacity = 1;
            this.backgroundCenter.add(this.listVoid);
        }
    }

    renderSky(partialTicks) {
        let player = this.minecraft.player;
        
        // Center sky
        this.backgroundCenter.position.copy(this.camera.position);

        // Rotate sky cycle
        let angle = this.minecraft.world.getCelestialAngle(partialTicks);
        this.cycleGroup.rotation.set(angle * Math.PI * 2 + Math.PI / 2, 0, 0);

        let yaw = this.minecraft.world.getCelestialAngle(partialTicks);

        angle = yaw * Math.PI * 2 + Math.PI / 2 + Math.PI / 4; 
        
        let lightDirX = Math.cos(angle);
        let lightDirZ = Math.sin(angle); 
        let lightDirY = Math.sin(MathHelper.toRadians(60));
        let lightX = player.prevX + (player.x - player.prevX) * partialTicks;
        let lightY = player.prevY + (player.y - player.prevY) * partialTicks + player.getEyeHeight();
        let lightZ = player.prevZ + (player.z - player.prevZ) * partialTicks;
        this.sunLight.target.position.set(lightX, lightY, lightZ);

        let distance = 60;
        this.sunLight.position.set(
            lightX - lightDirX * distance,
            lightY + lightDirY * distance,
            lightZ - lightDirZ * distance
        );
        
        let skyBrightness = 1.0 - this.minecraft.world.calculateSkylightSubtracted(partialTicks);
        this.sunLight.intensity = MathHelper.clamp(skyBrightness * 1.5, 0.1, 1.0); 
        this.sunLight.visible = this.sunLight.intensity > 0.1;

        if (this.minecraft.settings.noFrustum) {
            this.sunLight.castShadow = false;
        } else {
            if (Math.sin(angle) < -0.2) {
                this.sunLight.castShadow = false;
            } else {
                this.sunLight.castShadow = true;
            }
        }
    }

    setupFog(x, z, inWater, partialTicks) {
        if (inWater) {
            let color = new THREE.Color(0.0, 0.0, 0.2);
            this.background.background = color;
            this.scene.fog = new THREE.Fog(color, -10, 15);
        } else {
            let world = this.minecraft.world;

            let viewDistance = this.minecraft.settings.viewDistance * ChunkSection.SIZE;
            let viewFactor = 1.0 - Math.pow(0.25 + 0.75 * this.minecraft.settings.viewDistance / 32.0, 0.25);

            let angle = world.getCelestialAngle(partialTicks);

            let skyColor = world.getSkyColor(x, z, partialTicks);
            let fogColor = world.getFogColor(partialTicks);
            let sunsetColor = world.getSunriseSunsetColor(partialTicks);

            let starBrightness = world.getStarBrightness(partialTicks);
            let brightness = this.prevFogBrightness + (this.fogBrightness - this.prevFogBrightness) * partialTicks;

            let red = (fogColor.x + (skyColor.x - fogColor.x) * viewFactor) * brightness;
            let green = (fogColor.y + (skyColor.y - fogColor.y) * viewFactor) * brightness;
            let blue = (fogColor.z + (skyColor.z - fogColor.z) * viewFactor) * brightness;

            // Update background color
            this.background.background = new THREE.Color(red, green, blue);

            // Update fog color
            this.scene.fog = new THREE.Fog(new THREE.Color(red, green, blue), 0.0025, viewDistance * 2);

            let skyMesh = this.listSky.children[0];
            let voidMesh = this.listVoid.children[0];
            let starsMesh = this.listStars.children[0];
            let sunsetMesh = this.listSunset.children[0];

            // Update sky and void color
            skyMesh.material.color.set(new THREE.Color(skyColor.x, skyColor.y, skyColor.z));
            voidMesh.material.color.set(new THREE.Color(
                skyColor.x * 0.2 + 0.04,
                skyColor.y * 0.2 + 0.04,
                skyColor.z * 0.6 + 0.1
            ));

            // Update star brightness
            if (starBrightness > 0) {
                starsMesh.material.opacity = starBrightness;
                starsMesh.material.color.set(new THREE.Color(starBrightness, starBrightness, starBrightness));
            }
            this.listStars.visible = starBrightness > 0;

            // Update sunset
            if (sunsetColor !== null) {
                sunsetMesh.material.opacity = sunsetColor.w;
                sunsetMesh.material.color.set(new THREE.Color(sunsetColor.x, sunsetColor.y, sunsetColor.z));
                sunsetMesh.rotation.x = MathHelper.toRadians(angle <= 0.5 ? 90 : 135);
            }
            sunsetMesh.visible = sunsetColor !== null;
        }

        this.background.fog = this.scene.fog;
    }

    renderChunks(cameraChunkX, cameraChunkZ) {
        let world = this.minecraft.world;
        let renderDistance = this.minecraft.settings.viewDistance;

        // Update chunks
        for (let [index, chunk] of world.getChunkProvider().getChunks()) {
            let distanceX = Math.abs(cameraChunkX - chunk.x);
            let distanceZ = Math.abs(cameraChunkZ - chunk.z);

            // Is in render distance check
            if (distanceX < renderDistance && distanceZ < renderDistance) {
                // Make chunk visible
                chunk.group.visible = true;
                chunk.loaded = true;

                // For all chunk sections
                for (let y in chunk.sections) {
                    let chunkSection = chunk.sections[y];

                    const canView = this.frustum.intersectsBox(chunkSection.boundingBox) || !this.minecraft.settings.noFrustum;

                    // Is in camera view check
                    if (canView && !chunkSection.isEmpty()) {
                        // Make section visible
                        chunkSection.group.visible = true;

                        // Render chunk section
                        chunkSection.render();

                        // Queue for rebuild
                        if (chunkSection.isModified && !this.chunkSectionUpdateQueue.includes(chunkSection)) {
                            this.chunkSectionUpdateQueue.push(chunkSection);
                        }
                    } else {
                        // Hide section
                        chunkSection.group.visible = false;
                    }
                }
            } else {
                // Hide chunk
                chunk.group.visible = false;

                // Unload chunk
                if (chunk.loaded) {
                    chunk.unload();

                    // TODO Implement chunk removal (save RAM?)
                    //let index = chunk.x + (chunk.z << 16);
                    //world.getChunkProvider().getChunks().delete(index);
                    //world.group.remove(chunk.group);
                }
            }
        }

        // Sort update queue, chunk sections that are closer to the camera get a higher priority
        this.chunkSectionUpdateQueue.sort((section1, section2) => {
            let distance1 = Math.floor(Math.pow(section1.x - cameraChunkX, 2) + Math.pow(section1.z - cameraChunkZ, 2));
            let distance2 = Math.floor(Math.pow(section2.x - cameraChunkX, 2) + Math.pow(section2.z - cameraChunkZ, 2));
            return distance1 - distance2;
        });

        // Update render order of chunks
        world.group.children.sort((a, b) => {
            let distance1 = Math.floor(Math.pow(a.chunkX - cameraChunkX, 2) + Math.pow(a.chunkZ - cameraChunkZ, 2));
            let distance2 = Math.floor(Math.pow(b.chunkX - cameraChunkX, 2) + Math.pow(b.chunkZ - cameraChunkZ, 2));
            return distance2 - distance1;
        });

        // Flush by rebuilding 8 chunk sections
        if (this.flushRebuild) {
            this.flushRebuild = false;

            for (let i = 0; i < 8; i++) {
                if (this.chunkSectionUpdateQueue.length !== 0) {
                    let chunkSection = this.chunkSectionUpdateQueue.shift();
                    if (chunkSection != null) {
                        // Rebuild chunk
                        chunkSection.rebuild(this);
                    }
                }
            }
        }
    }

    rebuildAll() {
        let world = this.minecraft.world;
        if (world) {
            for (let [index, chunk] of world.getChunkProvider().getChunks()) {
                chunk.setModifiedAllSections();
            }
        }
    }

    renderHand(partialTicks) {
        // Hide hand before rendering
        let player = this.minecraft.player;
        let stack = player.renderer.firstPersonGroup;
        stack.visible = false;

        let firstPerson = this.minecraft.settings.thirdPersonView === 0;
        let itemId = firstPerson ? this.itemToRender : player.inventory.getItemInSelectedSlot();
        let hasItem = itemId !== 0;

        // Hide in third person
        if (!firstPerson) {
            return;
        }

        // Apply matrix mode (Put object in front of camera)
        stack.position.copy(this.camera.position);
        stack.rotation.copy(this.camera.rotation);
        stack.rotation.order = 'ZYX';

        // Scale down
        stack.scale.set(0.0625, 0.0625, 0.0625);

        let equipProgress = this.prevEquippedProgress + (this.equippedProgress - this.prevEquippedProgress) * partialTicks;
        let swingProgress = player.getSwingProgress(partialTicks);

        let pitchArm = player.prevRenderArmPitch + (player.renderArmPitch - player.prevRenderArmPitch) * partialTicks;
        let yawArm = player.prevRenderArmYaw + (player.renderArmYaw - player.prevRenderArmYaw) * partialTicks;

        // Bobbing animation
        if (this.minecraft.settings.viewBobbing) {
            this.bobbingAnimation(player, stack, partialTicks);
        }

        let factor = 0.8;
        let zOffset = Math.sin(swingProgress * Math.PI);
        let yOffset = Math.sin(Math.sqrt(swingProgress) * Math.PI * 2.0);
        let xOffset = Math.sin(Math.sqrt(swingProgress) * Math.PI);

        let sqrtRotation = Math.sin(Math.sqrt(swingProgress) * Math.PI);
        let powRotation = Math.sin(swingProgress * swingProgress * Math.PI);

        // Camera rotation movement
        stack.rotateX(MathHelper.toRadians((player.rotationPitch - pitchArm) * 0.1));
        stack.rotateY(MathHelper.toRadians((player.rotationYaw - yawArm) * 0.1));

        if (hasItem) {
            // Initial offset on screen
            this.translate(stack, -xOffset * 0.4, yOffset * 0.2, -zOffset * 0.2);
            this.translate(stack, 0.7 * factor, -0.65 * factor - (1.0 - equipProgress) * 0.6, -0.9 * factor);

            // Rotation of hand
            stack.rotateY(MathHelper.toRadians(45));
            stack.rotateY(MathHelper.toRadians(-powRotation * 20));
            stack.rotateZ(MathHelper.toRadians(-sqrtRotation * 20));
            stack.rotateX(MathHelper.toRadians(-sqrtRotation * 80));

            // Scale down
            stack.scale.x *= 0.4;
            stack.scale.y *= 0.4;
            stack.scale.z *= 0.4;

            // Render item
            player.renderer.updateFirstPerson(player);
        } else {
            // Initial offset on screen
            this.translate(stack, -xOffset * 0.3, yOffset * 0.4, -zOffset * 0.4);
            this.translate(stack, 0.8 * factor, -0.75 * factor - (1.0 - equipProgress) * 0.6, -0.9 * factor);

            // Rotation of hand
            stack.rotateY(MathHelper.toRadians(45));
            stack.rotateY(MathHelper.toRadians(sqrtRotation * 70));
            stack.rotateZ(MathHelper.toRadians(-powRotation * 20));

            // Post transform
            this.translate(stack, -1, 3.6, 3.5);
            stack.rotateZ(MathHelper.toRadians(120));
            stack.rotateX(MathHelper.toRadians(200));
            stack.rotateY(MathHelper.toRadians(-135));
            this.translate(stack, 5.6, 0.0, 0.0);

            // Render hand
            player.renderer.renderRightHand(player, partialTicks);
        }
    }

    renderBlockHitBox(player, partialTicks) {
        let hitResult = player.rayTrace(5, partialTicks);
        let hitBoxVisible = !(hitResult === null);
        
        // Clear the previous outlines
        if (this.blockHitBox.children.length > 0) {
            // Dispose of geometry and materials to prevent memory leak
            for (const child of this.blockHitBox.children) {
                child.geometry.dispose();
            }
            this.blockHitBox.clear();
        }
    
        if (!(this.blockHitBox.visible = hitBoxVisible)) {
            this.lastHitResult = hitResult;
            return;
        }
    
        let x = hitResult.x;
        let y = hitResult.y;
        let z = hitResult.z;
    
        let world = this.minecraft.world;
        let typeId = world.getBlockAt(x, y, z);
        let block = Block.getById(typeId);
    
        if (typeId !== 0) {
            let boundingBoxes = [];
            const isMultipart = block.multipart; // Using .multipart property as provided
    
            if (isMultipart) {
                // Get all bounding boxes from the multipart data
                const gotMultipart = block.getMultipart(world, x, y, z);
                for (let i = 0; i < gotMultipart.length; i++) {
                    if (gotMultipart[i][0] === 'bbox') {
                        boundingBoxes.push(gotMultipart[i][2]);
                    }
                }
            } else {
                // For a non-multipart block, just use its single bounding box
                boundingBoxes.push(block.getBoundingBox(world, x, y, z));
            }
    
            // --- Create a separate LineSegments object for each bounding box ---
            for (const boundingBox of boundingBoxes) {
                if (!boundingBox) continue;
    
                const offset = 0.01;
                const width = boundingBox.width() + offset;
                const height = boundingBox.height() + offset;
                const depth = boundingBox.depth() + offset;
    
                // 1. Create geometry for the current bounding box
                let geometry = new THREE.BoxGeometry(width, height, depth);
                let edges = new THREE.EdgesGeometry(geometry);
                
                // 2. Create the outline mesh
                let lineSegments = new THREE.LineSegments(edges, this.blockHitBoxMaterial);
    
                // 3. Set the position based on the block coordinates and bounding box center
                lineSegments.position.set(
                    x + (boundingBox.minX + boundingBox.maxX) / 2,
                    y + (boundingBox.minY + boundingBox.maxY) / 2,
                    z + (boundingBox.minZ + boundingBox.maxZ) / 2,
                );
    
                // The scale is now baked into the geometry, so we only need to move the parent group
                // to the exact block corner for alignment, but since we calculate the final 
                // position above, we can just add it to the blockHitBox group.
    
                this.blockHitBox.add(lineSegments);
            }
    
        }
    
        this.lastHitResult = hitResult;
    }

    translate(stack, x, y, z) {
        stack.translateX(x);
        stack.translateY(y);
        stack.translateZ(z);
    }

    bobbingAnimation(player, stack, partialTicks) {
        let walked = -(player.prevDistanceWalked + (player.distanceWalked - player.prevDistanceWalked) * partialTicks);
        let yaw = player.prevCameraYaw + (player.cameraYaw - player.prevCameraYaw) * partialTicks;
        let pitch = player.prevCameraPitch + (player.cameraPitch - player.prevCameraPitch) * partialTicks;

        this.translate(
            stack,
            Math.sin(walked * 3.141593) * yaw * 0.5,
            -Math.abs(Math.cos(walked * Math.PI) * yaw),
            0.0
        );

        stack.rotateZ(MathHelper.toRadians(Math.sin(walked * Math.PI) * yaw * 3.0));
        stack.rotateX(MathHelper.toRadians(Math.abs(Math.cos(walked * Math.PI - 0.2) * yaw) * 5.0));
        stack.rotateX(MathHelper.toRadians(pitch));
    }

    reset() {
        if (this.minecraft.world !== null) {
            this.scene.remove(this.minecraft.world.group);
        }
        this.webRenderer.clear();
        this.overlay.clear();
    }
}
