import Block from "../Block.js";
import TestModel from "../model/model/TestModel.js";
import BlockRenderType from "../../../../util/BlockRenderType.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockModelTest extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = 'Oak Pedestal'; // was "test model" but not anymore
                                    // haha :)

        // Sound
        this.sound = Block.sounds.cloth;

        this.hardness = 6;
        this.inventoryTab = EnumCreativeInventoryTab.DECORATION;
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
    
    getModel(world, x, y, z) {
        let model = new TestModel(world);
        model.convertJson();
        return model.getMultipart(this.id);
    }
    
    getRenderType() {
        return BlockRenderType.MODEL;
    }

}
