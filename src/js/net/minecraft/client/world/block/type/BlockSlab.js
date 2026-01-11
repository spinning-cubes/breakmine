import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import Pickaxe from '../../tool/type/Pickaxe.js';

export default class BlockSlab extends Block {

    constructor(id, textureSlotId, name = "") {
        super(id, textureSlotId);
        this.name = name + " Slab";

        this.boundingBox = new BoundingBox(0.0, 0.0, 0.0, 1.0, 0.5, 1.0);

        this.hardness = 16;
        this.correctTool = Pickaxe;
    }

    /*getTextureForFace(face) {
        switch (face) {
            case EnumBlockFace.TOP:
                return this.textureSlotId - 1;
            case EnumBlockFace.BOTTOM:
                return this.textureSlotId - 1;
            default:
                return this.textureSlotId;
        }
    }*/

    shouldRenderFace(world, x, y, z, face) {
        return true;
    }
    
    isHalf(world, x, y, z) {
        if (world !== null) {
            const data = world.getBlockstateAt(x, y, z);
            return data === 0;
        } else {
            return true;
        }
    }

    isTranslucent() {
        return true;
    }
	
	getOpacity() {
        return 0;
    }
    
    getBoundingBox(world, x, y, z) {
        let box = this.boundingBox.clone();
        if (world !== null) {
            const data = world.getBlockstateAt(x, y, z);
            if (data === 0) {
                // bottom
                box.maxY = 0.5;
                box.minY = 0;
            } else if (data === 1) {
                // top
                box.maxY = 1;
                box.minY = 0.5;
            } else if (data === 2) {
                // left side
                box.maxY = 1;
                box.minY = 0;
                
                box.maxX = 1;
                box.minX = 0.5;
            } else if (data === 3) {
                // right side
                box.maxY = 1;
                box.minY = 0;
                
                box.maxX = 0.5;
                box.minX = 1;
            } else if (data === 4) {
                // north side
                box.maxY = 1;
                box.minY = 0;
                
                box.maxZ = 0.5;
                box.minZ = 1;
            } else if (data === 5) {
                // south side
                box.maxY = 1;
                box.minY = 0;
                 
                box.maxZ = 1;
                box.minZ = 0.5;
            }
        }
        return box;
    }
}
