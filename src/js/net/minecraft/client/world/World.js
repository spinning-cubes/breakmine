import ChunkSection from "./ChunkSection.js";
import MathHelper from "../../util/MathHelper.js";
import BoundingBox from "../../util/BoundingBox.js";
import EnumSkyBlock from "../../util/EnumSkyBlock.js";
import Block from "./block/Block.js";
import ChunkProviderGenerate from "./provider/ChunkProviderGenerate.js";
import EnumBlockFace from "../../util/EnumBlockFace.js";
import Vector3 from "../../util/Vector3.js";
import Vector4 from "../../util/Vector4.js";
import MetadataChunkBlock from "../../util/MetadataChunkBlock.js";
import * as THREE from "../../../../../../libraries/three.module.js";
import { BlockRegistry } from "./block/BlockRegistry.js";

export default class World {

    static TOTAL_HEIGHT = ChunkSection.SIZE * 8 - 1; // ChunkSection.SIZE * 16 - 1;

    constructor(minecraft) {
        this.minecraft = minecraft;

        this.lan = false;

        this.seed = 0;

        this.hell = false;

        this.entities = [];
        this.connections = [];
        this.newEntity = null;

        this.tickableBlocks = {};
        this.ropes = {};
        //this.blockContainers = {};

        this.group = new THREE.Object3D();
        this.group.matrixAutoUpdate = false;

        this.lightUpdateQueue = [];
        this.chunkProvider = null;

        this.time = 0;
        
        if (this.hell) {
            time = 19000;
        }

        this.sx = 0;
        this.sy = 0;
        this.sz = 0;
        this.ex = 0;
        this.ey = 0;
        this.ez = 0;
        
        this.spawn = new Vector3(0, 0, 0);

        this.tickTimer = 1;

        const textureLoader = new THREE.TextureLoader();
        this.cloudTexture = textureLoader.load('data:image/png;base64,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', (texture) => {
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
            texture.repeat.set(0.7, 0.7);
        });

        const cloudPlaneSize = 4096;
        const planeGeometry = new THREE.PlaneGeometry(cloudPlaneSize, cloudPlaneSize);
        
        const cloudMaterial = new THREE.MeshBasicMaterial({
            map: this.cloudTexture,
            transparent: true,
            depthTest: true,
            alphaTest: true,
            side: THREE.DoubleSide
        });

        this.clouds = new THREE.Mesh(planeGeometry, cloudMaterial);
        this.clouds.rotation.x = -Math.PI / 2;
        this.clouds.position.y = World.TOTAL_HEIGHT + 100;
        this.group.add(this.clouds);
        
        this.cloudOffset = 0;
        
        // Update lights async
        let scope = this;
        setInterval(function () {
            let i = scope.minecraft.loadingScreen === null ? 1000 : 100000;
            while (scope.lightUpdateQueue.length >= 10 && i > 0) {
                i--;
                scope.lightUpdateQueue.shift().updateBlockLightning(scope);
            }
        }, 0);
    }

    applyChangesFromJson(json, states = 0) {
        for (const [key, id] of Object.entries(json)) {
            let posArray = key.split(',');
            let x = parseInt(posArray[0]);
            let y = parseInt(posArray[1]);
            let z = parseInt(posArray[2]);
            if (states === 1) {
                this.setBlockstateAt(x, y, z, id);
            } else if (states === 0) {
                this.setBlockAt(x, y, z, id, true);
            } else if (states === 2) {
                this.setBlockDataAt(x, y, z, id);
            }
        };
    }

    setWeOutlinePos(sx, sy, sz, ex, ey, ez) {
        this.sx = sx;
        this.sy = sy;
        this.sz = sz;
        this.ex = ex;
        this.ey = ey;
        this.ez = ez;
        ex++; ey++; ez++;
        if (this.weWireframe) {this.group.remove(this.weWireframe)};
        const width = Math.abs(ex - sx);
        const height = Math.abs(ey - sy);
        const depth = Math.abs(ez - sz);
        const centerX = (sx + ex) / 2;
        const centerY = (sy + ey) / 2;
        const centerZ = (sz + ez) / 2;
        this.weOutline = new THREE.BoxGeometry(
            width + 0.02,
            height + 0.02,
            depth + 0.02
        );
        this.weWireframeEx = new THREE.EdgesGeometry(this.weOutline);

        this.weWireframeMaterial = new THREE.LineBasicMaterial({ color: 0xFF0000 });
        this.weWireframe = new THREE.LineSegments(this.weWireframeEx, this.weWireframeMaterial);
        this.weWireframe.position.set(
            centerX,
            centerY,
            centerZ
        );
        this.group.add(this.weWireframe);
    }

    addBlockEntity(key, rope) {
        if (this.ropes[key]) {
            console.warn(`Entity with key ${key} already exists. Removing old entity.`);
            this.removeBlockEntity(key);
        }
        this.ropes[key] = rope;
        this.group.add(rope.cableLine); // Ensure the entity is added to the world's main group
        rope.update();
    }
    
    removeBlockEntity(key) {
        const rope = this.ropes[key];
        if (rope) {
            rope.remove(); // Calls the entity's cleanup method (including setting the flag)
            delete this.ropes[key];
        }
    }

    loadWorld() {
        return new Promise((resolve, reject) => {
            // Create a file input element dynamically
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.map'; // Guide user to select JSON files

            // Listen for the file selection
            input.onchange = event => {
                const file = event.target.files[0];

                if (!file) {
                    return reject(new Error("No file selected."));
                }

                const reader = new FileReader();

                // Define what happens when the file is read
                reader.onload = e => {
                    try {
                        const jsonData = e.target.result;
                        this._loadFromData(jsonData); // Process the file content
                        resolve(); // Indicate success
                    } catch (error) {
                        console.error("Failed to parse world file:", error);
                        reject(error); // Indicate failure
                    }
                };
                
                reader.onerror = reject; // Handle read errors

                // Read the file as text
                reader.readAsText(file);
            };

            // Trigger the file dialog
            input.click();
        });
    }

    // The original loadWorld logic, now a "private" method
    _loadFromData(jsonData) {
        const worldData = JSON.parse(jsonData);

        // Reset current world state
        //this.clearEntities();
        this.time = worldData.time;
        this.spawn = new Vector3(worldData.spawn.x, worldData.spawn.y, worldData.spawn.z);
        this.tickableBlocks = worldData.tickableBlocks || {}; // Fallback for older saves
        this.chunkProvider = new ChunkProviderGenerate(this, worldData.seed, worldData.type);

        for (const chunkKey in worldData.chunks) {
            const chunkData = worldData.chunks[chunkKey];
            this.chunkProvider.unloadChunk(chunkData.x, chunkData.z);
            const chunk = this.chunkProvider.getChunkAt(chunkData.x, chunkData.z);

            chunk.heightMap = chunkData.heightMap;

            for (const sectionData of chunkData.sections) {
                const section = chunk.getSection(sectionData.y);
                section.blocks = sectionData.blocks;
                section.blocksData = sectionData.blocksData;
                section.blockStates = sectionData.blockStates;
                section.blockLight = sectionData.blockLight;
                section.skyLight = sectionData.skyLight;
                section.empty = false;
            }
            chunk.loaded = true;
        }

        // Rebuild all chunks and update lighting
        this.minecraft.worldRenderer.rebuildAll();
        this.updateLights();
    }

    saveWorld(fileName = 'breakmine-world.map') {
        let seed = this.chunkProvider.seed;
        if (typeof(seed) !== "string") {
            seed = seed.toString();
        }
        const worldData = {
            time: this.time,
            provider: this.chunkProvider.type,
            seed: seed,
            spawn: { x: this.spawn.x, y: this.spawn.y, z: this.spawn.z },
            tickableBlocks: this.tickableBlocks,
            chunks: {}
        };
    
        const chunkMap = this.chunkProvider.chunks;
        const saveChunks = {};
        
        // 2. CORRECT: Iterate over the entries (key and value) of the Map
        for (const [key, chunk] of chunkMap.entries()) {
            const chunkData = {
                x: chunk.x,
                z: chunk.z,
                heightMap: chunk.heightMap,
                sections: []
            };
    
            for (let y = 0; y < 20; y++) {
                const section = chunk.sections[y];
                if (!section.empty && section.isModified) {
                    chunkData.sections.push({
                        y: section.y,
                        blocks: section.blocks,
                        blocksData: section.blocksData,
                        blockStates: section.blockStates,
                        blockLight: section.blockLight,
                        skyLight: section.skyLight
                    });
                }
            }
            worldData.chunks[key] = chunkData;
        }
    
        const jsonString = JSON.stringify(worldData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
    
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    setChunkProvider(chunkProvider) {
        this.chunkProvider = chunkProvider;
    }

    onTick() {
        // Tick entities
        for (let i = 0; i < this.entities.length; i++) {
            this.entities[i].onUpdate();
        }

        if (this.minecraft.player) {
            this.cloudTexture.offset.x =  this.minecraft.player.x * 0.0001 + this.cloudOffset;
            this.cloudTexture.offset.y = -this.minecraft.player.z * 0.0001;
            
            this.clouds.position.x = this.minecraft.player.x; // / 2 * 1.5;
            this.clouds.position.z = this.minecraft.player.z; // / 2 * 1.5;
        }

        for (const key in this.ropes) {
            this.ropes[key].update();
        }

        // Update skylight subtracted (To make the night dark)
        let lightLevel = this.calculateSkylightSubtracted(1.0);
        if (lightLevel !== this.skylightSubtracted) {
            this.skylightSubtracted = lightLevel;

            // Rebuild all chunks
            this.minecraft.worldRenderer.rebuildAll();
        }

        this.cloudOffset += 0.00001;

        // Update world time
        if (this.hell) {
            this.time = 19000;
        } else {
            this.time++;
            this.minecraft.worldData.time = this.time;
        }
    }

    onBlockRedstoneTick() {
        if (this.tickTimer > 20) {
            this.tickTimer = 1;
        } else {
            this.tickTimer++;
        }
        for (const key in this.tickableBlocks) {
            Block.getById(this.tickableBlocks[key].type).onRedstoneTick(
                this, 
                this.tickableBlocks[key].x,
                this.tickableBlocks[key].y,
                this.tickableBlocks[key].z,
                this.tickTimer
            );
        }
    }

    onBlockTick() {
        if (this.tickTimer > 20) {
            this.tickTimer = 1;
        } else {
            this.tickTimer++;
        }
        for (const key in this.tickableBlocks) {
            Block.getById(this.tickableBlocks[key].type).onTick(
                this, 
                this.tickableBlocks[key].x,
                this.tickableBlocks[key].y,
                this.tickableBlocks[key].z,
                this.tickTimer
            );
        }
    }

    getChunkAt(x, z) {
        return this.chunkProvider.getChunkAt(x, z);
    }

    getChunkAtBlock(x, y, z) {
        return this.getChunkAt(x >> 4, z >> 4).getSection(y >> 4);
    }

    getCollisionBoxes(region) {
        let boundingBoxList = [];

        let minX = MathHelper.floor(region.minX);
        let maxX = MathHelper.floor(region.maxX + 1.0);
        let minY = MathHelper.floor(region.minY);
        let maxY = MathHelper.floor(region.maxY + 2.0);
        let minZ = MathHelper.floor(region.minZ);
        let maxZ = MathHelper.floor(region.maxZ + 1.0);

        for (let x = minX; x < maxX; x++) {
            for (let y = minY; y < maxY; y++) {
                for (let z = minZ; z < maxZ; z++) {
                    if (this.isHalfBlockAt(x, y, z)) {
                        boundingBoxList.push(new BoundingBox(x, y, z, x + 1, y + 0.5, z + 1));
                        continue;
                    }
                    if (this.isSolidBlockAt(x, y, z)) {
                        boundingBoxList.push(new BoundingBox(x, y, z, x + 1, y + 1, z + 1));
                    }
                }
            }
        }
        return boundingBoxList;
    }

    updateLights() {
        let scope = this;

        if (this.lightUpdateQueue.length < 10) {
            // Update lights in queue
            let i = 10;
            while (scope.lightUpdateQueue.length > 0) {
                if (i <= 0) {
                    return true;
                }

                let meta = scope.lightUpdateQueue.shift();
                meta.updateBlockLightning(scope);
                i--;
            }
        }
        return false;
    }

    updateLight(sourceType, x1, y1, z1, x2, y2, z2, notifyNeighbor = true) {
        let centerX = (x2 + x1) / 2;
        let centerZ = (z2 + z1) / 2;

        if (!this.blockExists(centerX, 64, centerZ)) {
            return;
        }

        let size = this.lightUpdateQueue.length;

        if (notifyNeighbor) {
            let max = 4;
            if (max > size) {
                max = size;
            }
            for (let i = 0; i < max; i++) {
                let meta = this.lightUpdateQueue[(this.lightUpdateQueue.length - i - 1)];
                if (meta.type === sourceType && meta.isOutsideOf(x1, y1, z1, x2, y2, z2)) {
                    return;
                }
            }
        }

        let centerChunk = this.getChunkAt(centerX >> 4, centerZ >> 4);
        if (!centerChunk.loaded) {
            return;
        }

        // Skip if section has no blocks
        let section1 = this.getChunkSectionAt(x1 >> 4, y1 >> 4, z1 >> 4);
        let section2 = this.getChunkSectionAt(x2 >> 4, y2 >> 4, z2 >> 4);
        if (section1 === section2 && section1.isEmpty()) {
            return;
        }

        // Add light update region to queue
        if (this.lightUpdateQueue.length < 9999) {
            this.lightUpdateQueue.push(new MetadataChunkBlock(sourceType, x1, y1, z1, x2, y2, z2));
        }

        // Max light updates in queue
        if (this.lightUpdateQueue.length > 10000) {
            this.lightUpdateQueue = [];
        }
    }

    blockExists(x, y, z) {
        if (y < 0 || y >= World.TOTAL_HEIGHT) {
            return false;
        } else {
            return this.chunkExists(x >> 4, z >> 4);
        }
    }

    chunkExists(chunkX, chunkZ) {
        return this.chunkProvider !== null && this.chunkProvider.chunkExists(chunkX, chunkZ);
    }

    neighborLightPropagationChanged(sourceType, x, y, z, level) { // level can be number (SKY) or [r,g,b] (BLOCK)
        if (!this.blockExists(x, y, z)) {
            return;
        }

        if (sourceType === EnumSkyBlock.SKY) {
            if (this.isAboveGround(x, y, z)) {
                level = 15;
            }
            // Compare numbers
            if (this.getSavedLightValue(sourceType, x, y, z) !== level) {
                this.updateLight(sourceType, x, y, z, x, y, z);
            }
        } else if (sourceType === EnumSkyBlock.BLOCK) {
            let typeId = this.getBlockAt(x, y, z);
            let block = Block.getById(typeId);
            
            let intensity = (typeId === 0 || block === null) ? 0 : block.getLightValue(this, x, y, z);
            let blockLight = [0, 0, 0];
            if (intensity > 0) {
                let color = block.getLightColorValue(this, x, y, z);
                blockLight[0] = Math.floor((color[0] / 255) * intensity);
                blockLight[1] = Math.floor((color[1] / 255) * intensity);
                blockLight[2] = Math.floor((color[2] / 255) * intensity);
            }

            // level is the propagated light [r,g,b]
            // blockLight is the block's own light [r,g,b]
            // We must use the max of each channel
            let finalLevel = [
                Math.max(blockLight[0], level[0]),
                Math.max(blockLight[1], level[1]),
                Math.max(blockLight[2], level[2])
            ];
            
            let savedLevel = this.getSavedLightValue(sourceType, x, y, z); // [r,g,b]
            
            // Compare arrays
            if (savedLevel[0] !== finalLevel[0] || savedLevel[1] !== finalLevel[1] || savedLevel[2] !== finalLevel[2]) {
                this.updateLight(sourceType, x, y, z, x, y, z);
            }
        }
    }

    registerNewBlock(blockClass, isTemp = false) {
        BlockRegistry.addNew(blockClass, blockClass.name.toUpperCase().replace(/\s/g, '_'), isTemp);
    }

    updateLightAt(x, y, z) {
        if (!this.blockExists(x, y, z)) {
            return;
        }
        // This function is only for BLOCK light, so we just trigger an update
        this.updateLight(EnumSkyBlock.BLOCK, x, y, z, x, y, z);
    }

    /**
     * Get the first non-solid block
     */
    getHeightAt(x, z) {
        if (!this.chunkExists(x >> 4, z >> 4)) {
            return 0;
        }
        return this.getChunkAt(x >> 4, z >> 4).getHeightAt(x & 15, z & 15);
    }

    /**
     * Get the highest solid block
     */
    getHighestBlockAt(x, z) {
        if (!this.chunkExists(x >> 4, z >> 4)) {
            return 0;
        }
        return this.getChunkAt(x >> 4, z >> 4).getHighestBlockAt(x & 15, z & 15);
    }

    /**
     * Is the highest solid block or above
     */
    isHighestBlock(x, y, z) {
        let chunk = this.getChunkAt(x >> 4, z >> 4)
        return chunk.isHighestBlock(x & 15, y, z & 15);
    }

    /**
     * Is above the highest solid block
     */
    isAboveGround(x, y, z) {
        let chunk = this.getChunkAt(x >> 4, z >> 4)
        return chunk.isAboveGround(x & 15, y, z & 15);
    }

    getTotalLightAt(x, y, z) {
        if (!this.blockExists(x, y, z)) {
            return 15;
        }

        // This function is now monochrome-only, for brightness.
        // It uses the new logic in ChunkSection.js
        let section = this.getChunkSectionAt(x >> 4, y >> 4, z >> 4);
        return section.getTotalLightAt(x & 15, y & 15, z & 15);
    }

    getTotalRgbLightAt(x, y, z) {
        // Use getChunkAtBlock which returns a section, or null
        const section = this.getChunkAtBlock(x, y, z);
        if (!section) {
            return [1.0, 1.0, 1.0]; // Default full light
        }

        const skyLightLevel = section.getLightAt(EnumSkyBlock.SKY, x & 15, y & 15, z & 15);
        
        // GetLightAt for BLOCK returns [r, g, b]
        const [blockR, blockG, blockB] = section.getLightAt(EnumSkyBlock.BLOCK, x & 15, y & 15, z & 15); 

        // Combine and normalize
        const maxLight = 15.0;
        let finalR = Math.max(blockR, skyLightLevel) / maxLight;
        let finalG = Math.max(blockG, skyLightLevel) / maxLight;
        let finalB = Math.max(blockB, skyLightLevel) / maxLight;
        
        return [finalR, finalG, finalB];
    }

    getSavedLightValue(sourceType, x, y, z) {
        if (!this.blockExists(x, y, z)) {
            // Sky light is 15 at max height, Block light is 0
            return sourceType === EnumSkyBlock.SKY ? 15 : [0, 0, 0]; 
        }

        let section = this.getChunkSectionAt(x >> 4, y >> 4, z >> 4);
        return section.getLightAt(sourceType, x & 15, y & 15, z & 15);
    }

    setLightAt(sourceType, x, y, z, lightLevel) { // lightLevel is [r,g,b] for BLOCK
        if (!this.chunkExists(x >> 4, z >> 4)) {
            return;
        }

        let section = this.getChunkSectionAt(x >> 4, y >> 4, z >> 4);
        section.setLightAt(sourceType, x & 15, y & 15, z & 15, lightLevel);

        // Rebuild chunk
        this.onBlockChanged(x, y, z);
    }

    isSolidBlockAt(x, y, z) {
        let typeId = this.getBlockAt(x, y, z);
        if (typeId === 0) {
            return false;
        }

        let block = Block.getById(typeId);
        return block !== null && block.isSolid();
    }

    isHalfBlockAt(x, y, z) {
        let typeId = this.getBlockAt(x, y, z);
        if (typeId === 0) {
            return false;
        }

        let block = Block.getById(typeId);
        return block !== null && block.isHalf(this, x, y, z);
    }

    isTranslucentBlockAt(x, y, z) {
        let typeId = this.getBlockAt(x, y, z);
        return typeId === 0 || Block.getById(typeId).isTranslucent();
    }
    
    setBlockstateAt(x, y, z, state) {
        let chunk = this.getChunkAt(x >> 4, z >> 4);
        chunk.setBlockstateAt(x & 15, y, z & 15, state);

        // Rebuild chunk
        this.onBlockChanged(x, y, z);
        if (this.minecraft.worldData.states) {this.minecraft.worldData.states[`${x},${y},${z}`] = state};
    }

    setBlockAt(x, y, z, type, isPlayer = false) {
        const prevId = this.getBlockAt(x, y, z);
        let chunk = this.getChunkAt(x >> 4, z >> 4);
        chunk.setBlockAt(x & 15, y, z & 15, type);
        const blockref = Block.getById(type);
        const blockref2 = Block.getById(prevId);

        if (blockref2) {
            blockref2.onBlockRemoved(this, x, y, z); 
        }

        if (this.minecraft.worldData.changes && isPlayer === true) {this.minecraft.worldData.changes[`${x},${y},${z}`] = type};

        const targetBlockCoord = `${x+0.5},${y+0.5},${z+0.5}`;

        this.connections.forEach(key => {
            const [coord1, coord2] = key.split('_to_');
            console.log(coord1, coord2, targetBlockCoord);
            if (coord1 === targetBlockCoord || coord2 === targetBlockCoord) {
                this.removeBlockEntity(key);
                console.log('remove ' + key);
            }
        });

        // TODO: fix possible race condition
        this.connections = this.connections.filter(key => {
            const [coord1, coord2] = key.split('_to_');
            return coord1 !== targetBlockCoord && coord2 !== targetBlockCoord;
        });

        // Rebuild chunk
        this.onBlockChanged(x, y, z);

        try {
            if (blockref && blockref.canTick) {
                //console.log('added tickable block');
                this.tickableBlocks[`${x},${y},${z}`] = {
                    x: x,
                    y: y,
                    z: z,
                    type: type,
                    tickData: {}
                };
            } else {
                if (this.tickableBlocks[`${x},${y},${z}`]) {
                    //console.log('removed tickable block');
                    delete this.tickableBlocks[`${x},${y},${z}`];
                }
            }
        } catch(e) {
            console.warn(e.stack);
        }
    }

    setBlockDataAt(x, y, z, data) {
        if (this.minecraft.worldData.data) {this.minecraft.worldData.data[`${x},${y},${z}`] = data};
        this.getChunkAt(x >> 4, z >> 4).setBlockDataAt(x & 15, y, z & 15, data);
    }

    setBlockRotationAt(x, y, z, data) {
        if (this.minecraft.worldData.rotation) {this.minecraft.worldData.rotation[`${x},${y},${z}`] = data};
        this.getChunkAt(x >> 4, z >> 4).setBlockRotationAt(x & 15, y, z & 15, data);
    }

    getBlockAt(x, y, z) {
        let chunkSection = this.getChunkAtBlock(x, y, z);
        return chunkSection == null ? 0 : chunkSection.getBlockAt(x & 15, y & 15, z & 15);
    }

    getBlockDataAt(x, y, z) {
        let chunkSection = this.getChunkAtBlock(x, y, z);
        return chunkSection == null ? 0 : chunkSection.getBlockDataAt(x & 15, y & 15, z & 15);
    }
    
    getBlockRotationAt(x, y, z) {
        let chunkSection = this.getChunkAtBlock(x, y, z);
        return chunkSection == null ? 0 : chunkSection.getBlockRotationAt(x & 15, y & 15, z & 15);
    }

    getBlockstateAt(x, y, z) {
        let chunkSection = this.getChunkAtBlock(x, y, z);
        return chunkSection == null ? 0 : chunkSection.getBlockstateAt(x & 15, y & 15, z & 15);
    }

    getBlockAtFace(x, y, z, face) {
        return this.getBlockAt(x + face.x, y + face.y, z + face.z);
    }

    getChunkSectionAt(chunkX, layerY, chunkZ) {
        return this.getChunkAt(chunkX, chunkZ).getSection(layerY);
    }

    onBlockChanged(x, y, z) {
        this.setModified(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1);
    }

    setModified(minX, minY, minZ, maxX, maxY, maxZ) {
        // To chunk coordinates
        minX = minX >> 4;
        maxX = maxX >> 4;
        minY = minY >> 4;
        maxY = maxY >> 4;
        minZ = minZ >> 4;
        maxZ = maxZ >> 4;

        // Minimum and maximum y
        minY = Math.max(0, minY);
        maxY = Math.min(15, maxY);

        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                for (let z = minZ; z <= maxZ; z++) {
                    if (this.chunkExists(x, z)) {
                        this.getChunkSectionAt(x, y, z).isModified = true;
                    }
                }
            }
        }
    }

    rayTraceEntities(from, to, reach) {
        let closestEntity = null;
        let closestDist = reach;

        for (let entity of this.entities) {
            if (entity === this.minecraft.player) continue; // Don't hit yourself
            
            let intercept = entity.boundingBox.calculateIntercept(from, to);
            if (intercept) {
                let dist = from.distanceTo(intercept);
                if (dist < closestDist) {
                    closestDist = dist;
                    closestEntity = entity;
                }
            }
        }
        return closestEntity;
    }

    rayTraceBlocks(from, to, slab = false) {
        let toX = MathHelper.floor(to.x);
        let toY = MathHelper.floor(to.y);
        let toZ = MathHelper.floor(to.z);
    
        let x = MathHelper.floor(from.x);
        let y = MathHelper.floor(from.y);
        let z = MathHelper.floor(from.z);
    
        let blockId = this.getBlockAt(x, y, z);
        let block = Block.getById(blockId);
    
        if (block != null && block.canInteract()) {
            let hit = block.collisionRayTrace(this, x, y, z, from, to);
            if (hit != null) {
                // Check for slab condition
                //console.log(slab, from.y, y);
                if (slab) {
                    if (hit.face === EnumBlockFace.TOP) {
                        return 0;
                    }
                    if (hit.face === EnumBlockFace.BOTTOM) {
                        return 1;
                    }
                    if (from.y - y >= 0.5) {
                        return 1;
                    }
                }
                return hit;
            }
        }
    
        let lastHit = null;
    
        let counter = 200;
        while (counter-- >= 0) {
            if (x === toX && y === toY && z === toZ) {
                return lastHit;
            }
    
            let hitX = true;
            let hitY = true;
            let hitZ = true;
    
            let nearestX1 = 999.0;
            let nearestY1 = 999.0;
            let nearestZ1 = 999.0;
    
            if (toX > x) {
                nearestX1 = x + 1.0;
            } else if (toX < x) {
                nearestX1 = x;
            } else {
                hitX = false;
            }
    
            if (toY > y) {
                nearestY1 = y + 1.0;
            } else if (toY < y) {
                nearestY1 = y;
            } else {
                hitY = false;
            }
    
            if (toZ > z) {
                nearestZ1 = z + 1.0;
            } else if (toZ < z) {
                nearestZ1 = z;
            } else {
                hitZ = false;
            }
    
            let nearestX = 999.0;
            let nearestY = 999.0;
            let nearestZ = 999.0;
    
            let diffX = to.x - from.x;
            let diffY = to.y - from.y;
            let diffZ = to.z - from.z;
    
            if (hitX) {
                nearestX = (nearestX1 - from.x) / diffX;
            }
            if (hitY) {
                nearestY = (nearestY1 - from.y) / diffY;
            }
            if (hitZ) {
                nearestZ = (nearestZ1 - from.z) / diffZ;
            }
    
            if (nearestX === -0.0) {
                nearestX = -1.0E-4;
            }
            if (nearestY === -0.0) {
                nearestY = -1.0E-4;
            }
            if (nearestZ === -0.0) {
                nearestZ = -1.0E-4;
            }
    
            let face;
            if (nearestX < nearestY && nearestX < nearestZ) {
                face = toX > x ? EnumBlockFace.WEST : EnumBlockFace.EAST;
                from = new Vector3(nearestX1, from.y + diffY * nearestX, from.z + diffZ * nearestX);
            } else if (nearestY < nearestZ) {
                face = toY > y ? EnumBlockFace.BOTTOM : EnumBlockFace.TOP;
                from = new Vector3(from.x + diffX * nearestY, nearestY1, from.z + diffZ * nearestY);
            } else {
                face = toZ > z ? EnumBlockFace.NORTH : EnumBlockFace.SOUTH;
                from = new Vector3(from.x + diffX * nearestZ, from.y + diffY * nearestZ, nearestZ1);
            }
    
            x = MathHelper.floor(from.x) - (face === EnumBlockFace.EAST ? 1 : 0);
            y = MathHelper.floor(from.y) - (face === EnumBlockFace.TOP ? 1 : 0);
            z = MathHelper.floor(from.z) - (face === EnumBlockFace.SOUTH ? 1 : 0);
    
            blockId = this.getBlockAt(x, y, z);
            block = Block.getById(blockId);
            //console.log(blockId);

            if (blockId === 0) { 
                let blockBelowId = this.getBlockAt(x, y - 1, z);
                //console.log(blockBelowId);
                
                if (blockBelowId !== 0) { 
                    let blockBelow = Block.getById(blockBelowId);
                    
                    if (blockBelow != null && blockBelow.boundingBox && blockBelow.boundingBox.maxY > 1.0) {
                        y -= 1; 
                        blockId = blockBelowId;
                    }
                }
            }
    
            if (block != null && block.canInteract()) {
                let hit = block.collisionRayTrace(this, x, y, z, from, to);
                if (hit != null) {
                    // Check for slab condition
                    //console.log(slab, from.y, y);
                    if (slab) {
                        if (hit.face === EnumBlockFace.TOP) {
                            return 0;
                        }
                        if (hit.face === EnumBlockFace.BOTTOM) {
                            return 1;
                        }
                        if (from.y - y >= 0.5) {
                            return 1;
                        }
                    }
                    return hit;
                }
            }
        }
    
        return lastHit;
    }

    getCelestialAngle(partialTicks) {
        return MathHelper.calculateCelestialAngle(this.time, partialTicks);
    }

    getTemperature(x, y, z) {
        //0.75 default
        let chunkX = x >> 4;
        let chunkY = z >> 4;
        return this.getChunkProvider().getTemperatureInChunk(chunkX, chunkY, x & 15, y, z & 15);
    }

    getHumidity(x, y, z) {
        //0.85 default
        let chunkX = x >> 4;
        let chunkY = z >> 4;
        return this.getChunkProvider().getHumidityInChunk(chunkX, chunkY, x & 15, y, z & 15);
    }

    getSkyColor(x, z, partialTicks) {
        let angle = this.getCelestialAngle(partialTicks);
        let brightness = Math.cos(angle * 3.141593 * 2.0) * 2.0 + 0.5;

        if (brightness < 0.0) {
            brightness = 0.0;
        }
        if (brightness > 1.0) {
            brightness = 1.0;
        }

        let temperature = this.getTemperature(x, z);
        let rgb = this.getSkyColorByTemp(temperature);

        let red = (rgb >> 16 & 0xff) / 255;
        let green = (rgb >> 8 & 0xff) / 255;
        let blue = (rgb & 0xff) / 255;

        red *= brightness;
        green *= brightness;
        blue *= brightness;

        return new Vector3(red, green, blue);
    }

    getFogColor(partialTicks) {
        let angle = this.getCelestialAngle(partialTicks);
        let rotation = Math.cos(angle * Math.PI * 2.0) * 2.0 + 0.5;
        rotation = MathHelper.clamp(rotation, 0.0, 1.0);

        let x = 0.7529412;
        let y = 0.84705883;
        let z = 1.0;

        x = x * (rotation * 0.94 + 0.06);
        y = y * (rotation * 0.94 + 0.06);
        z = z * (rotation * 0.91 + 0.09);

        return new Vector3(x, y, z);
    }

    getSunriseSunsetColor(partialTicks) {
        let angle = this.getCelestialAngle(partialTicks);
        let rotation = Math.cos(angle * Math.PI * 2.0);

        let min = 0;
        let max = 0.4;

        // Check if rotation is inside of sunrise or sunset
        if (rotation >= -max && rotation <= max) {
            let factor = ((rotation - min) / max) * 0.5 + 0.5;
            let strength = Math.pow(1.0 - (1.0 - Math.sin(factor * Math.PI)) * 0.99, 2);

            // Calculate colors for sunrise and sunset
            return new Vector4(
                factor * 0.3 + 0.7,
                factor * factor * 0.7 + 0.2,
                0.2,
                strength
            );
        } else {
            return null;
        }
    }

    getStarBrightness(partialTicks) {
        let angle = this.getCelestialAngle(partialTicks);
        let rotation = 1.0 - (Math.cos(angle * Math.PI * 2.0) * 2.0 + 0.75);
        rotation = MathHelper.clamp(rotation, 0.0, 1.0);
        return rotation * rotation * 0.75;
    }

    getLightBrightnessForEntity(entity) {
        let level = this.getTotalLightAt(Math.floor(entity.x), Math.floor(entity.y), Math.floor(entity.z));
        return Math.max(level / 15, 0.1);
    }

    getLightBrightness(x, y, z) {
        let level = this.getTotalLightAt(x, y, z);
        return Math.max(level / 15, 0.1);
    }

    getSkyColorByTemp(temperature) {
        temperature /= 3;
        if (temperature < -1) {
            temperature = -1;
        }
        if (temperature > 1.0) {
            temperature = 1.0;
        }
        return MathHelper.hsbToRgb(0.6222222 - temperature * 0.05, 0.5 + temperature * 0.1, 1.0);
    }

    calculateSkylightSubtracted(partialTicks) {
        let angle = this.getCelestialAngle(partialTicks);
        let level = 1.0 - (Math.cos(angle * 3.141593 * 2.0) * 2.0 + 0.5);
        if (level < 0.0) {
            level = 0.0;
        }
        if (level > 1.0) {
            level = 1.0;
        }
        return Math.floor(level * 11);
    }

    addEntity(entity) {
        this.entities.push(entity);
        this.newEntity = entity;
        entity.initRenderer();
        this.group.add(entity.renderer.group);
    }

    removeEntityById(id) {
        let entity = this.getEntityById(id);
        if (entity !== null) {
            this.entities.splice(this.entities.indexOf(entity), 1);
            this.group.remove(entity.renderer.group);
        }
    }

    getEntityById(id) {
        for (let entity of this.entities) {
            if (entity.id === id) {
                return entity;
            }
        }
        return null;
    }

    getSpawn() {
        return this.spawn;
    }

    setSpawn(x, z) {
        let y = this.getHeightAt(x, z);
        this.spawn = new Vector3(x, y + 8, z);
    }

    loadSpawnChunks() {
        let viewDistance = this.minecraft.settings.viewDistance;
        for (let x = -viewDistance; x <= viewDistance; x++) {
            for (let z = -viewDistance; z <= viewDistance; z++) {
                this.getChunkAt(x + this.spawn.x >> 4, z + this.spawn.z >> 4);
            }
        }
        console.log('spawn chunks!');
        this.spawn.y = this.getHeightAt(this.spawn.x, this.spawn.z);

        if (this.getBlockAt(this.spawn.x, this.spawn.y, this.spawn.z) !== 0) {
            this.spawn.y += 1;
            if (this.getBlockAt(this.spawn.x, this.spawn.y, this.spawn.z) !== 0) {
                this.spawn.y += 1;
                if (this.getBlockAt(this.spawn.x, this.spawn.y, this.spawn.z) !== 0) {
                    this.spawn.y += 1;
                }
            }
        }
    }

    getChunkProvider() {
        return this.chunkProvider;
    }

    clearEntities() {
        for (let entity of this.entities) {
            this.removeEntityById(entity.id);
        }
    }

}