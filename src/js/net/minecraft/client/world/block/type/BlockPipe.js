import Block from "../Block.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockPipe extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Pipe";
        this.canTick = true;
        this.visible = true;
        this.rotatable = false;
        this.multipart = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    isTranslucent() {
        return true;
    }

    isSolid() {
        return false;
    }

    isLiquid() {
        return false;
    }

    /**
     * Block data (0-7) indicates stored fluid amount inside the pipe.
     */
    onTick(world, x, y, z, ticks) {
        // Run less frequently like water
        const ticksOn = [5, 10, 15, 20];
        if (!ticksOn.includes(ticks)) { return; }

        const MAX = 7;
        const AIR = 0;
        const WATER_ID = world.minecraft.blockRegistry?.WATER?.id ?? 9;

        let current = world.getBlockDataAt(x, y, z) || 0;
        if (current < 0) current = 0;

        if (current === 0) {
            // Try to pull from adjacent water blocks
            const neigh = [ [x+1,y,z],[x-1,y,z],[x,y+1,z],[x,y-1,z],[x,y,z+1],[x,y,z-1] ];
            for (const [nx,ny,nz] of neigh) {
                const nid = world.getBlockAt(nx, ny, nz);
                if (nid === WATER_ID) {
                    const nd = world.getBlockDataAt(nx, ny, nz) || 0;
                    if (nd > 0) {
                        // take one unit from water
                        const newNd = nd - 1;
                        if (newNd <= 0) {
                            world.setBlockAt(nx, ny, nz, AIR, true);
                            world.setBlockDataAt(nx, ny, nz, 0);
                        } else {
                            world.setBlockDataAt(nx, ny, nz, newNd);
                        }
                        world.setBlockDataAt(x, y, z, 1);
                        return;
                    }
                }
            }
            return;
        }

        // Try to equalize with neighboring pipes or push to water
        const neighbors = [ [x+1,y,z],[x-1,y,z],[x,y+1,z],[x,y-1,z],[x,y,z+1],[x,y,z-1] ];
        for (const [nx,ny,nz] of neighbors) {
            const nid = world.getBlockAt(nx, ny, nz);
            const block = nid === 0 ? null : Block.getById(nid);

            // Transfer into another pipe
            if (block && block.constructor && block.constructor.name === 'BlockPipe') {
                let nd = world.getBlockDataAt(nx, ny, nz) || 0;
                if (nd + 1 < current) {
                    world.setBlockDataAt(nx, ny, nz, nd + 1);
                    world.setBlockDataAt(x, y, z, current - 1);
                    return;
                }
                continue;
            }

            // If neighbor is empty air, try to create water (spill out)
            if (nid === AIR) {
                // create a water source with one unit
                world.setBlockAt(nx, ny, nz, WATER_ID, true);
                world.setBlockDataAt(nx, ny, nz, 7);
                world.setBlockDataAt(x, y, z, current - 1);
                return;
            }

            // If neighbor is water, push into it (increase depth up to MAX)
            if (block && block.isLiquid && block.isLiquid()) {
                let nd = world.getBlockDataAt(nx, ny, nz) || 0;
                if (nd < MAX) {
                    world.setBlockDataAt(nx, ny, nz, Math.min(MAX, nd + 1));
                    world.setBlockDataAt(x, y, z, current - 1);
                    return;
                }
            }
        }
    }

    getMultipart(world, x, y, z) {
        const fac = 1/16;
        const thickness = 4 * fac; // 4 pixel diameter
        const half = thickness / 2;

        // central section centered in block
        const cx0 = 0.5 - half;
        const cx1 = 0.5 + half;
        const cy0 = 0.5 - half;
        const cy1 = 0.5 + half;
        const cz0 = 0.5 - half;
        const cz1 = 0.5 + half;

        let base = [];

        // Central core (block + bbox for selection)
        const core = new BoundingBox(cx0, cy0, cz0, cx1, cy1, cz1);
        base.push(["block", this.textureSlotId, core]);
        base.push(["bbox", this.textureSlotId, core]);

        if (!world) { return base; }

        const neighbors = [
            {dx: 1, dy: 0, dz: 0}, {dx: -1, dy: 0, dz: 0},
            {dx: 0, dy: 1, dz: 0}, {dx: 0, dy: -1, dz: 0},
            {dx: 0, dy: 0, dz: 1}, {dx: 0, dy: 0, dz: -1}
        ];

        for (const {dx, dy, dz} of neighbors) {
            const nx = x + dx;
            const ny = y + dy;
            const nz = z + dz;
            const nid = world.getBlockAt(nx, ny, nz);
            if (nid === 0) { continue; }

            const nblock = Block.getById(nid);
            // Connect only to other pipes or pumps
            const connect = nblock && (nblock.constructor && (nblock.constructor.name === 'BlockPipe' || nblock.constructor.name === 'BlockPump'));
            if (!connect) { continue; }

            if (dx === 1) {
                base.push(["block", this.textureSlotId, new BoundingBox(cx1, cy0, cz0, 1, cy1, cz1)]);
                base.push(["bbox", this.textureSlotId, new BoundingBox(cx1, cy0, cz0, 1, cy1, cz1)]);
            }
            if (dx === -1) {
                base.push(["block", this.textureSlotId, new BoundingBox(0, cy0, cz0, cx0, cy1, cz1)]);
                base.push(["bbox", this.textureSlotId, new BoundingBox(0, cy0, cz0, cx0, cy1, cz1)]);
            }
            if (dz === 1) {
                base.push(["block", this.textureSlotId, new BoundingBox(cx0, cy0, cz1, cx1, cy1, 1)]);
                base.push(["bbox", this.textureSlotId, new BoundingBox(cx0, cy0, cz1, cx1, cy1, 1)]);
            }
            if (dz === -1) {
                base.push(["block", this.textureSlotId, new BoundingBox(cx0, cy0, 0, cx1, cy1, cz0)]);
                base.push(["bbox", this.textureSlotId, new BoundingBox(cx0, cy0, 0, cx1, cy1, cz0)]);
            }
            if (dy === 1) {
                base.push(["block", this.textureSlotId, new BoundingBox(cx0, cy1, cz0, cx1, 1, cz1)]);
                base.push(["bbox", this.textureSlotId, new BoundingBox(cx0, cy1, cz0, cx1, 1, cz1)]);
            }
            if (dy === -1) {
                base.push(["block", this.textureSlotId, new BoundingBox(cx0, 0, cz0, cx1, cy0, cz1)]);
                base.push(["bbox", this.textureSlotId, new BoundingBox(cx0, 0, cz0, cx1, cy0, cz1)]);
            }
        }

        return base;
    }
}

