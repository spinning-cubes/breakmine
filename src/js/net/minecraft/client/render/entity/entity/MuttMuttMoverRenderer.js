import MuttMuttModel from '../../model/model/ModelMuttMutt.js';
import EntityRenderer from '../EntityRenderer.js';
import * as THREE from '../../../../../../../../libraries/three.module.js';
import Block from '../../../world/block/Block.js';
import Tessellator from '../../Tessellator.js';
import MathHelper from '../../../../util/MathHelper.js';

/**
 * Renderer for the MuttMuttMover entity.
 */
export default class MuttMuttMoverRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        super(new MuttMuttModel());

        this.worldRenderer = worldRenderer;
        this.texture = worldRenderer.minecraft.getThreeTexture('mob/muttmutt.png');
        this.texture.magFilter = THREE.NearestFilter;
        this.texture.minFilter = THREE.NearestFilter;

        this.mesh2 = null;
        this.geometry2 = null;
        this.blockRenderer = this.worldRenderer.blockRenderer;
        this.material = null;
        this.group2 = new THREE.Object3D();
        this.mesh = null;
        this.geometry = null;
        this.tessellator = new Tessellator(true);
        this.tessellator.bindTexture(this.worldRenderer.textureTerrain);
    }

    disposeMesh() {
        //console.log('removing mesh');
        if (this.mesh2) {
            this.group2.remove(this.mesh2);
            
            // Dispose of the specific geometry created for this block, then clear the reference
            if (this.geometry2) {
                this.geometry2.dispose(); 
            }
            this.geometry2 = null; // Critical: Ensure the reference is cleared
            this.mesh2 = null;
        }
    }

    hideMesh() {
        if (this.group2) {
            this.group2.visible = false;
        }
    }

    rebuild(entity) {
        let meta = {};
        this.fillMeta(entity, meta);
        this.group.buildMeta = meta;
        this.group2.buildMeta = meta;

        this.disposeMesh(); 

        // Clear meshes
        this.group2.clear();
        this.group.clear();

        // Apply brightness and rebuild
        let brightness = this.group.buildMeta.brightness;
        this.tessellator.setColor(brightness, brightness, brightness);
        this.model.rebuild(this.tessellator, this.group);

        const block = Block.getById(entity.heldItem);

        if (block) {
            let brightness = meta.brightness;

            this.mesh2 = this.blockRenderer.renderBlockInNullWorld(
                this.group2, 
                block, 
                brightness, 
                0,
                0,
                0
            );

            if (this.mesh2) {
                this.geometry2 = this.mesh2.geometry; 
                //this.mesh2.scale.set(10, 10, 10); 
                //this.mesh2.rotation.set(90, 0, 0); 
            }
        }
    }

    prepareModel(entity) {
        this.texture = this.worldRenderer.minecraft.getThreeTexture(`mob/muttmutt${entity.texname ?? ''}.png`);
        this.texture.magFilter = THREE.NearestFilter;
        this.texture.minFilter = THREE.NearestFilter;
        this.model.texture = this.texture;
        this.tessellator.bindTexture(this.texture);
    }

    render(entity, partialTicks) {
        if (entity.previous !== entity.heldItem) {
            entity.previous = entity.heldItem;
            this.rebuild(entity);
        }
        if (this.mesh2) this.mesh2.position.set(entity.x, entity.y + (12 / 16) + 0.5, entity.z);
        this.prepareModel(entity);

        let rotationBody = this.interpolateRotation(entity.prevRenderYawOffset, entity.renderYawOffset, partialTicks);
        let rotationHead = this.interpolateRotation(entity.prevRotationYawHead, entity.rotationYawHead, partialTicks);

        let limbSwingStrength = entity.prevLimbSwingStrength + (entity.limbSwingStrength - entity.prevLimbSwingStrength) * partialTicks;
        let limbSwing = entity.limbSwingProgress - entity.limbSwingStrength * (1.0 - partialTicks);

        let yaw = rotationHead - rotationBody;
        let pitch = entity.prevRotationPitch + (entity.rotationPitch - entity.prevRotationPitch) * partialTicks;

        // Interpolate entity position
        let interpolatedX = entity.prevX + (entity.x - entity.prevX) * partialTicks;
        let interpolatedY = entity.prevY + (entity.y - entity.prevY) * partialTicks;
        let interpolatedZ = entity.prevZ + (entity.z - entity.prevZ) * partialTicks;

        // Translate using interpolated position
        this.group.position.setX(interpolatedX);
        this.group.position.setY(interpolatedY + 1.4);
        this.group.position.setZ(interpolatedZ);

        // Actual size of the entity
        let scale = 7.0 / 120.0;
        this.group.scale.set(-scale, -scale, scale);

        // Rotate entity model
        this.group.rotation.y = MathHelper.toRadians(-rotationBody + 180);

        // Render entity model
        let timeAlive = entity.ticksExisted + partialTicks;
        let stack = entity.renderer.group;
        this.model.render(stack, limbSwing, limbSwingStrength, timeAlive, yaw, pitch, partialTicks);
    }

    fillMeta(entity, meta) {
        super.fillMeta(entity, meta);
        meta.shadowSize = 0.5; 
    }
}