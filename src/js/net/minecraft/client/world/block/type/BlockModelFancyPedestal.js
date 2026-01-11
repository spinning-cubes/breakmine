import Block from "../Block.js";
import PedestalModel from "../model/model/PedestalModel.js";
import BlockRenderType from "../../../../util/BlockRenderType.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockModelFancyPedestal extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = 'Fancy Oak Pedestal';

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
        let model = new PedestalModel(world);
        model.convertJson();
        return model.getMultipart(this.id);
    }
    
    getRenderType() {
        return BlockRenderType.MODEL;
    }

}
