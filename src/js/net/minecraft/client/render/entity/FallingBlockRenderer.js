import EntityRenderer from "./EntityRenderer.js";
import Tessellator from "../Tessellator.js";
import * as THREE from "../../../../../../../libraries/three.module.js";

const TEXTURE_ATLAS_PATH = "/src/resources/terrain/terrain.png";
const ATLAS_SIZE = 256;
const TILE_SIZE = 16;
const TILES_PER_ROW = ATLAS_SIZE / TILE_SIZE;
const TILE_UV_SIZE = TILE_SIZE / ATLAS_SIZE;

export default class FallingBlockRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        super(null);
        this.worldRenderer = worldRenderer;
        this.blockRenderer = this.worldRenderer.blockRenderer;
        this.textureLoader = new THREE.TextureLoader();
        this.material = null;
        this.mesh = null;
        this.loadTexture();
        this.geometry = null;
    }

    loadTexture() {
        this.textureLoader.load(TEXTURE_ATLAS_PATH, (texture) => {
            texture.minFilter = THREE.NearestFilter;
            texture.magFilter = THREE.NearestFilter;

            this.material = new THREE.MeshBasicMaterial({
                map: texture,
                side: THREE.DoubleSide
            });
            if (this.mesh && !this.mesh.material) {
                this.mesh.material = this.material;
            }
        });
    }

    createTileGeometry(tileX, tileY) {
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        
        // Calculate the starting U and V offsets for the specified tile
        const uOffset = tileX * TILE_UV_SIZE;
        // V is inverted: V=0 is the top of the THREE.js texture, V=1 is the bottom.
        // We calculate V_start (the lower V value of the tile)
        const vOffset = 1.0 - (tileY + 1) * TILE_UV_SIZE; 
        
        const uvs = [];
        const defaultFaceUVs = geometry.attributes.uv.array;
        
        for (let i = 0; i < defaultFaceUVs.length; i += 2) {
            const u_default = defaultFaceUVs[i];
            const v_default = defaultFaceUVs[i + 1];

            // Scale the default (0-1) UVs by TILE_UV_SIZE and then offset
            const u = uOffset + u_default * TILE_UV_SIZE;
            const v = vOffset + v_default * TILE_UV_SIZE;

            uvs.push(u, v);
        }

        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        
        return geometry;
    }

    disposeMesh() {
        console.log('removing mesh');
        if (this.mesh) {
            this.group.remove(this.mesh);
            
            // Dispose of the specific geometry created for this block, then clear the reference
            if (this.geometry) {
                this.geometry.dispose(); 
            }
            this.geometry = null; // Critical: Ensure the reference is cleared
            this.mesh = null;
        }
    }

    hideMesh() {
        if (this.group) {
            this.group.visible = false;
        }
    }

    rebuild(entity) {
        let meta = {};
        this.fillMeta(entity, meta);
        this.group.buildMeta = meta;

        // Dispose of the previous mesh and its geometry
        this.disposeMesh(); 

        const block = entity.getBlock();

        if (block && this.material) {
            const tileSlot = block.textureSlotId;
            const tileX = tileSlot % TILES_PER_ROW;
            const tileY = Math.floor(tileSlot / TILES_PER_ROW);
            this.geometry = this.createTileGeometry(tileX, tileY);
            
            this.mesh = new THREE.Mesh(this.geometry, this.material);
            this.group.add(this.mesh);
            this.group.visible = true;
        } else {
            this.group.visible = false;
        }
    }

    render(entity, partialTicks) {
        // Ensure the mesh is prepared and built (initial build)
        if (!this.mesh || !this.mesh.material) {
            this.prepareModel(entity);
        }
        
        // Critical: If the entity is dead, stop rendering/transforming.
        if (entity.isDead) {
            this.group.visible = false; 
            return;
        }

        // Ensure visibility if alive (WorldRenderer sets visibility in its loop, but this helps)
        this.group.visible = true; 
        
        if (this.mesh) {
            let interpolatedX = entity.prevX + (entity.x - entity.prevX) * partialTicks;
            let interpolatedY = entity.prevY + (entity.y - entity.prevY) * partialTicks;
            let interpolatedZ = entity.prevZ + (entity.z - entity.prevZ) * partialTicks;

            // Position the center of the 1x1 cube.
            this.group.position.set(interpolatedX, interpolatedY + 0.5, interpolatedZ); 
            this.group.scale.set(1, 1, 1);
            this.group.rotation.x = 0;
            this.group.rotation.y = 0;
            this.group.rotation.z = 0;
        }
    }

    prepareModel(entity) {
        if ((!this.mesh || !this.mesh.material) && this.material) {
            this.rebuild(entity);
        }
    }
}
