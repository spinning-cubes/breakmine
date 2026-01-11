import Block from "../Block.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockLever extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Lever";

        // Sound
        this.sound = Block.sounds.stone;
        
        this.canTick = true;

        this.hardness = 1;

        this.boundingBox = new BoundingBox(0.0, 0.0, 0.0, 1.0, 1.0, 1.0);
        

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

    isSolid() {
        return false;
    }
    
    onRightClick(minecraft, world, x, y, z) {
        const current = world.getBlockstateAt(x, y, z);
        if (current >= 1) {
            world.setBlockstateAt(x, y, z, 0);
        } else {
            world.setBlockstateAt(x, y, z, 1);
        }
    }

    canPlaceOn() {
        return false;
    }
    
    onTick(world, x, y, z, ticks) {
        // 1. Check for support block (existing logic)
        const blockAt = world.getBlockAt(x, y - 1, z);
        if (blockAt === 0 || blockAt === null || !Block.getById(blockAt).isSolid()) {
            world.setBlockAt(x, y, z, 0);
            return;
        }
    }
}
