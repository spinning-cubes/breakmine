import CreeperEntity from './CreeperEntity.js';
import BoundingBox from '../../util/BoundingBox.js';

export default class SheepEntity extends CreeperEntity {
    static name = 'SheepEntity';

    constructor(minecraft, world, id, x, y, z) {
        super(minecraft, world, id, x, y, z);

        this.width = 0.9;
        this.height = 1.3;

        let width = this.width / 2;
        this.boundingBox = new BoundingBox(
            x - width, y, z - width,
            x + width, y + this.height, z + width
        );

        this.health = 8.0;
        this.sheared = false;
    }

    updateAI() {
        this.currentFuse = 0;
        this.setCreeperState(-1);

        if (this.aiTimer > 0) {
            this.aiTimer--;
        }

        if (this.aiTimer <= 0) {
            this.aiTimer = 40 + Math.floor(Math.random() * 40);

            if (Math.random() < 0.3) {
                this.moveForward = 0.5;
                this.rotationYaw = Math.random() * 360;
            } else {
                this.moveForward = 0.0;
            }
        }

        if (this.onGround && this.collision) {
            this.jumping = true;
        }
    }

    explode() {
        //
    }

    getEyeHeight() {
        return 1.1;
    }
}