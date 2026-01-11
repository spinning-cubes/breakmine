import BoundingBox from '../../util/BoundingBox.js'
import { BlockRegistry } from '../world/block/BlockRegistry.js';
import MuttMuttEntity from './MuttMuttEntity.js';

/**
 * An advanced MuttMutt builder with A* Pathfinding and natural pacing.
 */
export default class MuttMuttBuilderEntity extends MuttMuttEntity {
    static name = 'MuttMuttBuilderEntity';

    // Shared cache to prevent redundant network requests
    static structureCache = [];
    static loadingStarted = false;

    constructor(minecraft, world, id, x, y, z) {
        super(minecraft, world, id, x, y, z);
        this.texname = '-hardhat';
        
        // AI & Build State
        this.activeStructure = null; 
        this.buildQueue = [];        // Sorted list of blocks to build
        this.buildBase = null;       // The world offset for the structure
        
        // Timing Control (Slowing him down)
        this.ticksSinceLastAction = 0;
        this.buildDelay = 30;        // Ticks between placing/breaking (1.5 seconds)

        // Pathfinding State
        this.currentPath = [];       // Array of nodes {x,y,z}
        this.pathIndex = 0;
        this.pathTimer = 0;          // Re-path occasionally if stuck

        this.initResources();
    }

    /**
     * Loads structure files into the static cache.
     */
    async initResources() {
        if (MuttMuttBuilderEntity.structureCache.length > 0 || MuttMuttBuilderEntity.loadingStarted) {
            return;
        }

        MuttMuttBuilderEntity.loadingStarted = true;
        const structureFiles = [
            'arch.vdf', 
            'arena.vdf', 
            'bread_shack.vdf', 
            'house_simple.vdf'
        ];
        
        try {
            const loadPromises = structureFiles.map(file => 
                this.loadVDF(`/src/resources/structures/muttmutt/${file}`)
            );
            MuttMuttBuilderEntity.structureCache = await Promise.all(loadPromises);
        } catch (err) {
            console.error("MuttMuttBuilder failed to load structures:", err);
        }
    }

    async loadVDF(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const buffer = await response.arrayBuffer();
        const view = new DataView(buffer);
        let offset = 0;
        const LITTLE_ENDIAN = true;

        // Header Parsing
        const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
        offset += 4;
        if (magic !== 'VDF\u0000') throw new Error("Invalid VDF magic");

        offset += 2; // skip version
        const voxelCount = view.getUint32(offset, LITTLE_ENDIAN);
        offset += 4;
        offset += 8; // skip dataSize and reserved

        const structureData = [];
        for (let i = 0; i < voxelCount; i++) {
            const x = view.getInt32(offset, LITTLE_ENDIAN); offset += 4;
            const y = view.getInt32(offset, LITTLE_ENDIAN); offset += 4;
            const z = view.getInt32(offset, LITTLE_ENDIAN); offset += 4;
            let typeId = view.getUint8(offset++);
            if (typeId === 999) {
                typeId = 0;
            }
            
            structureData.push({ x, y, z, typeId });
        }
        return structureData;
    }

    updateAI() {
        if (!this.activeStructure) {
            super.updateAI(); // Default wandering behavior
            if (this.onGround && MuttMuttBuilderEntity.structureCache.length > 0 && Math.random() < 0.01) {
                this.startNewProject();
            }
        } else {
            this.processSmartBuildLogic();
        }
    }

    startNewProject() {
        const cache = MuttMuttBuilderEntity.structureCache;
        const rawStructure = cache[Math.floor(Math.random() * cache.length)];
        
        // Sort blocks: Y first (bottom-up), then outward from center
        this.buildQueue = [...rawStructure].sort((a, b) => {
            if (a.y !== b.y) return a.y - b.y;
            return (Math.abs(a.x) + Math.abs(a.z)) - (Math.abs(b.x) + Math.abs(b.z));
        });

        this.activeStructure = rawStructure;
        this.buildBase = {
            x: Math.floor(this.x) + (Math.random() > 0.5 ? 6 : -6),
            y: Math.floor(this.y),
            z: Math.floor(this.z) + (Math.random() > 0.5 ? 6 : -6)
        };
        
        this.currentPath = [];
        this.ticksSinceLastAction = 0;
    }

    processSmartBuildLogic() {
        if (this.buildQueue.length === 0) {
            this.activeStructure = null;
            this.moveForward = 0;
            return;
        }

        // --- BRAKE: Slow down the building speed ---
        this.ticksSinceLastAction++;
        
        const voxel = this.buildQueue[0];
        const tx = this.buildBase.x + voxel.x;
        const ty = this.buildBase.y + voxel.y;
        const tz = this.buildBase.z + voxel.z;

        const currentBlockId = this.world.getBlockAt(tx, ty, tz);

        // If block is already correct, move to next
        if (currentBlockId === voxel.typeId) {
            this.buildQueue.shift();
            return;
        }

        const dist = this.getDistanceTo(tx, ty, tz);

        // If within reach (roughly 3.5 blocks)
        if (dist < 3.8) {
            this.moveForward = 0;
            this.faceTarget(tx, tz); // Face target without tilting head

            // Only perform action if timer is ready
            if (this.ticksSinceLastAction >= this.buildDelay) {
                this.ticksSinceLastAction = 0; 

                // Clear obstructions first
                if (currentBlockId !== 0 && currentBlockId !== voxel.typeId) {
                    this.world.setBlockAt(tx, ty, tz, 0, true); 
                    return;
                }

                // Place block if not colliding with self
                const blockBB = new BoundingBox(tx, ty, tz, tx + 1, ty + 1, tz + 1);
                if (!this.boundingBox.intersects(blockBB)) {
                    this.world.setBlockAt(tx, ty, tz, voxel.typeId, true);
                    this.buildQueue.shift();
                } else {
                    this.moveForward = -0.4; // Nudge back
                }
            }
        } 
        else {
            this.navigateSmart(tx, ty, tz);
        }
    }

    faceTarget(x, z) {
        const dx = (x + 0.5) - this.x;
        const dz = (z + 0.5) - this.z;
        this.rotationYaw = (Math.atan2(dz, dx) * 180 / Math.PI) - 90;
        // Pitch is left at 0/inherited to keep head level as requested
    }

    navigateSmart(tx, ty, tz) {
        this.pathTimer++;
        if (this.currentPath.length === 0 || this.pathTimer > 30) {
            this.pathTimer = 0;
            const goal = this.findBestStandableNeighbor(tx, ty, tz);
            this.currentPath = this.findPathAStar(
                Math.floor(this.x), Math.floor(this.y), Math.floor(this.z),
                goal.x, goal.y, goal.z
            );
            this.pathIndex = 0;
        }
        this.followPath();
    }

    followPath() {
        if (this.currentPath.length === 0) return;

        const node = this.currentPath[this.pathIndex];
        const dx = (node.x + 0.5) - this.x;
        const dz = (node.z + 0.5) - this.z;
        const dy = node.y - this.y;

        this.faceTarget(node.x, node.z);
        this.moveForward = 0.45;

        if (this.onGround && (dy > 0.2 || this.collision)) {
            this.motionY = 0.42;
        }

        if ((dx*dx + dz*dz) < 0.35) {
            this.pathIndex++;
            if (this.pathIndex >= this.currentPath.length) {
                this.currentPath = [];
                this.moveForward = 0;
            }
        }
    }

    findPathAStar(sx, sy, sz, ex, ey, ez) {
        const openList = [];
        const closedSet = new Set();
        openList.push({ x: sx, y: sy, z: sz, g: 0, h: 0, f: 0, parent: null });

        let iterations = 0;
        while (openList.length > 0 && iterations < 300) {
            iterations++;
            openList.sort((a, b) => a.f - b.f);
            const current = openList.shift();

            if (Math.abs(current.x - ex) <= 1 && Math.abs(current.z - ez) <= 1 && Math.abs(current.y - ey) <= 1) {
                return this.reconstructPath(current);
            }

            const key = `${current.x},${current.y},${current.z}`;
            if (closedSet.has(key)) continue;
            closedSet.add(key);

            for (let n of [{x:1,z:0}, {x:-1,z:0}, {x:0,z:1}, {x:0,z:-1}]) {
                let nx = current.x + n.x, nz = current.z + n.z, ny = current.y;
                let walkable = false;

                if (this.isStepSafe(nx, ny, nz)) { walkable = true; }
                else if (this.isStepSafe(nx, ny + 1, nz)) { ny++; walkable = true; }
                else if (this.isStepSafe(nx, ny - 1, nz)) { ny--; walkable = true; }

                if (walkable) {
                    const g = current.g + 1;
                    const h = Math.abs(nx - ex) + Math.abs(ny - ey) + Math.abs(nz - ez);
                    openList.push({ x: nx, y: ny, z: nz, g, h, f: g + h, parent: current });
                }
            }
        }
        return [];
    }

    reconstructPath(node) {
        const path = [];
        while (node) { path.push({ x: node.x, y: node.y, z: node.z }); node = node.parent; }
        return path.reverse();
    }

    isStepSafe(x, y, z) {
        return this.world.getBlockAt(x, y, z) === 0 && 
               this.world.getBlockAt(x, y + 1, z) === 0 && 
               this.world.getBlockAt(x, y - 1, z) !== 0;
    }

    findBestStandableNeighbor(tx, ty, tz) {
        for (let o of [{x:2,z:0}, {x:-2,z:0}, {x:0,z:2}, {x:0,z:-2}]) {
            if (this.isStepSafe(tx + o.x, ty, tz + o.z)) return { x: tx + o.x, y: ty, z: tz + o.z };
        }
        return { x: tx, y: ty, z: tz };
    }

    getDistanceTo(x, y, z) {
        const dx = (x + 0.5) - this.x;
        const dy = (y + 0.5) - this.y;
        const dz = (z + 0.5) - this.z;
        return Math.sqrt(dx*dx + dy*dy + dz*dz);
    }
}