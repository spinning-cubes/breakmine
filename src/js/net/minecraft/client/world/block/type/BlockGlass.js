import Block from "../Block.js";

export default class BlockGlass extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Glass";

        // Sound
        this.sound = Block.sounds.glass;

        this.hardness = 5;
    }

    isTranslucent() {
        return true;
    }

    shouldRenderFace(world, x, y, z, face) {
        let typeId = world.getBlockAtFace(x, y, z, face);
        return typeId === 0 || typeId !== this.id;
    }

    getOpacity() {
        return 0;
    }
}
