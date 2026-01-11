import Block from "../client/world/block/Block.js";
import EnumSkyBlock from "./EnumSkyBlock.js";
import World from "../client/world/World.js";

export default class MetadataChunkBlock {

    constructor(type, x1, y1, z1, x2, y2, z2) {
        this.type = type;
        this.x1 = x1;
        this.y1 = y1;
        this.z1 = z1;
        this.x2 = x2;
        this.y2 = y2;
        this.z2 = z2;
    }

    updateBlockLightning(world) {
        let centerX = (this.x2 - this.x1) + 1;
        let centerY = (this.y2 - this.y1) + 1;
        let centerZ = (this.z2 - this.z1) + 1;
        let index = centerX * centerY * centerZ;
        if (index > 32768) {
            return;
        }

        // === SPLIT LOGIC: SKY is monochrome, BLOCK is RGB ===
        if (this.type === EnumSkyBlock.SKY) {
            this.updateSkyLight(world);
        } else if (this.type === EnumSkyBlock.BLOCK) {
            this.updateBlockLight(world);
        }
    }

    /**
     * Handles monochrome Sky Light propagation
     */
    updateSkyLight(world) {
        for (let x = this.x1; x <= this.x2; x++) {
            for (let z = this.z1; z <= this.z2; z++) {
                if (!world.blockExists(x, 0, z)) continue;
                let centerChunk = world.getChunkAt(x >> 4, z >> 4);
                if (!centerChunk.loaded) return;

                for (let y = this.y1; y <= this.y2; y++) {
                    if (y < 0 || y >= World.TOTAL_HEIGHT) continue;

                    let savedLightValue = world.getSavedLightValue(this.type, x, y, z); // number
                    let newLevel = 0;
                    let typeId = world.getBlockAt(x, y, z);
                    let block = Block.getById(typeId);
                    let opacity = (block === null || typeId === 0) ? 0 : Math.round(block.getOpacity() * 255);

                    if (opacity === 0) opacity = 1;

                    let level = 0; // number
                    if (world.isAboveGround(x, y, z)) {
                        level = 15;
                    }

                    if (opacity >= 15 && level === 0) {
                        newLevel = 0;
                    } else {
                        let x1Level = world.getSavedLightValue(this.type, x - 1, y, z); // number
                        let x2Level = world.getSavedLightValue(this.type, x + 1, y, z);
                        let bottomLevel = world.getSavedLightValue(this.type, x, y - 1, z);
                        let topLevel = world.getSavedLightValue(this.type, x, y + 1, z);
                        let z1Level = world.getSavedLightValue(this.type, x, y, z - 1);
                        let z2Level = world.getSavedLightValue(this.type, x, y, z + 1);

                        newLevel = Math.max(x1Level, x2Level, bottomLevel, topLevel, z1Level, z2Level);
                        newLevel -= opacity;
                        if (newLevel < 0) newLevel = 0;
                        if (level > newLevel) newLevel = level;
                    }

                    if (savedLightValue === newLevel) continue;
                    world.setLightAt(this.type, x, y, z, newLevel); // number

                    let decreasedLevel = newLevel - 1;
                    if (decreasedLevel < 0) decreasedLevel = 0;

                    world.neighborLightPropagationChanged(this.type, x - 1, y, z, decreasedLevel);
                    world.neighborLightPropagationChanged(this.type, x, y - 1, z, decreasedLevel);
                    world.neighborLightPropagationChanged(this.type, x, y, z - 1, decreasedLevel);

                    if (x + 1 >= this.x2) world.neighborLightPropagationChanged(this.type, x + 1, y, z, decreasedLevel);
                    if (y + 1 >= this.y2) world.neighborLightPropagationChanged(this.type, x, y + 1, z, decreasedLevel);
                    if (z + 1 >= this.z2) world.neighborLightPropagationChanged(this.type, x, y, z + 1, decreasedLevel);
                }
            }
        }
    }

    /**
     * Handles RGB Block Light propagation
     */
    updateBlockLight(world) {
        for (let x = this.x1; x <= this.x2; x++) {
            for (let z = this.z1; z <= this.z2; z++) {
                if (!world.blockExists(x, 0, z)) continue;
                let centerChunk = world.getChunkAt(x >> 4, z >> 4);
                if (!centerChunk.loaded) return;

                for (let y = this.y1; y <= this.y2; y++) {
                    if (y < 0 || y >= World.TOTAL_HEIGHT) continue;

                    let savedLightValue = world.getSavedLightValue(this.type, x, y, z); // [r,g,b]
                    let newLevel = [0, 0, 0];
                    let typeId = world.getBlockAt(x, y, z);
                    let block = Block.getById(typeId);
                    let opacity = (block === null || typeId === 0) ? 0 : Math.round(block.getOpacity() * 255);

                    if (opacity === 0) opacity = 1;

                    // Get source light level (as [r,g,b])
                    let intensity = (typeId === 0 || block === null) ? 0 : block.getLightValue(world, x, y, z);
                    let level = [0, 0, 0]; // [r,g,b]
                    if (intensity > 0) {
                        let color = block.getLightColorValue(world, x, y, z);
                        level[0] = Math.floor((color[0] / 255) * intensity);
                        level[1] = Math.floor((color[1] / 255) * intensity);
                        level[2] = Math.floor((color[2] / 255) * intensity);
                    }

                    if (opacity >= 15 && intensity === 0) {
                        newLevel = [0, 0, 0];
                    } else {
                        // Get neighbor levels (all are [r,g,b])
                        let x1Level = world.getSavedLightValue(this.type, x - 1, y, z);
                        let x2Level = world.getSavedLightValue(this.type, x + 1, y, z);
                        let bottomLevel = world.getSavedLightValue(this.type, x, y - 1, z);
                        let topLevel = world.getSavedLightValue(this.type, x, y + 1, z);
                        let z1Level = world.getSavedLightValue(this.type, x, y, z - 1);
                        let z2Level = world.getSavedLightValue(this.type, x, y, z + 1);

                        // Find max per channel
                        newLevel[0] = Math.max(x1Level[0], x2Level[0], bottomLevel[0], topLevel[0], z1Level[0], z2Level[0]);
                        newLevel[1] = Math.max(x1Level[1], x2Level[1], bottomLevel[1], topLevel[1], z1Level[1], z2Level[1]);
                        newLevel[2] = Math.max(x1Level[2], x2Level[2], bottomLevel[2], topLevel[2], z1Level[2], z2Level[2]);

                        // Subtract opacity per channel
                        newLevel[0] -= opacity;
                        newLevel[1] -= opacity;
                        newLevel[2] -= opacity;

                        // Clamp to 0
                        if (newLevel[0] < 0) newLevel[0] = 0;
                        if (newLevel[1] < 0) newLevel[1] = 0;
                        if (newLevel[2] < 0) newLevel[2] = 0;

                        // Max with source light
                        if (level[0] > newLevel[0]) newLevel[0] = level[0];
                        if (level[1] > newLevel[1]) newLevel[1] = level[1];
                        if (level[2] > newLevel[2]) newLevel[2] = level[2];
                    }

                    // Compare arrays
                    if (savedLightValue[0] === newLevel[0] && savedLightValue[1] === newLevel[1] && savedLightValue[2] === newLevel[2]) {
                        continue;
                    }
                    
                    world.setLightAt(this.type, x, y, z, newLevel); // [r,g,b]

                    // Propagate decreased level
                    let decreasedLevel = [
                        newLevel[0] - 1 < 0 ? 0 : newLevel[0] - 1,
                        newLevel[1] - 1 < 0 ? 0 : newLevel[1] - 1,
                        newLevel[2] - 1 < 0 ? 0 : newLevel[2] - 1
                    ];

                    world.neighborLightPropagationChanged(this.type, x - 1, y, z, decreasedLevel);
                    world.neighborLightPropagationChanged(this.type, x, y - 1, z, decreasedLevel);
                    world.neighborLightPropagationChanged(this.type, x, y, z - 1, decreasedLevel);

                    if (x + 1 >= this.x2) world.neighborLightPropagationChanged(this.type, x + 1, y, z, decreasedLevel);
                    if (y + 1 >= this.y2) world.neighborLightPropagationChanged(this.type, x, y + 1, z, decreasedLevel);
                    if (z + 1 >= this.z2) world.neighborLightPropagationChanged(this.type, x, y, z + 1, decreasedLevel);
                }
            }
        }
    }

    isOutsideOf(x1, y1, z1, x2, y2, z2) {
        if (x1 >= this.x1 && y1 >= this.y1 && z1 >= this.z1 && x2 <= this.x2 && y2 <= this.y2 && z2 <= this.z2) {
            return true;
        }

        let radius = 1;
        if (x1 >= this.x1 - radius
            && y1 >= this.y1 - radius
            && z1 >= this.z1 - radius
            && x2 <= this.x2 + radius
            && y2 <= this.y2 + radius
            && z2 <= this.z2 + radius) {

            let distanceX = this.x2 - this.x1;
            let distanceY = this.y2 - this.y1;
            let distanceZ = this.z2 - this.z1;

            if (x1 > this.x1) {
                x1 = this.x1;
            }
            if (y1 > this.y1) {
                y1 = this.y1;
            }
            if (z1 > this.z1) {
                z1 = this.z1;
            }
            if (x2 < this.x2) {
                x2 = this.x2;
            }
            if (y2 < this.y2) {
                y2 = this.y2;
            }
            if (z2 < this.z2) {
                z2 = this.z2;
            }

            let newDistanceX = x2 - x1;
            let newDistanceY = y2 - y1;
            let newDistanceZ = z2 - z1;

            let size = distanceX * distanceY * distanceZ;
            let newSize = newDistanceX * newDistanceY * newDistanceZ;

            if (newSize - size <= 2) {
                this.x1 = x1;
                this.y1 = y1;
                this.z1 = z1;
                this.x2 = x2;
                this.y2 = y2;
                this.z2 = z2;
                return true;
            }
        }
        return false;
    }

}