import ModelPig from '../../model/model/ModelPig.js';
import EntityRenderer from '../EntityRenderer.js';
import * as THREE from '../../../../../../../../libraries/three.module.js';

/**
 * Renderer for the Pig entity.
 */
export default class PigRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        // Initialize with the Pig model
        super(new ModelPig());

        this.worldRenderer = worldRenderer;

        // Load the standard pig texture
        this.texture = worldRenderer.minecraft.getThreeTexture('mob/pig.png');
        this.texture.magFilter = THREE.NearestFilter;
        this.texture.minFilter = THREE.NearestFilter;
    }

    prepareModel(entity) {
        this.model.texture = this.texture;
        this.tessellator.bindTexture(this.texture);
    }

    render(entity, partialTicks) {
        this.prepareModel(entity);
        super.render(entity, partialTicks);
        // Adjusted Y offset based on pig leg height (6)
        this.group.position.setY(this.group.position.y - ((1/16) * 2.0)); 
    }

    fillMeta(entity, meta) {
        super.fillMeta(entity, meta);
        meta.shadowSize = 0.7; // Pigs are slightly wider than Creepers
    }
}