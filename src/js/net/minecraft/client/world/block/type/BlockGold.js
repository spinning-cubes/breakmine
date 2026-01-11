import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockGold extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Gold Block";

        this.hardness = 20;
        this.correctTool = Pickaxe;
    }

}
