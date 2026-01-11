import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockOre extends Block {

    constructor(id, textureSlotId, name) {
        super(id, textureSlotId);
        this.name = name + " Ore";

        this.hardness = 24;
        this.correctTool = Pickaxe;
    }

}
