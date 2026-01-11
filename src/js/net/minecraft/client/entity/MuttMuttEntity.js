import EntityLiving from './EntityLiving.js';
import Block from '../world/block/Block.js'
import MathHelper from '../../util/MathHelper.js'
import Vector3 from '../../util/Vector3.js'
import { BlockRegistry } from '../world/block/BlockRegistry.js'
import BoundingBox from '../../util/BoundingBox.js'
import explodeCraterAt from '../world/block/functions/Explosion.js';
import CreeperEntity from './CreeperEntity.js';

/**
 * Simple implementation of a MuttMutt entity.
 */
export default class MuttMuttEntity extends CreeperEntity {
    static name = 'MuttMuttEntity';

    constructor(minecraft, world, id, x, y, z) {
        super(minecraft, world, id, x, y, z);

        this.width = (1/16)*8;
        this.height = (1/16)*13;

        // Update bounding box
        let width = this.width / 2;
        this.boundingBox = new BoundingBox(
            x - width,
            y,
            z - width,
            x + width,
            y + this.height,
            z + width
        );
    }

    explode() {
        //
    }

    // Wander Logic
    updateAI() {
        // Update timer
        if (this.aiTimer > 0) {
            this.aiTimer--;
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
        
        // Reset fuse if player is lost
        this.setCreeperState(-1);
        if (this.currentFuse > 0) this.currentFuse--;
    }
}