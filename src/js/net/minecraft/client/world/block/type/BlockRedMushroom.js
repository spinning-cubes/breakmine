import BlockRenderType from "../../../../util/BlockRenderType.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import Block from "../Block.js";
import ItemEntity from "../../../entity/ItemEntity.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockRedMushroom extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Red Mushroom";

        this.boundingBox = new BoundingBox(0.3125, 0.0, 0.3125, 0.625, 0.5, 0.625);

        // Sound
        this.sound = Block.sounds.dirt;

        this.hardness = 1;
        
        this.canTick = true;
        this.inventoryTab = EnumCreativeInventoryTab.DECORATION;
    }

    getRenderType() {
        return BlockRenderType.DECORATION;
    }

    isTranslucent() {
        return true;
    }
    
    isDecoration() {
        return true;
    }

    isSolid() {
        return false;
    }
    
    onTick(world, x, y, z, ticks) {
        // 1. Check for support block (existing logic)
        const blockAt = world.getBlockAt(x, y - 1, z);
        if (blockAt === 0 || blockAt === null || !Block.getById(blockAt).isSolid()) {
            world.setBlockAt(x, y, z, 0, true);
            world.addEntity(new ItemEntity(world.minecraft, world, this.id, x, y, z));
            return;
        }
    }
}
