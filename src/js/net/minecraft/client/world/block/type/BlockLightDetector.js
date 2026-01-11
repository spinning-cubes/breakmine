import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import Pickaxe from '../../tool/type/Pickaxe.js';
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockLightDetector extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Solar Panel";

        this.boundingBox = new BoundingBox(0.0, 0.0, 0.0, 1.0, 0.5, 1.0);

        this.hardness = 8;
        this.correctTool = Pickaxe;

        this.canTick = true;
        

        this.redstoneConnects = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    getTextureForFace(face) {
        switch (face) {
            case EnumBlockFace.TOP:
                return this.textureSlotId;
            case EnumBlockFace.BOTTOM:
                return this.textureSlotId;
            default:
                return this.textureSlotId;
        }
    }

    shouldRenderFace(world, x, y, z, face) {
        return true;
    }

    isTranslucent() {
        return true;
    }
	
	getOpacity() {
        return 0;
    }
    
    onTick(world, x, y, z, ticks) {
        let level = world === null ? 0 : world.getTotalLightAt(x, y, z);
        world.setBlockstateAt(x, y, z, level);
    }
}
