import Rope from "../functions/Rope.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import MovingObjectPosition from "../../../../util/MovingObjectPosition.js";
import * as THREE from "../../../../../../../../libraries/three.module.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import RotatingBlock from "../functions/RotatingBlock.js";
import BlockMossyCobblestone from "./BlockMossyCobblestone.js";
import Block from "../Block.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockShaft extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Shaft";
        
        this.hardness = 1;
        this.multipart = true;
        this.renderFaces = true;

        this.visible = false;
        this.canTick = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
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
            ["block", 4, new BoundingBox(
                            0, fac*11, fac*6, 
                            1, fac*15, fac*10
                        )],

            // bbox
            ["bbox", 1, this.boundingBox]
        ];
    }

    onRightClick(minecraft, world, x, y, z) {
        if (minecraft.player.isSneaking()) {
            const prevState = world.getBlockstateAt(x, y, z);
            //if (prevState ===)
            world.setBlockstateAt(x, y, z, newState);
        }
    }

    onBlockAdded(world, x, y, z) {
        let visibleVersion = new BlockShaft(99, 14);
        visibleVersion.visible = true;
        const rope = new RotatingBlock(world.group, visibleVersion, x+0.5, y+0.5, z+0.5, world.minecraft.worldRenderer);
        const ropeKey = `${x},${y},${z}_entity`;
        world.addBlockEntity(ropeKey, rope);
    }

    onBlockRemoved(world, x, y, z) {
        world.removeBlockEntity(`${x},${y},${z}_entity`);
    }

    onTick(world, x, y, z, ticks) {
        try {
            // Configuration: default RPM for a rotation source (redstone block)
            const DEFAULT_RPM = 16;
            // Convert RPM -> degrees per tick. (RPM * 360 deg) / (60 sec) / ticksPerSecond
            const degPerTick = (DEFAULT_RPM * 360 / 60) / world.minecraft.timer.ticksPerSecond;

            // Deterministic angle based on world time so powered shafts stay in sync
            const baseAngle = (world.time * degPerTick) % 360;

            const SHAFT_ID = 78; // from BlockRegistry
            const REDSTONE_ID = 57; // redstone block id

            // Helper to check if a block at given pos is a shaft
            const isShaft = (xx, yy, zz) => world.getBlockAt(xx, yy, zz) === SHAFT_ID;

            // Helper to determine the rotation factor:
            // +1 for Redstone on +X (xx + 1)
            // -1 for Redstone on -X (xx - 1) - THIS IS THE NEW OPPOSITE DIRECTION
            // 0 if no adjacent Redstone on the X-axis
            const getRotationFactor = (xx, yy, zz) => {
                if (world.getBlockAt(xx + 1, yy, zz) === REDSTONE_ID) return 1;
                if (world.getBlockAt(xx - 1, yy, zz) === REDSTONE_ID) return -1; // Opposite rotation
                return 0;
            };
            
            // Helper to check if a block at given pos has adjacent redstone. (simplified for power check)
            const hasAdjacentRedstone = (xx, yy, zz) => getRotationFactor(xx, yy, zz) !== 0;

            const ropeKey = `${x},${y},${z}_entity`;

            // For each principal axis, collect contiguous shafts and if any in the line is powered,
            // set a deterministic rotation angle (same for all shafts in that line) so they stay synced.
            const axes = [ {dx:1,dy:0,dz:0, prop:'rot_x'} ];

            let anyPowered = false;
            let lineRotationFactor = 0;

            for (const axis of axes) {
                const {dx, dy, dz, prop} = axis;

                // collect contiguous shafts along this axis (negative, current, positive)
                const linePositions = [];

                // negative direction
                let nx = x - dx, ny = y - dy, nz = z - dz;
                while (isShaft(nx, ny, nz)) {
                    linePositions.push([nx, ny, nz]);
                    nx -= dx; ny -= dy; nz -= dz;
                }

                // include current
                linePositions.push([x, y, z]);

                // positive direction
                nx = x + dx; ny = y + dy; nz = z + dz;
                while (isShaft(nx, ny, nz)) {
                    linePositions.push([nx, ny, nz]);
                    nx += dx; ny += dy; nz += dz;
                }

                if (linePositions.length === 0) continue;

                // check if any shaft in this line is powered by adjacent redstone
                let powered = false;
                for (const [px, py, pz] of linePositions) {
                    lineRotationFactor = getRotationFactor(px, py, pz);
                    if (lineRotationFactor !== 0) {
                        powered = true;
                        break; // Found a source, use its rotation factor for the entire line
                    }
                }

                if (powered) {
                    anyPowered = true;
                    // Apply the same deterministic angle to all shafts in the line,
                    // multiplied by the lineRotationFactor to set direction.
                    const angle = baseAngle * lineRotationFactor;
                    for (const [px, py, pz] of linePositions) {
                        const key = `${px},${py},${pz}_entity`;
                        const ent = world.ropes[key];
                        if (ent) {
                            ent[prop] = angle;
                        }
                    }
                }
            }

            // If none of the axis-lines were powered but this shaft itself is adjacent to redstone,
            // ensure it still spins (use rot_x as fallback to match previous visual orientation).
            // This is primarily for a single shaft not connected to others.
            if (!anyPowered) {
                lineRotationFactor = getRotationFactor(x, y, z);
                if (lineRotationFactor !== 0) {
                    const ent = world.ropes[ropeKey];
                    if (ent) {
                        ent.rot_x = baseAngle * lineRotationFactor;
                    }
                }
            }

        } catch(e) {
            // ignore silently
        }
    }

}
