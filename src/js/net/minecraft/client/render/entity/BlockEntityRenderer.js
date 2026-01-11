import EntityRenderer from "./EntityRenderer.js";
import * as THREE from "../../../../../../../libraries/three.module.js";
import Tessellator from "../Tessellator.js";
import Block from "../../world/block/Block.js";

export default class BlockEntityRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        super(null);
        this.worldRenderer = worldRenderer;
        this.textureLoader = new THREE.TextureLoader();
        this.material = null;
        this.mesh = null;
        this.geometry = null;
        this.tessellator = new Tessellator(true);
        this.tessellator.bindTexture(this.worldRenderer.textureTerrain);
        this.blockRenderer = this.worldRenderer.blockRenderer;
    }

    rebuild(entity) {
        let meta = {};
        this.fillMeta(entity, meta);
        this.group.buildMeta = meta;

        this.disposeMesh();
        this.group.clear();

        const block = Block.getById(entity.blockId);
        
        if (block) {
            let brightness = meta.brightness;

            this.mesh = this.blockRenderer.renderBlockInNullWorld(
                this.group, 
                block, 
                brightness, 
                0,
                0,
                0
            );

            if (this.mesh) {
                this.geometry = this.mesh.geometry; 
                //this.mesh.scale.set(10, 10, 10); 
                //this.mesh.rotation.set(90, 0, 0); 
                this.mesh.position.set(entity.x + 0.5, entity.y + 0.5, entity.z + 0.5); 
            }
        }
        this.group.add(this.mesh);
    }

    disposeMesh() {
        if (this.mesh) {
            this.group.remove(this.mesh);
            if (this.mesh.geometry) this.mesh.geometry.dispose();
            this.mesh = null;
        }
    }

    render(entity, partialTicks) {
        if (!this.mesh) this.rebuild(entity);
        if (entity.isDead) { this.group.visible = false; return; }
        this.group.visible = true;
    }
}
