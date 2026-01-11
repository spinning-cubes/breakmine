import EntityRenderer from '../EntityRenderer.js';
import ModelSheep from '../../model/model/ModelSheep.js';
import * as THREE from '../../../../../../../../libraries/three.module.js';

export default class SheepRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        super(new ModelSheep());
        this.worldRenderer = worldRenderer;

        this.baseTexture = worldRenderer.minecraft.getThreeTexture('mob/sheep.png');
        this.furTexture = worldRenderer.minecraft.getThreeTexture('mob/sheep_fur.png');
        
        [this.baseTexture, this.furTexture].forEach(t => {
            t.magFilter = THREE.NearestFilter;
            t.minFilter = THREE.NearestFilter;
        });
    }

    render(entity, partialTicks) {
        // Step 1: Render the base sheep skin
        this.tessellator.bindTexture(this.baseTexture);
        this.model.texture = this.baseTexture;
        super.render(entity, partialTicks); // This calls model.render()

        // Fix Y-position
        this.group.position.setY(this.group.position.y - 0.125);
    }
}