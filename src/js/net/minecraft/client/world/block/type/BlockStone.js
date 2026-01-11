import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockStone extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Stone";
        this.drops = 4;

        this.hardness = 16;
        this.correctTool = Pickaxe;
    }

}
