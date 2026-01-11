import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import DummyBlock from "../../../render/DummyBlock.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockStickyPiston extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Sticky Piston";
        
        this.canTick = true;

        this.hardness = 8;
        this.multipart = true;
        this.renderFaces = true;
        //this.applyAO = false;
        
        this.redstoneConnects = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    isTranslucent() {
        return true;
    }

    getOpacity() {
        return 0;
    }

    getTransparency() {
        return 0.3;
    }
    
    calculateInputPower(world, x, y, z) {
        let maxPower = 0;
        
        const neighbors = [
            {dx: 0, dy: 0, dz: -1}, {dx: 0, dy: 0, dz: 1},
            {dx: -1, dy: 0, dz: 0}, {dx: 1, dy: 0, dz: 0},
            {dx: 0, dy: -1, dz: 0}
        ];

        for (const {dx, dy, dz} of neighbors) {
            const nx = x + dx;
            const ny = y + dy;
            const nz = z + dz;

            const neighborId = world.getBlockAt(nx, ny, nz);
            const neighborState = world.getBlockstateAt(nx, ny, nz);

            if (neighborId === 53 || neighborId === 69) {
                if (neighborState > 0) {
                    maxPower = Math.max(maxPower, neighborState - 1);
                }
            } else if (neighborId === 54) {
                if (neighborState === 1) {
                    maxPower = Math.max(maxPower, 15);
                }
            } else if (neighborId === 57) {
                maxPower = Math.max(maxPower, 15);
            } else if (neighborId === 67) {
                if (neighborState === 1) {
                    maxPower = Math.max(maxPower, 15);
                }
            }
        }
        
        return maxPower > 0;
    }

    collisionRayTrace(world, x, y, z, start, end) {
        const data = world?.getBlockstateAt(x, y, z) ?? 0;

        switch (data) {
            case 0:
                this.boundingBox = new BoundingBox(0, 0, 0, 1, 1, 1);
                break;
            case 1:
                this.boundingBox = new BoundingBox(0, 0, 0, 1, 2, 1);
                break;
        }

        return super.collisionRayTrace(world, x, y, z, start, end);
    }

    getMultipart(world, x, y, z) {
        const fac = 1/16;
        const baseBbox = new BoundingBox(0, 0, 0, 1, fac*12, 1);
        const topBbox = new BoundingBox(0, 2-fac*4, 0, 1, 2, 1);
        const topBbox2 = new BoundingBox(0, fac*12, 0, 1, 1, 1);
        const base = {block: new DummyBlock(99, 0, 78, 80, 81, 81, 81, 81), bbox: baseBbox};
        const topBlock = {block: new DummyBlock(99, 0, 79, 77, 81, 81, 81, 81, true), bbox: topBbox};
        const topBlock2 = {block: new DummyBlock(99, 0, 79, 77, 81, 81, 81, 81, true), bbox: topBbox2};

        const blockstate = world?.getBlockstateAt(x, y, z) ?? 0;
        
        if (blockstate >= 1) {
            return [
                // fake blocks
                ["blockClass", 4, base],
                ["block", 4, new BoundingBox(fac*6, fac*12, fac*6, fac*10, 2-fac*3, fac*10)],
                ["blockClass", 5, topBlock],
    
                // bbox
                ["bbox", 4, baseBbox],
                ["bbox", 4, new BoundingBox(fac*6, fac*12, fac*6, fac*10, 2-fac*3, fac*10)],
                ["bbox", 5, topBbox],
            ];
        } else {
            return [
                // fake blocks
                ["blockClass", 4, base],
                ["blockClass", 5, topBlock2],
    
                // bbox
                ["bbox", 0, baseBbox],
                ["bbox", 0, topBbox2]
            ];
        }
    }

    onTick(world, x, y, z, ticks) {
        const newIsPowered = this.calculateInputPower(world, x, y, z);
        const isExtended = world.getBlockstateAt(x, y, z) === 1;

        // --- Step 1: Handle Extension (Unpowered to Powered) ---
        if (!isExtended && newIsPowered) {
            
            // Check the block 1 block in front (y + 1, assuming it extends upwards)
            const blockToPushX = x;
            const blockToPushY = y + 1;
            const blockToPushZ = z;
            const prevId = world.getBlockAt(blockToPushX, blockToPushY, blockToPushZ);
            
            // Check if there is a block to push
            if (prevId !== 0) {
                // Block is present. Check if it's movable (not unbreakable)
                if (Block.getById(prevId)?.unmoveable !== true) {
                    
                    // Check if the destination is clear (y + 2)
                    const destinationY = y + 2;
                    if (world.getBlockAt(blockToPushX, destinationY, blockToPushZ) === 0) {
                        
                        // 1. PUSH: Move the block
                        world.setBlockAt(blockToPushX, blockToPushY, blockToPushZ, 0, true); // Clear current block
                        world.setBlockAt(blockToPushX, destinationY, blockToPushZ, prevId, true); // Move block to destination

                        // 2. SUCCESS: Update the piston state to Extended (1)
                        world.setBlockstateAt(x, y, z, 1);
                        world.updateLightAt(x, y, z);
                    } else {
                        // Destination is blocked. Piston fails to extend.
                        // Do not update blockstate.
                    }
                } else {
                    // Block is unbreakable. Piston fails to extend.
                    // Do not update blockstate.
                }
            } else {
                // No block to push (Air is present).
                
                // 1. EXTEND: Update the piston state to Extended (1)
                world.setBlockstateAt(x, y, z, 1);
                world.updateLightAt(x, y, z);
            }

        // --- Step 2: Handle Retraction (Extended to Unpowered) ---
        } else if (isExtended && !newIsPowered) {
            
            // 1. New state is Retracted (0) - This is always successful on unpowering
            world.setBlockstateAt(x, y, z, 0);
            world.updateLightAt(x, y, z);
            
            // The position where the piston head was is 2 blocks from the base (y + 2)
            const blockToPullX = x;
            const blockToPullY = y + 2;
            const blockToPullZ = z;
            const pulledId = world.getBlockAt(blockToPullX, blockToPullY, blockToPullZ);

            // Check if the block at the extended head position is movable (not unbreakable, not air)
            if (pulledId !== 0 && Block.getById(pulledId)?.unmoveable !== true) {
                // Destination is y + 1, which is clear when retracting.
                const destinationY = y + 1;
                
                // 2. PULL: Move the block back
                world.setBlockAt(blockToPullX, blockToPullY, blockToPullZ, 0, true); // Clear block at old head position
                world.setBlockAt(blockToPullX, destinationY, blockToPullZ, pulledId, true); // Move block back
            }
        }
    }
    
}
