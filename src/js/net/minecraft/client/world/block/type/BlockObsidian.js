import Block from "../Block.js";
import Pickaxe from '../../tool/type/Pickaxe.js';
import BoundingBox from "../../../../util/BoundingBox.js";

export default class BlockObsidian extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Obsidian";

        this.hardness = 50;
        this.correctTool = Pickaxe;
        this.unmoveable = true;
    }

}
