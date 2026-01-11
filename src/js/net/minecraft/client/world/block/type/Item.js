import BlockRenderType from "../../../../util/BlockRenderType.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";
import Block from "../Block.js";

export default class Item extends Block {

    constructor(id, textureSlotId, tool, name) {
        super(id, textureSlotId, tool);
        this.name = name;
        this.inventoryTab = EnumCreativeInventoryTab.MISC;
    }

    getRenderType() {
        return BlockRenderType.ITEM;
    }

    canPlaceOn() {
        return false;
    }

    canBePlaced() {
        return false;
    }
    
}
