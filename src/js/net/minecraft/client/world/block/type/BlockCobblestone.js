import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockCobblestone extends Block {

    constructor(id, textureSlotId, ghost) {
        super(id, textureSlotId, undefined, ghost);
        this.name = this.ghost ? "Ghost ": ""
        this.name += "Cobblestone";

        this.hardness = 16;
        this.correctTool = Pickaxe;
    }

}
