import Block from "../Block.js";
import LivingBlockLogic from "../../../misc/LivingBlockLogic.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockLiving extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = 'Living Block';

        this.hardness = 6;
        this.logic = new LivingBlockLogic(this.id);
        this.canTick = true;
        this.inventoryTab = EnumCreativeInventoryTab.MISC;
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
    
    onTick(world, x, y, z) {
        this.logic.step(world, x, y, z);
    }
}
