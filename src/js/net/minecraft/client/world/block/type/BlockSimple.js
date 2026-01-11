import Block from "../Block.js";

export default class BlockSimple extends Block {

    constructor(id, textureSlotId, name, hardness = 8) {
        super(id, textureSlotId);
        this.name = name;

        this.hardness = hardness;
    }

}
