import Block from "../Block.js";

export default class BlockDirt extends Block {

    constructor(id, textureSlotId, ghost) {
        super(id, textureSlotId, undefined, ghost);
        this.name = this.ghost ? "Ghost ": ""
        this.name += "Dirt";

        // Sound
        this.sound = Block.sounds.gravel;

        this.hardness = 8;
    }

}
