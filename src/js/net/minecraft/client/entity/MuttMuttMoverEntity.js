import MuttMuttEntity from "./MuttMuttEntity.js";

/**
 * Simple implementation of a MuttMuttMoverEntity entity.
 */
export default class MuttMuttMoverEntity extends MuttMuttEntity {
    static name = 'MuttMuttMoverEntity';

    constructor(minecraft, world, id, x, y, z) {
        super(minecraft, world, id, x, y, z);

        this.actionCooldown = 0;
        this.heldItem = null;
        this.previous = null;
    }

    // Wander/pickup Logic
    updateAI() {
        // Update timer
        if (this.aiTimer > 0) {
            this.aiTimer--;
        }

        if (this.actionCooldown > 0) {
            this.actionCooldown--;
        }

        if (this.aiTimer <= 0) {
            this.aiTimer = 40 + Math.floor(Math.random() * 40);
            if (Math.random() < 0.5) {
                this.moveForward = 0.5;
                this.rotationYaw = Math.random() * 360;
            } else {
                this.moveForward = 0.0;
            }
        }
        
        if (this.heldItem) {
            this.attemptPlace();
        } else {
            this.attemptPickup();
        }
    }

    attemptPlace() {
        if (this.actionCooldown <= 0) {
            let targetX = Math.floor(this.x + Math.sin(this.rotationYaw * Math.PI / 180.0) * 0.6);
            let targetZ = Math.floor(this.z + Math.cos(this.rotationYaw * Math.PI / 180.0) * 0.6);
            let targetY = Math.floor(this.y);
            let blockId = this.world.getBlockAt(targetX, targetY, targetZ);

            if (blockId === 0 && this.heldItem) {
                this.world.setBlockAt(targetX, targetY, targetZ, this.heldItem);
                this.heldItem = null;
                this.actionCooldown = 20;
            }
        }
    }

    attemptPickup() {
        if (this.actionCooldown <= 0) {
            let targetX = Math.floor(this.x + Math.sin(this.rotationYaw * Math.PI / 180.0) * 0.6);
            let targetZ = Math.floor(this.z + Math.cos(this.rotationYaw * Math.PI / 180.0) * 0.6);
            let targetY = Math.floor(this.y);
            let blockId = this.world.getBlockAt(targetX, targetY, targetZ);

            if (blockId !== 0) {
                this.heldItem = blockId;
                this.world.setBlockAt(targetX, targetY, targetZ, 0);
                this.actionCooldown = 60;
            }
        }
    }
}