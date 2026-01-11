import Entity from "./Entity.js";

export default class RotatorEntity extends Entity {
    // Rotator entity is a purely visual helper which rotates a target block smoothly
    constructor(minecraft, world, targetX, targetY, targetZ) {
        super(minecraft, world, -5);
        this.width = 1.0;
        this.height = 1.0;
        this.targetX = targetX;
        this.targetY = targetY;
        this.targetZ = targetZ;
        this.progress = 0; // 0..1
        this.duration = 20; // ticks to rotate
        this.setPositionAndRotation(targetX + 0.5, targetY, targetZ + 0.5, 0, 0);
        this.initRenderer();
    }

    onEntityUpdate() {
        super.onEntityUpdate();
        if (this.isDead) return;

        this.progress++;
        if (this.progress >= this.duration) {
            // apply rotation to block (advance by 1 step)
            const world = this.world;
            const cur = world.getBlockRotationAt(this.targetX, this.targetY, this.targetZ) || 0;
            world.setBlockRotationAt(this.targetX, this.targetY, this.targetZ, (cur + 1) % 4);
            this.kill();
            return;
        }
    }
}
