import Entity from "./Entity.js";

export default class BlockEntity extends Entity {
    constructor(minecraft, world, blockId, targetX, targetY, targetZ) {
        super(minecraft, world, -5);
        this.width = 1.0;
        this.height = 1.0;
        this.blockId = blockId;
        this.x = targetX;
        this.y = targetY;
        this.z = targetZ;
        this.setPosition(this.x, this.y, this.z);
        this.initRenderer();
    }

    onEntityUpdate() {
        super.onEntityUpdate();
        if (this.isDead) return;
    }
}
