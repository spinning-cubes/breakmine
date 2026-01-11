import MovingObjectPosition from "../../../../util/MovingObjectPosition.js";
import * as THREE from "../../../../../../../../libraries/three.module.js";
import BlockRenderType from "../../../../util/BlockRenderType.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import Rope from "../functions/Rope.js";
import Block from "../Block.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class ItemWire extends Block {

    constructor(id, textureSlotId, tool, name) {
        super(id, textureSlotId, tool);
        this.name = name;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    getRenderType() {
        return BlockRenderType.ITEM;
    }

    canPlaceOn() {
        return false;
    }

    canBePlaced() {
        return false;
    }

    onUse(minecraft, world, x, y, z, inventory, data) {
        if (!data?.pos1) {
            minecraft.addMessageToChat(`connecting from ${x}, ${y}, ${z}`);
            data['pos1'] = new THREE.Vector3(x+0.5, y+0.5, z+0.5);
        } else if (!data?.pos2) {
            minecraft.addMessageToChat(`connected to ${x}, ${y}, ${z}`);
            data['pos2'] = new THREE.Vector3(x+0.5, y+0.5, z+0.5);
        } 
        if (data?.pos1 && data?.pos2) {
            const rope = new Rope(world.group, data.pos1, data.pos2, 1, 1.5); // TODO: Fix sag
            const ropeKey = `${data.pos1.x},${data.pos1.y},${data.pos1.z}_to_${data.pos2.x},${data.pos2.y},${data.pos2.z}`;
            world.addBlockEntity(ropeKey, rope);
            world.connections.push(ropeKey);
            data = {}
        }
        inventory.setItemDataInSelectedSlot(data);
    }
    
}
