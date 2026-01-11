import * as THREE from "../../../../../../../../libraries/three.module.js";
import MathHelper from "../../../../util/MathHelper.js";

export default class RotatingBlock {
    constructor(scene, block, x, y, z, worldRenderer) {
        this.worldRenderer = worldRenderer;
        this.blockRenderer = this.worldRenderer.blockRenderer;
        this.material = null;
        this.mesh = null;
        this.geometry = null;
        this.isRemoved = false;
        this.block = block;
        this.scene = scene;
        this.group = new THREE.Object3D();
        this.scene.add(this.group);
        this.rot_x = 0;
        this.rot_y = 0;
        this.rot_z = 0;
        this.x = x;
        this.y = y;
        this.z = z;
    }

    log(...args) {
        if (window.electronAPI && window.electronAPI.logToMain) {
            window.electronAPI.logToMain('info', ...args);
        }
    }

    safeDivide(a, b) {
        if (b === 0 || a === 0) {
            return 0;
        } else {
            return a / b;
        }
    }

    update() {
        if (this.isRemoved && this.mesh) {
            this.mesh.visible = false;
            return; 
        }

        this.disposeMesh(); 

        const block = this.block;

        if (block) {
            this.group.visible = true;
            this.mesh = this.blockRenderer.renderBlockInNullWorld(
                this.group, 
                block, 
                this.safeDivide(this.worldRenderer.minecraft.world.getTotalLightAt(this.x, this.y, this.z), 15), 
                this.x,
                this.y,
                this.z
            );

            if (this.mesh) {
                this.geometry = this.mesh.geometry;
            }
        } else {
            this.group.visible = false;
        }
        let interpolatedX = this.x;
        let interpolatedY = this.y;
        let interpolatedZ = this.z;

        if (this.mesh) {
            this.mesh.scale.set(1, 1, 1);
            this.mesh.position.set(interpolatedX, interpolatedY, interpolatedZ);
        }
        
        if (this.mesh) {
            this.mesh.rotation.x = MathHelper.toRadians(this.rot_x);
            this.mesh.rotation.y = MathHelper.toRadians(this.rot_y);
            this.mesh.rotation.z = MathHelper.toRadians(this.rot_z);
        }

        this.group.visible = true;
    }

    disposeMesh() {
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

    remove() {
        console.log('removing mesh');
        this.isRemoved = true;
        this.mesh.visible = false;
        this.disposeMesh();
        this.scene.remove(this.mesh);
    }
}
