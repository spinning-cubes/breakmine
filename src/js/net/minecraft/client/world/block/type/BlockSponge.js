import Block from "../Block.js";

export default class BlockSponge extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Sponge";

        // Sound
        this.sound = Block.sounds.dirt;

        this.hardness = 5;
    }

    onBlockAdded(world, x, y, z, slab) {
        for (let x1 = x - 3; x1 < x + 3; x1++) {
            for (let z1 = z - 3; z1 < z + 3; z1++) {
                for (let y1 = y - 3; y1 < y + 3; y1++) {
                    if (world.getBlockAt(x1, y1, z1) === 9) {
                        world.setBlockAt(x1, y1, z1, 0, true);
                    }
                }
            }
        }
    }

}
