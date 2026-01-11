import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockBricks extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Bricks";

        this.hardness = 16;
        this.correctTool = Pickaxe;
    }

}
