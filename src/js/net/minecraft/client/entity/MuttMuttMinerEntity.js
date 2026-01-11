import BoundingBox from '../../util/BoundingBox.js'
import MuttMuttEntity from './MuttMuttEntity.js';

/**
 * Simple implementation of a MuttMuttMiner entity that mines blocks.
 */
export default class MuttMuttMinerEntity extends MuttMuttEntity {
    static name = 'MuttMuttMinerEntity';

    constructor(minecraft, world, id, x, y, z) {
        super(minecraft, world, id, x, y, z);
        this.texname = '-hardhat';
        this.mineCooldown = 0; // Initialize mining cooldown
    }

    // Wander/break Logic
    updateAI() {
        // Update AI movement timer
        if (this.aiTimer > 0) {
            this.aiTimer--;
        }

        // Update Mining Cooldown
        if (this.mineCooldown > 0) {
            this.mineCooldown--;
        }

        // Handle Movement/Wandering
        if (this.aiTimer <= 0) {
            this.aiTimer = 40 + Math.floor(Math.random() * 40);
            if (Math.random() < 0.5) {
                this.moveForward = 0.5;
                this.rotationYaw = Math.random() * 360;
            } else {
                this.moveForward = 0.0;
            }
        }

        // Handle Mining Logic
        this.attemptMining();
    }

    attemptMining() {
        // Only attempt to mine if the cooldown is finished
        if (this.mineCooldown <= 0) {
            // Calculate coordinates directly in front of the entity
            // We floor them to get integer block coordinates
            let targetX = Math.floor(this.x + Math.sin(this.rotationYaw * Math.PI / 180.0) * 0.6);
            let targetZ = Math.floor(this.z + Math.cos(this.rotationYaw * Math.PI / 180.0) * 0.6);
            let targetY = Math.floor(this.y);

            let blockId = this.world.getBlockAt(targetX, targetY, targetZ);
            
            // If the block is not air (0), break it
            if (blockId !== 0) {
                this.world.setBlockAt(targetX, targetY, targetZ, 0, true);
                this.mineCooldown = 20;
            }
        }
    }
}