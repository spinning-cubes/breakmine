import Block from "../Block.js";

export default class BlockBedrock extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Bedrock";

        this.hardness = 1;
        this.unbreakable = true;
        this.unmoveable = true;
    }

}
