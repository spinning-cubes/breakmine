import MuttMuttModel from '../../model/model/ModelMuttMutt.js';
import EntityRenderer from '../EntityRenderer.js';
import * as THREE from '../../../../../../../../libraries/three.module.js';

/**
 * Renderer for the MuttMutt entity.
 */
export default class MuttMuttRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        // Initialize with the Mutt Mutt model
        super(new MuttMuttModel());

        this.worldRenderer = worldRenderer;

        // Load the standard mutt mutt texture
        this.texture = worldRenderer.minecraft.getThreeTexture('mob/muttmutt.png');
        this.texture.magFilter = THREE.NearestFilter;
        this.texture.minFilter = THREE.NearestFilter;
    }

    prepareModel(entity) {
        this.texture = this.worldRenderer.minecraft.getThreeTexture(`mob/muttmutt${entity.texname ?? ''}.png`);
        this.texture.magFilter = THREE.NearestFilter;
        this.texture.minFilter = THREE.NearestFilter;
        this.model.texture = this.texture;
        this.tessellator.bindTexture(this.texture);
    }

    render(entity, partialTicks) {
        this.prepareModel(entity);
        super.render(entity, partialTicks);
        //this.group.position.setY(this.group.position.y - ((1/16) * 5.6)); //fix floating
    }

    fillMeta(entity, meta) {
        super.fillMeta(entity, meta);
        meta.shadowSize = 0.5; 
    }
}