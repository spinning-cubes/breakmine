import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockSnow extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Snow";

        this.hardness = 6;
    }

}
