import Rope from "../functions/Rope.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import MovingObjectPosition from "../../../../util/MovingObjectPosition.js";
import * as THREE from "../../../../../../../../libraries/three.module.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import RotatingBlock from "../functions/RotatingBlock.js";
import BlockMossyCobblestone from "./BlockMossyCobblestone.js";
import Block from "../Block.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockBarrier extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Barrier";
        
        this.hardness = 99;
        this.multipart = true;
        this.renderFaces = true;

        this.visible = false;
        this.inventoryTab = EnumCreativeInventoryTab.MISC;
    }

    isTranslucent() {
        return true;
    }

    getOpacity() {
        return 0;
    }

    getTransparency() {
        return 0.3;
    }

    getMultipart(world, x, y, z) {
        const fac = 1/16;

        return [
            // fake blocks
            ["block", 21, new BoundingBox(0, 0, 0, 1, 1, 1)],

            // bbox
            ["bbox", 1, this.boundingBox]
        ];
    }

}
