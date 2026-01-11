import Block from "../Block.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockCable extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Cable";
        this.canTick = true;
        this.visible = true;
        this.rotatable = false;
        this.multipart = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    isTranslucent() { return true; }
    isSolid() { return false; }
    isLiquid() { return false; }

    onTick(world, x, y, z, ticks) {
        const ticksOn = [5,10,15,20];
        if (!ticksOn.includes(ticks)) return;

        const MAX = 15;
        const AIR = 0;

        let energy = world.getBlockDataAt(x, y, z) || 0;
        // Pull energy from adjacent solar panels
        const neighbors = [ [x+1,y,z],[x-1,y,z],[x,y+1,z],[x,y-1,z],[x,y,z+1],[x,y,z-1] ];
        for (const [nx,ny,nz] of neighbors) {
            const nid = world.getBlockAt(nx, ny, nz);
            const nblock = nid === 0 ? null : Block.getById(nid);
            if (!nblock) continue;

            // If neighbor is solar panel, use its blockstate (light level) as energy source
            if (nblock.constructor && nblock.constructor.name === 'BlockLightDetector') {
                const lvl = world.getBlockstateAt(nx, ny, nz) || 0;
                if (lvl > 0 && energy < MAX) {
                    const add = Math.max(1, Math.floor(lvl / 4));
                    energy = Math.min(MAX, energy + add);
                    world.setBlockDataAt(x, y, z, energy);
                    return;
                }
            }
        }

        // Transfer energy to neighboring cables or machines
        if (energy > 0) {
            for (const [nx,ny,nz] of neighbors) {
                const nid = world.getBlockAt(nx, ny, nz);
                const nblock = nid === 0 ? null : Block.getById(nid);
                if (!nblock) continue;

                // Transfer to cable
                if (nblock.constructor && nblock.constructor.name === 'BlockCable') {
                    let ne = world.getBlockDataAt(nx, ny, nz) || 0;
                    if (ne + 1 < energy) {
                        world.setBlockDataAt(nx, ny, nz, ne + 1);
                        world.setBlockDataAt(x, y, z, energy - 1);
                        return;
                    }
                    continue;
                }

                // Transfer to rotator
                if (nblock.constructor && nblock.constructor.name === 'BlockRotator') {
                    // give one energy unit to rotator (it will consume)
                    world.setBlockDataAt(nx, ny, nz, (world.getBlockDataAt(nx,ny,nz)||0) + 1);
                    world.setBlockDataAt(x, y, z, energy - 1);
                    return;
                }
            }
        }
    }

    getMultipart(world, x, y, z) {
        const fac = 1/16;
        const thickness = 4 * fac;
        const half = thickness / 2;

        const cx0 = 0.5 - half;
        const cx1 = 0.5 + half;
        const cy0 = 0.5 - half;
        const cy1 = 0.5 + half;
        const cz0 = 0.5 - half;
        const cz1 = 0.5 + half;

        let base = [];
        const core = new BoundingBox(cx0, cy0, cz0, cx1, cy1, cz1);
        base.push(["block", this.textureSlotId, core]);
        base.push(["bbox", this.textureSlotId, core]);

        if (!world) return base;

        const neighbors = [
            {dx:1,dy:0,dz:0},{dx:-1,dy:0,dz:0},{dx:0,dy:1,dz:0},{dx:0,dy:-1,dz:0},{dx:0,dy:0,dz:1},{dx:0,dy:0,dz:-1}
        ];

        for (const {dx,dy,dz} of neighbors) {
            const nx = x + dx; const ny = y + dy; const nz = z + dz;
            const nid = world.getBlockAt(nx, ny, nz);
            if (nid === 0) continue;
            const nblock = Block.getById(nid);
            const connect = nblock && (nblock.constructor && (nblock.constructor.name === 'BlockCable' || nblock.constructor.name === 'BlockRotator' || nblock.constructor.name === 'BlockLightDetector'));
            if (!connect) continue;

            if (dx === 1) base.push(["block", this.textureSlotId, new BoundingBox(cx1, cy0, cz0, 1, cy1, cz1)]);
            if (dx === -1) base.push(["block", this.textureSlotId, new BoundingBox(0, cy0, cz0, cx0, cy1, cz1)]);
            if (dz === 1) base.push(["block", this.textureSlotId, new BoundingBox(cx0, cy0, cz1, cx1, cy1, 1)]);
            if (dz === -1) base.push(["block", this.textureSlotId, new BoundingBox(cx0, cy0, 0, cx1, cy1, cz0)]);
            if (dy === 1) base.push(["block", this.textureSlotId, new BoundingBox(cx0, cy1, cz0, cx1, 1, cz1)]);
            if (dy === -1) base.push(["block", this.textureSlotId, new BoundingBox(cx0, 0, cz0, cx1, cy0, cz1)]);
        }

        return base;
    }
}
