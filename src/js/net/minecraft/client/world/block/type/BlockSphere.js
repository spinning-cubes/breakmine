import Rope from "../functions/Rope.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import MovingObjectPosition from "../../../../util/MovingObjectPosition.js";
import * as THREE from "../../../../../../../../libraries/three.module.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import Sphere from "../functions/Sphere.js";
import BlockMossyCobblestone from "./BlockMossyCobblestone.js";
import Block from "../Block.js";

export default class BlockSphere extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Sphere";
        
        this.hardness = 1;
        this.multipart = true;
        this.renderFaces = true;

        this.visible = false;
        this.canTick = true;
    }

    isTranslucent() {
        return true;
    }

    getOpacity() {
        return 0;
    }

    getTransparency() {
        return 0.3;
    }

    getMultipart(world, x, y, z) {
        const fac = 1/16;

        return [
            // fake blocks
            ["block", 48, new BoundingBox(0, 0, 0, 1, 1, 1)],

            // bbox
            ["bbox", 1, this.boundingBox]
        ];
    }

    onBlockAdded(world, x, y, z) {
        const rope = new Sphere(world.group, null, x+0.5, y+0.5, z+0.5, world.minecraft.worldRenderer);
        const ropeKey = `${x},${y},${z}_entity`;
        world.addBlockEntity(ropeKey, rope);
    }

    onBlockRemoved(world, x, y, z) {
        world.removeBlockEntity(`${x},${y},${z}_entity`);
    }

    onTick(world, x, y, z, ticks) {
        try {
            world.ropes[`${x},${y},${z}_entity`].rot_x += 5;
            world.ropes[`${x},${y},${z}_entity`].rot_z += 5;
        } catch(e) {
            //
        }
    }

}
