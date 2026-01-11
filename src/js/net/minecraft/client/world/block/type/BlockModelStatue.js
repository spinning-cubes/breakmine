import Block from "../Block.js";
import PlayerModel from "../model/model/PlayerModel.js";
import BlockRenderType from "../../../../util/BlockRenderType.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockModelStatue extends Block {

    constructor(id, textureSlotId, name) {
        super(id, textureSlotId);
        this.name = name + ' Player Statue';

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
        let model = new PlayerModel(world);
        model.convertJson();
        return model.getMultipart(this.id);
    }
    
    getRenderType() {
        return BlockRenderType.MODEL;
    }

}
