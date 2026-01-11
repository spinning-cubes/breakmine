import Block from "../Block.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import ItemEntity from "../../../entity/ItemEntity.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockWire extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Wire";

        // Sound
        this.sound = Block.sounds.stone;
        
        this.canTick = true;

        this.hardness = 1;

        this.boundingBox = new BoundingBox(0.0, 0.0, 0.0, 1.0, 0.1, 1.0);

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

    getColor(world, x, y, z, face) {
        let temp = 15;
        if (world !== null) {
            temp = world.getBlockstateAt(x, y, z);
        }
        const grayscaleIntHex = [
            0x000000,
            0x111111,
            0x222222,
            0x333333,
            0x444444,
            0x555555,
            0x666666,
            0x777777,
            0x888888,
            0x999999,
            0xaaaaaa,
            0xbbbbbb,
            0xcccccc,
            0xdddddd,
            0xeeeeee,
            0xf5f5f5,
            0xffffff
        ];
        return grayscaleIntHex[temp];
    }

    isSolid() {
        return false;
    }
    
    static canWireConnectTo(blockId) {
        return Block.getById(blockId)?.redstoneConnects ?? false; 
    }
    
    calculateInputPower(world, x, y, z) {
        let maxPower = 0;
        const neighbors = [
            {dx: 0, dy: 0, dz: -1}, {dx: 0, dy: 0, dz: 1}, 
            {dx: -1, dy: 0, dz: 0}, {dx: 1, dy: 0, dz: 0}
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

        return maxPower;
    }
    
    onRedstoneTick(world, x, y, z, ticks) {
        // 1. Check for support block (existing logic)
        const blockAt = world.getBlockAt(x, y - 1, z);
        if (blockAt === 0 || blockAt === null || !Block.getById(blockAt).isSolid()) {
            world.setBlockAt(x, y, z, 0, true);
            world.addEntity(new ItemEntity(world.minecraft, world, this.id, x, y, z));
            return;
        }

        // 2. Power Propagation Logic
        const currentPower = world.getBlockstateAt(x, y, z);
        const newPower = this.calculateInputPower(world, x, y, z);

        if (newPower !== currentPower) {
            world.setBlockstateAt(x, y, z, newPower);
        }
    }
}
