import Block from "../Block.js";
import FallingBlockEntity from "../../../entity/FallingBlockEntity.js";

export default class BlockGravel extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Gravel";

        // Sound
        this.sound = Block.sounds.gravel;
        
        this.canTick = true;

        this.hardness = 5;
    }

    onTick(world, x, y, z, ticks) {
        const ticksOn = [2, 4, 8, 16, 20];
        if (ticksOn.includes(ticks)) {
            if (!(world.getBlockAt(x, y - 1, z)) || Block.getById(world.getBlockAt(x, y - 1, z)).isLiquid()) {
                world.addEntity(new FallingBlockEntity(world.minecraft, world, 13, x, y, z));
                world.setBlockAt(x, y, z, 0, true);
            }
        }
    }

}
