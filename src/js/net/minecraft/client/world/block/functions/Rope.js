import * as THREE from "../../../../../../../../libraries/three.module.js";

export default class Rope {
    constructor(scene, p1Vector, p2Vector, segments, sagDepth) {
        this.p1Pos = p1Vector;
        this.p2Pos = p2Vector;
        this.CABLE_SEGMENTS = segments;
        this.SAG_DEPTH = sagDepth;
        this.isRemoved = false; 
        const cableMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFFFFF, 
            shininess: 50
        });
        this.cableLine = new THREE.Mesh(new THREE.BufferGeometry(), cableMaterial);
        this.cableLine.castShadow = true;
        this.cableLine.receiveShadow = true;
        this.scene = scene;
        this.scene.add(this.cableLine);
    }

    update() {
        if (this.isRemoved) {
            this.cableLine.visible = false;
            return; 
        }
        const p1 = this.p1Pos; 
        const p2 = this.p2Pos; 
        const points = [];
        const delta = p2.clone().sub(p1);
        const length = delta.length();
        const maxRange = 10;
        const distRatio = Math.min(1, length / maxRange);
        const currentSag = this.SAG_DEPTH * (1 - distRatio * distRatio);
        for (let i = 0; i <= this.CABLE_SEGMENTS; i++) {
            const t = i / this.CABLE_SEGMENTS;
            const x = p1.x + delta.x * t;
            const y = p1.y + delta.y * t;
            const z = p1.z + delta.z * t;
            const sagFactor = 4 * t * (1 - t);
            const sagOffset = sagFactor * currentSag;
            points.push(new THREE.Vector3(x, y - sagOffset, z));
        }
        if (points.length > 1) {
            const path = new THREE.CatmullRomCurve3(points);
            const tubeGeometry = new THREE.TubeGeometry(
                path,
                this.CABLE_SEGMENTS, 
                0.01,              
                8,                 
                false              
            );
            if (this.cableLine.geometry) {
                this.cableLine.geometry.dispose();
            }
            this.cableLine.geometry = tubeGeometry;
        }
    }

    remove() {
        console.log('removing cable');
        this.isRemoved = true; 
        this.cableLine.visible = false;
        if (this.cableLine.geometry) {
             this.cableLine.geometry.dispose();
        }
        if (this.cableLine.material) {
             this.cableLine.material.dispose();
        }
        this.scene.remove(this.cableLine);
    }
}
