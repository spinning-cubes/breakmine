import BlockRenderType from "../../../../util/BlockRenderType.js";
import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockIron extends Block {

    constructor(id, textureSlotId, ghost) {
        super(id, textureSlotId, undefined, ghost);
        this.name = this.ghost ? "Ghost ": ""
        this.name += "Iron Block";

        this.hardness = 20;
        this.correctTool = Pickaxe;
    }
}
