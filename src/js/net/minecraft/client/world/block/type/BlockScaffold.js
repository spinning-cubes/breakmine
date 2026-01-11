import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";
import Block from "../Block.js";

export default class BlockScaffold extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Scaffold Dirt";

        // Sound
        this.sound = Block.sounds.gravel;

        this.hardness = 8;
        this.canTick = true;
        this.inventoryTab = EnumCreativeInventoryTab.MISC;
    }

    onTick(world, x, y, z, ticks) {
        const maxTime = 5;
        world.setBlockDataAt(x, y, z, world.getBlockDataAt(x, y, z) + 1);
        if (world.getBlockDataAt(x, y, z) > maxTime * 10) {
            world.setBlockDataAt(x, y, z, 0);
            world.setBlockAt(x, y, z, 0);
        }
    }

}
