import Command from "../Command.js";
import Block from "../../world/block/Block.js";
import {BlockRegistry} from "../../world/block/BlockRegistry.js";

class BboxCommand {
    constructor() {
        this.usage = '<sx> <sy> <sz> <ex> <ey> <ez>';
        this.description = 'Set building box';
    }
    execute(minecraft, args, commands) {
        let x = parseInt(args[0]);
        let y = parseInt(args[1]);
        let z = parseInt(args[2]);
        if (args[0] === "~") { //sx
            x = Math.trunc(minecraft.player.getBlockPosX());
        } else if (args[0].startsWith("~")) {
            x = parseInt(args[0].slice(1)) + Math.trunc(minecraft.player.getBlockPosX());
        }
        if (args[1] === "~") { //sy
            y = Math.trunc(minecraft.player.getBlockPosY());
        } else if (args[1].startsWith("~")) {
            y = parseInt(args[1].slice(1)) + Math.trunc(minecraft.player.getBlockPosY());
        }
        if (args[2] === "~") { //sz
            z = Math.trunc(minecraft.player.getBlockPosZ());
        } else if (args[2].startsWith("~")) {
            z = parseInt(args[2].slice(1)) + Math.trunc(minecraft.player.getBlockPosZ());
        }
        let x2 = parseInt(args[3]);
        let y2 = parseInt(args[4]);
        let z2 = parseInt(args[5]);
        if (args[3] === "~") { //ex
            x2 = Math.trunc(minecraft.player.getBlockPosX());
        } else if (args[3].startsWith("~")) {
            x2 = parseInt(args[3].slice(1)) + Math.trunc(minecraft.player.getBlockPosX());
        }
        if (args[4] === "~") { //ey
            y2 = Math.trunc(minecraft.player.getBlockPosY());
        } else if (args[4].startsWith("~")) {
            y2 = parseInt(args[4].slice(1)) + Math.trunc(minecraft.player.getBlockPosY());
        }
        if (args[5] === "~") { //ez
            z2 = Math.trunc(minecraft.player.getBlockPosZ());
        } else if (args[5].startsWith("~")) {
            z2 = parseInt(args[5].slice(1)) + Math.trunc(minecraft.player.getBlockPosZ());
        }
        console.log(x, y, z, x2, y2, z2);
        if (isNaN(x) || isNaN(y) || isNaN(z)) {
            return false;
        }
        if (isNaN(x2) || isNaN(y2) || isNaN(z2)) {
            return false;
        }
        minecraft.world.setWeOutlinePos(x, y, z, x2, y2, z2);
        minecraft.addMessageToChat("[worldedit] Set new bbox from " + x + " " + y + " " + z + " to " + x2 + " " + y2 + " " + z2);
    }
}

class HelpCommand {
    constructor() {
        //
    }
    execute(minecraft, args, commands) {
        Object.values(commands).forEach(command => {
            console.log(command);
            if (command.n != 'help') {
                minecraft.addMessageToChat("/we " + command.n + " " + command.c.usage + " - " + command.c.description);
            }
        });
    }
}

class LoadCommand {
    constructor() {
        this.usage = '<x> <y> <z>';
        this.description = 'Load building box from file';
    }
    loadData() {
        return new Promise((resolve, reject) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.vdf';

            input.onchange = (event) => {
                const file = event.target.files[0];
                if (!file) {
                    return reject(new Error("No file selected."));
                }

                const reader = new FileReader();

                reader.onload = function(e) {
                    const buffer = e.target.result;
                    const view = new DataView(buffer);
                    let offset = 0;
                    const LITTLE_ENDIAN = true;
                    const blockMap = {};

                    try {
                        // Magic Number: 'VDF\0'
                        const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
                        offset += 4;
                        if (magic !== 'VDF\u0000') {
                            throw new Error(`Invalid VDF magic number: Expected 'VDF\\0', got '${magic}'`);
                        }

                        // Version (uint16_t) - Check for V1.0
                        const version = view.getUint16(offset, LITTLE_ENDIAN);
                        offset += 2;
                        if (version !== 1) {
                            console.warn(`VDF version ${version} detected. Expected 1. May cause compatibility issues.`);
                        }

                        // Voxel Count (uint32_t)
                        const voxelCount = view.getUint32(offset, LITTLE_ENDIAN);
                        offset += 4;
                        
                        // Data Size (uint8_t)
                        const dataSize = view.getUint8(offset++);
                        if (dataSize !== 1) {
                            throw new Error(`Unsupported Data Size: Expected 1 byte for typeId, got ${dataSize}`);
                        }
                        
                        // Skip Reserved bytes (7 bytes)
                        offset += 7; 
                        
                        const VOXEL_SIZE = 12 + dataSize; // 4+4+4 (coords) + 1 (data) = 13 bytes
                        
                        if (buffer.byteLength !== 18 + (voxelCount * VOXEL_SIZE)) {
                            console.warn("File size mismatch. The reported voxel count doesn't match the file size.");
                        }

                        for (let i = 0; i < voxelCount; i++) {
                            // Position X (int32_t)
                            const x = view.getInt32(offset, LITTLE_ENDIAN);
                            offset += 4;

                            // Position Y (int32_t)
                            const y = view.getInt32(offset, LITTLE_ENDIAN);
                            offset += 4;

                            // Position Z (int32_t)
                            const z = view.getInt32(offset, LITTLE_ENDIAN);
                            offset += 4;

                            // Data Payload (typeId) (uint8_t)
                            const typeId = view.getUint8(offset++);
                            const key = `${x},${y},${z}`;
                            blockMap[key] = typeId;
                        }
                        resolve(blockMap);

                    } catch (error) {
                        reject(new Error(`Failed to parse VDF file: ${error.message}`));
                    }
                };

                reader.onerror = () => {
                    reject(new Error("Error reading the file."));
                };
                reader.readAsArrayBuffer(file);
            };
            input.click();
        });
    }
    
    async execute(minecraft, args, commands) {
        let x = parseInt(args[0]);
        let y = parseInt(args[1]);
        let z = parseInt(args[2]);

        if (args[0] === "~") {
            x = Math.trunc(minecraft.player.getBlockPosX());
        } else if (args[0].startsWith("~")) {
            x = parseInt(args[0].slice(1)) + Math.trunc(minecraft.player.getBlockPosX());
        }
        
        if (args[1] === "~") {
            y = Math.trunc(minecraft.player.getBlockPosY());
        } else if (args[1].startsWith("~")) {
            y = parseInt(args[1].slice(1)) + Math.trunc(minecraft.player.getBlockPosY());
        }
        
        if (args[2] === "~") {
            z = Math.trunc(minecraft.player.getBlockPosZ());
        } else if (args[2].startsWith("~")) {
            z = parseInt(args[2].slice(1)) + Math.trunc(minecraft.player.getBlockPosZ());
        }

        if (isNaN(x) || isNaN(y) || isNaN(z)) {
            return false;
        }

        const data = await this.loadData();
        Object.keys(data).forEach(key => {
            const pos = key.split(',');
            if (data[key]) {
                let realId = data[key];
                if (realId === 999) {realId = 0};
                minecraft.world.setBlockAt(Number(pos[0]) + x, Number(pos[1]) + y, Number(pos[2]) + z, realId, true);
            }
        });
    }
}

class SaveCommand {
    constructor() {
        this.usage = '';
        this.description = 'Save building box to file';
    }
    
    saveData(blocks) {
        const VOXEL_COUNT = Object.keys(blocks).length;
        // Header size: 18 bytes
        // Voxel size: 4 (x) + 4 (y) + 4 (z) + 1 (data) = 13 bytes
        const HEADER_SIZE = 18;
        const VOXEL_SIZE = 13;
        const bufferSize = HEADER_SIZE + (VOXEL_COUNT * VOXEL_SIZE);
        const buffer = new ArrayBuffer(bufferSize);
        const view = new DataView(buffer);
        let offset = 0;
        const LITTLE_ENDIAN = true;
        // Magic Number: 'VDF\0' (4 bytes)
        view.setUint8(offset++, 0x56); // 'V'
        view.setUint8(offset++, 0x44); // 'D'
        view.setUint8(offset++, 0x46); // 'F'
        view.setUint8(offset++, 0x00); // '\0'

        // Version: 1 (2 bytes, uint16_t)
        view.setUint16(offset, 1, LITTLE_ENDIAN);
        offset += 2;

        // Voxel Count: N (4 bytes, uint32_t)
        view.setUint32(offset, VOXEL_COUNT, LITTLE_ENDIAN);
        offset += 4;

        // Data Size: 1 byte (for uint8_t typeId) (1 byte, uint8_t)
        view.setUint8(offset++, 1);

        // Reserved: 7 bytes (uint8_t[7])
        for (let i = 0; i < 7; i++) {
            view.setUint8(offset++, 0);
        }

        for (const key in blocks) {
            const typeId = blocks[key];
            const [x, y, z] = key.split(',').map(s => parseInt(s.trim(), 10));

            // Position X (4 bytes, int32_t)
            view.setInt32(offset, x, LITTLE_ENDIAN);
            offset += 4;

            // Position Y (4 bytes, int32_t)
            view.setInt32(offset, y, LITTLE_ENDIAN);
            offset += 4;

            // Position Z (4 bytes, int32_t)
            view.setInt32(offset, z, LITTLE_ENDIAN);
            offset += 4;

            // Data Payload (typeId) (1 byte, uint8_t)
            view.setUint8(offset++, typeId);
        }

        const blob = new Blob([buffer], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'structure.vdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    execute(minecraft, args, commands) {
        const minX = minecraft.world.sx;
        const minY = minecraft.world.sy;
        const minZ = minecraft.world.sz;

        const maxX = minecraft.world.ex;
        const maxY = minecraft.world.ey;
        const maxZ = minecraft.world.ez;

        let count = 0;
        let save = {};
        
        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                for (let z = minZ; z <= maxZ; z++) {
                    const gotBlock = minecraft.world.getBlockAt(x, y, z);
                    const offsetX = x - minX;
                    const offsetY = y - minY;
                    const offsetZ = z - minZ;
                    if (gotBlock != 0) {
                        count++;
                        save[`${offsetX},${offsetY},${offsetZ}`] = gotBlock;
                    } else {
                        save[`${offsetX},${offsetY},${offsetZ}`] = 999; // air id
                    }
                }
            }
        }

        console.log(save);

        this.saveData(save);

        minecraft.addMessageToChat("[worldedit] saved " + count.toString() + " blocks");
    }
}

class FillCommand {
    constructor() {
        this.usage = '<block> <hollow?>';
        this.description = 'Fill building box';
    }
    execute(minecraft, args, commands) {
        const minX = minecraft.world.sx;
        const minY = minecraft.world.sy;
        const minZ = minecraft.world.sz;

        const maxX = minecraft.world.ex;
        const maxY = minecraft.world.ey;
        const maxZ = minecraft.world.ez;

        let count = 0;

        const gotId = BlockRegistry.getBlockByName(args[0]);

        if (gotId === null || gotId === undefined) {
            return false;
        }
        
        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                for (let z = minZ; z <= maxZ; z++) {
                    minecraft.world.setBlockAt(x, y, z, gotId.id, true);
                    count++;
                }
            }
        }

        if (args[1] === 'hollow') {
            for (let x = minX + 1; x <= maxX - 1; x++) {
                for (let y = minY + 1; y <= maxY - 1; y++) {
                    for (let z = minZ + 1; z <= maxZ - 1; z++) {
                        minecraft.world.setBlockAt(x, y, z, 0, true);
                        count--;
                    }
                }
            }
        }

        minecraft.addMessageToChat("[worldedit] filled " + count.toString() + " blocks with " + args[0]);
    }
}


class SphereCommand {
    constructor() {
        this.usage = '<block>';
        this.description = 'Fill building box';
    }
    createSphere(world, x, y, z, radius, size, typeId) {
        const CENTER_X = x;
        const CENTER_Y = y;
        const CENTER_Z = z;
        const RADIUS = radius / 2;
        const RADIUS_SQUARED = RADIUS * RADIUS;
        let count = 0;
        for (let x1 = CENTER_X - size; x1 <= CENTER_X + size; x1++) {
            for (let z1 = CENTER_Z - size; z1 <= CENTER_Z + size; z1++) {
                for (let y1 = CENTER_Y - size; y1 <= CENTER_Y + size; y1++) {
                    const dx = CENTER_X - x1;
                    const dy = CENTER_Y - y1;
                    const dz = CENTER_Z - z1;
    
                    const distanceSquared = (dx * dx) + (dy * dy) + (dz * dz);
                    if (distanceSquared <= RADIUS_SQUARED) {
                        const block = Block.getById(typeId);
                        world.setBlockAt(x1, y1, z1, typeId, true);
                        block.onBlockPlaced(world, x1, y1, z1, null);
                        count++;
                    }
                }
            }
        }
        return count;
    }
    execute(minecraft, args, commands) {
        const minX = minecraft.world.sx;
        const minY = minecraft.world.sy;
        const minZ = minecraft.world.sz;

        const maxX = minecraft.world.ex;
        const maxY = minecraft.world.ey;
        const maxZ = minecraft.world.ez;

        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const centerZ = (minZ + maxZ) / 2;
        
        const radius = (maxZ - minZ) * 1;
        const size = maxZ - minZ;

        let count = 0;

        const gotId = BlockRegistry.getBlockByName(args[0]);

        if (gotId === null || gotId === undefined) {
            return false;
        }
        
        count = this.createSphere(minecraft.world, centerX, centerY, centerZ, radius, size, gotId.id);

        minecraft.addMessageToChat("[worldedit] filled " + count?.toString() + " blocks with " + args[0]);
    }
}

export default class WeCommand extends Command {

    constructor() {
        super("we", "<command> <..args>", "WorldEdit");
        this.commands = {};
        this.registerCommand("sphere", new SphereCommand());
        this.registerCommand("bbox", new BboxCommand());
        this.registerCommand("help", new HelpCommand());
        this.registerCommand("fill", new FillCommand());
        this.registerCommand("save", new SaveCommand());
        this.registerCommand("load", new LoadCommand());
    }

    registerCommand(name, command) {
        this.commands[name] = {n: name, c: command};
    }

    execute(minecraft, args) {
        try {
            this.commands[args[0]]['c'].execute(minecraft, args.slice(1), this.commands);
        } catch(e) {
            console.warn(e.stack);
            return false;
        }

        return true;
    }

}
