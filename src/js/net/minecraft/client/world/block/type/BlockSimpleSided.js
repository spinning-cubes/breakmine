import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockSimpleSided extends Block {

    constructor(id, textureSlotId, name, tb, nesw, t, hardness = 8) {
        super(id, textureSlotId);
        this.name = name;

        this.tb = tb;
        this.nesw = nesw;
        this.t = t;

        this.hardness = hardness;
        this.inventoryTab = EnumCreativeInventoryTab.FOODSTUFFS;
    }

    getTextureForFace(face) {
        switch (face) {
            case EnumBlockFace.TOP:
                return this.t;
            case EnumBlockFace.BOTTOM:
            case EnumBlockFace.NORTH:
            case EnumBlockFace.SOUTH:
                return this.tb;
            default:
                return this.nesw;
        }
    }

}
