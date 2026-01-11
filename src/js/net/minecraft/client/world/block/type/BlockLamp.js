import Block from "../Block.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockLamp extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Lamp";

        // Sound
        this.sound = Block.sounds.glass;
        
        this.canTick = true;

        this.hardness = 1;
        

        this.redstoneConnects = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }
    
    calculateInputPower(world, x, y, z) {
        let maxPower = 0;
        
        const neighbors = [
            {dx: 0, dy: 0, dz: -1}, {dx: 0, dy: 0, dz: 1},
            {dx: -1, dy: 0, dz: 0}, {dx: 1, dy: 0, dz: 0},
            {dx: 0, dy: 1, dz: 0}, {dx: 0, dy: -1, dz: 0}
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
    
    onTick(world, x, y, z, ticks) {
        const newIsPowered = this.calculateInputPower(world, x, y, z);
        world.setBlockstateAt(x, y, z, newIsPowered ? 1 : 0);
        world.updateLightAt(x, y, z);
    }

    getLightValue(world, x, y, z) {
        if (world !== null) {
            const state = world.getBlockstateAt(x, y, z);
            if (state === 1) {
                return 15;
            } else {
                return 0;
            }
        } else {
            return 0;
        }
    }
    
    getTextureForFace(face, world, x, y, z) {
        if (world !== null) {
            const state = world.getBlockstateAt(x, y, z);
            if (state === 1) {
                return this.textureSlotId + 1;
            } else {
                return this.textureSlotId;
            }
        } else {
            return this.textureSlotId;
        }
    }
}
