import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockDiamond extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Diamond Block";

        this.hardness = 20;
        this.correctTool = Pickaxe;
    }

}
