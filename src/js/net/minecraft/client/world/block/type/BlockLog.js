import Block from "../Block.js";

export default class BlockLog extends Block {

    constructor(id, textureSlotId, woodName) {
        super(id, textureSlotId);
        this.name = woodName + " Log";

        // Sound
        this.sound = Block.sounds.wood;

        this.hardness = 10;
    }

    getTextureForFace(face) {
        return this.textureSlotId + (face.isYAxis() ? 1 : 0);
    }
}
