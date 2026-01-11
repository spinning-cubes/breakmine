import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";

export default class BlockWater extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Water";
        this.canTick = true;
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

    isSolid() {
        return false;
    }

    isLiquid() {
        return true;
    }

    canInteract() {
        return false;
    }

    shouldRenderFace(world, x, y, z, face) {
        let typeId = world.getBlockAtFace(x, y, z, face);

        if (typeId === 0) {
            return true;
        }

        let block = Block.getById(typeId);
        if (block === null || (block.isTranslucent() && !block.isLiquid())){
            console.log('this one');
            return true;
        }

        if (world.getBlockDataAt(x, y, z) !== 0 && world.getBlockDataAt(x, y, z) !== 7) {
            if (face !== EnumBlockFace.TOP && face !== EnumBlockFace.BOTTOM) {
                return true;
            }
        }

        let topTypeId = world.getBlockAtFace(x, y+2, z, face);
        return (typeId !== this.id && face === EnumBlockFace.TOP) || (topTypeId !== this.id && face === EnumBlockFace.BOTTOM);
    }

    getBoundingBox(world, x, y, z) {
        let box = this.boundingBox.clone();
        if (world !== null && world.getBlockAt(x, y + 1, z) !== this.id) {
            box.maxY = 1.0 - 0.12;
        }
        if (world !== null) {
            if (world.getBlockDataAt(x, y, z) === 1) {
                box.maxY = (1 / 7) * 1;
            } else if (world.getBlockDataAt(x, y, z) === 2) {
                box.maxY = (1 / 7) * 2;
            } else if (world.getBlockDataAt(x, y, z) === 3) {
                box.maxY = (1 / 7) * 3;
            } else if (world.getBlockDataAt(x, y, z) === 4) {
                box.maxY = (1 / 7) * 4;
            } else if (world.getBlockDataAt(x, y, z) === 5) {
                box.maxY = (1 / 7) * 5;
            } else if (world.getBlockDataAt(x, y, z) === 6) {
                box.maxY = (1 / 7) * 6;
            }
        }
        return box;
    }

    onBlockPlaced(world, x, y, z, face) {
        const MAX_DEPTH = 7; 
        world.setBlockDataAt(x, y, z, MAX_DEPTH);
    }
    
    onTick(world, x, y, z, ticks) {
        const ticksOn = [5, 10, 15, 20];
        if (!ticksOn.includes(ticks)) {
            return;
        }

        const WATER_ID = this.id;
        const AIR_ID = 0;
        const MIN_DEPTH = 1; 
        const MAX_DEPTH = 7; 

        const currentDepth = world.getBlockDataAt(x, y, z);

        if (world.getBlockAt(x, y, z) !== WATER_ID || currentDepth <= 0) {
            return;
        }

        let maxNeighborDepth = 0; 

        const blockBelowId = world.getBlockAt(x, y - 1, z);
        const blockBelowData = world.getBlockDataAt(x, y - 1, z);

        const isBelowSolid = Block.getById(blockBelowId)?.isSolid() ?? false;

        if (blockBelowId === AIR_ID && currentDepth < 7) {
            world.setBlockAt(x, y - 1, z, WATER_ID, true);
            world.setBlockDataAt(x, y - 1, z, 7);
            return; 
        }

        const horizontalNeighbors2 = [
            [x + 1, y, z], 
            [x - 1, y, z], 
            [x, y, z + 1], 
            [x, y, z - 1]
        ];

        for (const [nx, ny, nz] of horizontalNeighbors2) {
            const neighborId = world.getBlockAt(nx, ny -1, nz);
            const neighborData = world.getBlockDataAt(nx, ny -1, nz);
            const blockBelowNeighborId = world.getBlockAt(nx, ny - 1, nz);
            if (neighborId === AIR_ID && isBelowSolid) {
                world.setBlockAt(nx, ny, nz, 0, true);

                world.setBlockAt(nx, ny - 1, nz, WATER_ID, true);
                world.setBlockDataAt(nx, ny - 1, nz, 7);
            }
        }

        if (blockBelowId === AIR_ID) {
            world.setBlockAt(x, y - 1, z, WATER_ID, true);
            world.setBlockDataAt(x, y - 1, z, currentDepth);
            return; 
        }

        if (blockBelowId === WATER_ID && blockBelowData < currentDepth) {
            world.setBlockDataAt(x, y - 1, z, currentDepth);
        }

        maxNeighborDepth = Math.max(maxNeighborDepth, blockBelowData);

        const newFlowDepth = currentDepth - 1;

        if (newFlowDepth >= MIN_DEPTH) {
            const horizontalNeighbors = [
                [x + 1, y, z], 
                [x - 1, y, z], 
                [x, y, z + 1], 
                [x, y, z - 1]
            ];

            for (const [nx, ny, nz] of horizontalNeighbors) {
                const neighborId = world.getBlockAt(nx, ny, nz);
                const neighborData = world.getBlockDataAt(nx, ny, nz);

                const blockBelowNeighborId = world.getBlockAt(nx, ny - 1, nz);

                const isSolidBelowNeighbor = blockBelowNeighborId !== AIR_ID && blockBelowNeighborId !== WATER_ID &&
                                             (typeof Block !== 'undefined' && Block.getById(blockBelowNeighborId)?.isSolid());

                if (neighborId === AIR_ID && isSolidBelowNeighbor) {
                    world.setBlockAt(nx, ny, nz, WATER_ID, true);
                    world.setBlockDataAt(nx, ny, nz, newFlowDepth);
                } 

                else if (neighborId === WATER_ID && neighborData < newFlowDepth) {
                    world.setBlockDataAt(nx, ny, nz, newFlowDepth);
                }

                maxNeighborDepth = Math.max(maxNeighborDepth, neighborData + 1);

                const diagonalNeighborData = world.getBlockDataAt(nx, ny - 1, nz);
                maxNeighborDepth = Math.max(maxNeighborDepth, diagonalNeighborData + 1);
            }
        }

        if (currentDepth === MAX_DEPTH) {
            return;
        }

        if (currentDepth === MIN_DEPTH && (isBelowSolid || blockBelowId === WATER_ID)) {

            maxNeighborDepth = Math.max(maxNeighborDepth, MIN_DEPTH);
        }

        if (currentDepth > maxNeighborDepth) {
            world.setBlockDataAt(x, y, z, maxNeighborDepth);

            if (maxNeighborDepth === 0) {
                world.setBlockAt(x, y, z, AIR_ID, true);
                world.setBlockDataAt(x, y, z, AIR_ID); 
            }
        }
    }
}
