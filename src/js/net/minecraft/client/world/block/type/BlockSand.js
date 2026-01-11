import Block from "../Block.js";
import FallingBlockEntity from "../../../entity/FallingBlockEntity.js";

export default class BlockSand extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Sand";

        // Sound
        this.sound = Block.sounds.sand;
        
        this.canTick = true;

        this.hardness = 5;
    }

    onTick(world, x, y, z, ticks) {
        const ticksOn = [2, 4, 8, 16, 20];
        if (ticksOn.includes(ticks)) {
            if (!(world.getBlockAt(x, y - 1, z)) || Block.getById(world.getBlockAt(x, y - 1, z)).isLiquid()) {
                world.addEntity(new FallingBlockEntity(world.minecraft, world, 12, x, y, z));
                world.setBlockAt(x, y, z, 0, true);
            }
        }
    }

}
