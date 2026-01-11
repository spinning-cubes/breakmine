import Block from "../Block.js";

export default class BlockWood extends Block {

    constructor(id, textureSlotId, woodName, ghost) {
        super(id, textureSlotId, undefined, ghost);
        this.name = this.ghost ? "Ghost ": "";
        this.name += woodName + " Planks";

        this.hardness = 10;
    }

}
