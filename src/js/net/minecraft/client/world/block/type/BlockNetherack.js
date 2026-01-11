import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockNetherack extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Netherack";

        this.hardness = 10;
        this.correctTool = Pickaxe;
    }

}
