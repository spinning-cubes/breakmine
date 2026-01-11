import BlockRenderType from "../../../../util/BlockRenderType.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";
import Block from "../Block.js";

class FakeButtonEvent {
    constructor(button) {
        this.button = button;
    }
}

export default class ItemPortalGun extends Block {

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

    onUse(minecraft, world, x, y, z, inventory, data) {
        minecraft.toggleX = !minecraft.toggleX;
        minecraft.handlePortalPlace(new FakeButtonEvent(minecraft.toggleX ? 0 : 2));
    }
    
}
