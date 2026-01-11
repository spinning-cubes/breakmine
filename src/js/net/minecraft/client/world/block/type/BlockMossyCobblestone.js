import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockMossyCobblestone extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Mossy Cobblestone";

        this.hardness = 16;
        this.correctTool = Pickaxe;
    }

}
