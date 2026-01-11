import GuiContainerCraftingTable from "../../../gui/screens/container/GuiContainerCraftingTable.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import Block from "../Block.js";

export default class BlockCraftingTable extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Crafting Table";

        this.hardness = 10;
        //this.hasContainer = true;
    }

    getGuiLeftMouseCliked() {
        return GuiContainerCraftingTable
    }

    getParticleTextureFace() {
        return EnumBlockFace.NORTH;
    }

    getTextureForFace(face) {
        switch (face) {
            case EnumBlockFace.BOTTOM:
                return 10;
            case EnumBlockFace.TOP:
                return this.textureSlotId - 1;
            case EnumBlockFace.SOUTH:
            case EnumBlockFace.NORTH:
            case EnumBlockFace.WEST:
                return this.textureSlotId;
            case EnumBlockFace.EAST:
                return this.textureSlotId + 1;
            default:
                return 10;
        }
    }
}
