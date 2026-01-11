import EntityRenderer from "./EntityRenderer.js";
import * as THREE from "../../../../../../../libraries/three.module.js";
import Tessellator from "../Tessellator.js";

const TEXTURE_ATLAS_PATH = "/src/resources/terrain/terrain.png";

export default class RotatorRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        super(null);
        this.worldRenderer = worldRenderer;
        this.textureLoader = new THREE.TextureLoader();
        this.material = null;
        this.mesh = null;
        this.loadTexture();
    }

    loadTexture() {
        this.textureLoader.load(TEXTURE_ATLAS_PATH, (texture) => {
            texture.minFilter = THREE.NearestFilter;
            texture.magFilter = THREE.NearestFilter;
            this.material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
            if (this.mesh && !this.mesh.material) this.mesh.material = this.material;
        });
    }

    rebuild(entity) {
        this.disposeMesh();
        // reuse falling block geometry but we'll create a small plate
        const geom = new THREE.BoxGeometry(1, 1, 1);
        this.mesh = new THREE.Mesh(geom, this.material || new THREE.MeshBasicMaterial({color:0x888888}));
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
        let t = (entity.progress + partialTicks) / Math.max(1, entity.duration);
        const angle = t * Math.PI * 2; // full rotation
        let ix = entity.prevX + (entity.x - entity.prevX) * partialTicks;
        let iy = entity.prevY + (entity.y - entity.prevY) * partialTicks;
        let iz = entity.prevZ + (entity.z - entity.prevZ) * partialTicks;
        this.group.position.set(ix, iy + 0.5, iz);
        this.group.rotation.y = angle;
    }
}
