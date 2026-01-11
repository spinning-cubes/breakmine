import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";
import Block from "../Block.js";

export default class BlockWool extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.wool_list = [
            "Red", 
            "Orange", 
            "Yellow",
            "Lime",
            "Green",
            "Cyan",
            "Light Blue",
            "Blue",
            "Purple",
            "Magenta",
            "Pink",
            "White",
            "Light Gray",
            "Gray",
            "Black",
            "Brown",
        ];
        this.name = `${this.wool_list[textureSlotId - 27]} Wool`;

        // Sound
        this.sound = Block.sounds.cloth;

        this.hardness = 6;
        this.inventoryTab = EnumCreativeInventoryTab.BUILDING_BLOCKS;
    }

}
