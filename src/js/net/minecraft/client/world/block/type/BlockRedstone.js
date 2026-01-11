import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockRedstone extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Redstone Block";

        this.redstoneConnects = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }
    
}
