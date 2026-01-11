import EnumBlockFace from "../../util/EnumBlockFace.js";
import BlockRenderType from "../../util/BlockRenderType.js";
import Tessellator from "./Tessellator.js";
import MathHelper from "../../util/MathHelper.js";
import Block from "../world/block/Block.js";
import BoundingBox from "../../util/BoundingBox.js";
import BlockWire from "../world/block/type/BlockWire.js";
import DummyBlock from "./DummyBlock.js";

export default class BlockRenderer {
    createTessellator() {
        const tess = new Tessellator();
        tess.bindTexture(this.worldRenderer.textureTerrain);
        return tess;
    }

    static textureCache = new Map();
    static TERRAIN_PATH = '/src/resources/terrain/terrain.png';

    static getTerrainTextureImage(path = BlockRenderer.TERRAIN_PATH) {
        if (BlockRenderer.textureCache.has(path)) {
            return BlockRenderer.textureCache.get(path);
        }

        const image = new Image();
        image.src = path;
        
        BlockRenderer.textureCache.set(path, image);
        return image;
    }

    constructor(worldRenderer) {
        this.worldRenderer = worldRenderer;
        this.tessellator = new Tessellator();
        this.tessellator.bindTexture(worldRenderer.textureTerrain);
        
        this.tessellator2 = new Tessellator(true);
        this.tessellator2.bindTexture(worldRenderer.textureTerrain);
        BlockRenderer.getTerrainTextureImage();
    }

    renderBlock(world, block, ambientOcclusion, x, y, z) {
        if (block.visible === false && world) {
            return;
        }
        block.onBlockRendered(world, x, y, z);
        if (block.getId() === 53) {
            this.renderWire(world, block, x, y, z);
            return;
        } else if (block.getId() === 54) {
            this.renderLever(world, block, x, y, z);
            return;
        }

        if (block.multipart === true) {
            this.renderMultipart(world, block, x, y, z);
            return;
        }

        const applyAO = ambientOcclusion && block.applyAO === true;
        
        switch (block.getRenderType()) {
            case BlockRenderType.MODEL:
                this.renderBlockModel(world, block, x, y, z);
                break;
            case BlockRenderType.BLOCK:
                this.renderSolidBlock(world, block, applyAO, x, y, z);
                break;
            case BlockRenderType.TORCH:
                this.renderTorch(world, block, x, y, z);
                break;
            case BlockRenderType.DECORATION:
                this.renderDecoration(world, block, applyAO, x, y, z);
                break;
        }
    }

    renderBlockModel(world, block, x, y, z) {
        const gotMultipart = block.getModel(world, x, y, z);
        for (let i = 0; i < gotMultipart.length; i++) {
            if (gotMultipart[i][0] === 'block') {
                this.renderFakeBlockWithBoundingBox(world, gotMultipart[i][1], false, x, y, z, gotMultipart[i][2]);
            }
        }
    }

    renderMultipart(world, block, x, y, z) {
        const gotMultipart = block.getMultipart(world, x, y, z);
        for (let i = 0; i < gotMultipart.length; i++) {
            if (gotMultipart[i][0] === 'block') {
                this.renderFakeBlockWithBoundingBox(world, gotMultipart[i][1], false, x, y, z, gotMultipart[i][2]);
            } else if (gotMultipart[i][0] === 'blockClass') {
                this.renderFakeBlockWithBlockClassWithBoundingBox(world, gotMultipart[i][2]['block'], false, x, y, z, gotMultipart[i][2]['bbox']);
            }
        }
    }

    renderPiston(world, block, x, y, z) {
        const fac = 1/16;
        let baseBlock = new DummyBlock(99, 0, 78, 80, 81, 81, 81, 81);
        this.renderFakeBlockWithBlockClass(world, baseBlock, true, x, y, z, 0, 0, 0, 1, fac*13, 1);

        const blockstate = world?.getBlockstateAt(x, y, z) ?? 0;
        
        if (blockstate >= 1) {
            this.renderFakeBlock(world, 4, true, x, y, z, fac*6, fac*13, fac*6, fac*10, 2-fac*3, fac*10);
            this.renderFakeBlock(world, 5, true, x, y, z, 0, 2-fac*3, 0, 1, 2, 1);
        } else {
            this.renderFakeBlock(world, 5, true, x, y, z, 0, fac*13, 0, 1, 1, 1);
        }
    }

    renderLever(world, block, x, y, z) {
        // BASE:6x8x3
        let chunkX = x >> 4;
        let chunkY = y >> 4;
        let chunkZ = z >> 4;
        let size = 1 / 16;
        let distortX = 0;
        let distortZ = 0;
        let distortX2 = 0;
        let distortZ2 = 0;
        if (world != null) {
            switch (world.getBlockstateAt(x, y, z)) {
                case 0:
                    distortX2 = -0.2;
                    break;
                case 1:
                    distortX2 = 0.2;
                    break;
            }
        }
        let centerX = 0.5 + distortX * 1.5;
        let centerZ = 0.5 + distortZ * 1.5;
        let minX = x + centerX - size;
        let minY = y;
        let minZ = z + centerZ - size;
        let maxX = x + centerX + size;
        let maxY = y + 10 / 16;
        let maxZ = z + centerZ + size;
        let textureIndex = block.getTextureForFace(EnumBlockFace.NORTH);
        let minU = (textureIndex % 16) / 16.0;
        let minV = Math.floor(textureIndex / 16) / 16.0;
        minU += 7 / 256;
        minV += 6 / 256;
        let maxU = minU + 2 / 256;
        let maxV = minV + 10 / 256;
        minV = 1 - minV;
        maxV = 1 - maxV;
        this.tessellator.setColor(1, 1, 1);

        const ao_setting = true;

        // Add faces to tessellator
        this.addLeverFace(world, EnumBlockFace.NORTH, ao_setting, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX2, distortZ2);
        this.addLeverFace(world, EnumBlockFace.EAST, ao_setting, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX2, distortZ2);
        this.addLeverFace(world, EnumBlockFace.SOUTH, ao_setting, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX2, distortZ2);
        this.addLeverFace(world, EnumBlockFace.WEST, ao_setting, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX2, distortZ2);
        this.addFace(world, EnumBlockFace.TOP, ao_setting, chunkX, chunkY, chunkZ, minX + distortX2, minY, minZ + distortZ2, maxX + distortX2, maxY, maxZ + distortZ2, minU, minV, maxU, maxV + 8 / 256);

        const unitMul = 1/16;
        
        this.renderFakeBlock(world, 4, ao_setting, x, y, z, unitMul*4, 0.0, unitMul*5, unitMul*12, unitMul*3, unitMul*11);
    }

    renderWire(world, block, x, y, z) {
        if (world === null) {
            // Render a simple flat square for the inventory/hand view
            let wireThickness = 4 / 16;
            let centerBox = {
                minX: 0.5 - wireThickness, minY: 0, minZ: 0.5 - wireThickness, 
                maxX: 0.5 + wireThickness, maxY: 0.001, maxZ: 0.5 + wireThickness
            };
            this.renderFace(world, block, centerBox, EnumBlockFace.TOP, false, x, y, z); 
            return;
        }

        let power = 0;
        if (world !== null) {
            // Read the power level from the block state (0-15)
            power = world.getBlockstateAt(x, y, z); 
        }
        
        let chunkX = x >> 4;
        let chunkY = y >> 4;
        let chunkZ = z >> 4;
        
        // --- Center Dot (The Wire Base) ---
        let wireThickness = 2 / 16; // 2/16ths of a block for width
        let wireHeight = 1 / 16;   // Place wire low on the block

        let center_minX = x + 0.5 - wireThickness;
        let center_maxX = x + 0.5 + wireThickness;
        let center_minY = y + wireHeight;
        let center_maxY = y + wireHeight + 0.001; // Tiny height
        let center_minZ = z + 0.5 - wireThickness;
        let center_maxZ = z + 0.5 + wireThickness;
        
        // Render the top face of the central block
        // Bounding box must be relative to the block (x=0, y=0, z=0)
        let centerBox = {
            minX: center_minX - x, minY: center_minY - y, minZ: center_minZ - z, 
            maxX: center_maxX - x, maxY: center_maxY - y, maxZ: center_maxZ - z
        };
        
        // Renders a small square in the middle
        this.renderFace(world, block, centerBox, EnumBlockFace.TOP, false, x, y, z); 

        // --- Connections (N, S, E, W) ---
        const connectionMap = [
            { dx: 0, dz: -1, face: EnumBlockFace.NORTH },
            { dx: 0, dz: 1, face: EnumBlockFace.SOUTH },
            { dx: -1, dz: 0, face: EnumBlockFace.WEST },
            { dx: 1, dz: 0, face: EnumBlockFace.EAST },
        ];

        for (const { dx, dz, face } of connectionMap) {
            let neighborId = world.getBlockAt(x + dx, y, z + dz);
            
            // Check if connection is valid using the helper in BlockWire
            if (BlockWire.canWireConnectTo(neighborId)) {
                
                let line_minX, line_minZ, line_maxX, line_maxZ;
                let armStart = wireThickness;

                if (dx !== 0) { // West/East (X-axis)
                    // Z-bounds are determined by the thickness of the center dot
                    line_minZ = z + 0.5 - wireThickness;
                    line_maxZ = z + 0.5 + wireThickness; 
                    
                    if (dx < 0) { // WEST (from x to x + armStart)
                        line_minX = x;
                        line_maxX = x + 0.5 - wireThickness;
                    } else { // EAST (from x + 1 - armStart to x + 1)
                        line_minX = x + 0.5 + wireThickness;
                        line_maxX = x + 1.0;
                    }

                } else if (dz !== 0) { // North/South (Z-axis)
                    // X-bounds are determined by the thickness of the center dot
                    line_minX = x + 0.5 - wireThickness;
                    line_maxX = x + 0.5 + wireThickness;
                    
                    if (dz < 0) { // NORTH (from z to z + armStart)
                        line_minZ = z;
                        line_maxZ = z + 0.5 - wireThickness;
                    } else { // SOUTH (from z + 1 - armStart to z + 1)
                        line_minZ = z + 0.5 + wireThickness;
                        line_maxZ = z + 1.0;
                    }
                }
                
                // Render the top face of the connection line
                let lineBox = {
                    minX: line_minX - x, minY: center_minY - y, minZ: line_minZ - z, 
                    maxX: line_maxX - x, maxY: center_maxY - y, maxZ: line_maxZ - z
                };
                this.renderFace(world, block, lineBox, EnumBlockFace.TOP, false, x, y, z);
            }
        }
    }

    renderFakeBlock(world, blockId, ambientOcclusion, x, y, z, minX, minY, minZ, maxX, maxY, maxZ) {
        let boundingBox = new BoundingBox(minX, minY, minZ, maxX, maxY, maxZ);
        let block = new Block(99, Block.getById(blockId).textureSlotId);
        let values = EnumBlockFace.values();
        for (let i = 0; i < values.length; i++) {
            let face = values[i];
            this.renderFace(world, block, boundingBox, face, ambientOcclusion, x, y, z);
        }
    }

    renderFakeBlockWithBlockClass(world, block, ambientOcclusion, x, y, z, minX, minY, minZ, maxX, maxY, maxZ) {
        let boundingBox = new BoundingBox(minX, minY, minZ, maxX, maxY, maxZ);
        let values = EnumBlockFace.values();
        for (let i = 0; i < values.length; i++) {
            let face = values[i];
            this.renderFace(world, block, boundingBox, face, ambientOcclusion, x, y, z);
        }
    }

    renderFakeBlockWithBlockClassWithBoundingBox(world, block, ambientOcclusion, x, y, z, boundingBox) {
        let values = EnumBlockFace.values();
        for (let i = 0; i < values.length; i++) {
            let face = values[i];
            this.renderFace(world, block, boundingBox, face, ambientOcclusion, x, y, z);
        }
    }

    renderFakeBlockWithBoundingBox(world, blockId, ambientOcclusion, x, y, z, bbox) {
        let block = new Block(99, Block.getById(blockId).textureSlotId);
        let values = EnumBlockFace.values();
        for (let i = 0; i < values.length; i++) {
            let face = values[i];
            this.renderFace(world, block, bbox, face, ambientOcclusion, x, y, z);
        }
    }

    renderSolidBlock(world, block, ambientOcclusion, x, y, z) {
        let boundingBox = block.getBoundingBox(world, x, y, z);

        // Render all faces
        let values = EnumBlockFace.values();
        for (let i = 0; i < values.length; i++) {
            let face = values[i];

            // Check if face is hidden by other block
            if (world === null || block.shouldRenderFace(world, x, y, z, face) || !(block.cullFaces())) {

                // No ambient occlusion for translucent objects
                if (block.isLiquid()) {
                    ambientOcclusion = false;
                }

                if (block.ghost) {
                    ambientOcclusion = true;
                }

                // Render face
                this.renderFace(world, block, boundingBox, face, ambientOcclusion, x, y, z);
            }
        }
    }

    renderFace(world, block, boundingBox, face, ambientOcclusion, x, y, z) {
        let chunkX = x >> 4;
        let chunkY = y >> 4;
        let chunkZ = z >> 4;

        // Vertex mappings
        let minX = x + boundingBox.minX;
        let minY = y + boundingBox.minY;
        let minZ = z + boundingBox.minZ;
        let maxX = x + boundingBox.maxX;
        let maxY = y + boundingBox.maxY;
        let maxZ = z + boundingBox.maxZ;


        // UV Mapping
        let textureIndex = block.getTextureForFace(face, world, x, y, z);
        let minU = (textureIndex % 16) / 16.0;
        let minV = Math.floor(textureIndex / 16) / 16.0;

        let maxU, maxV;
        
        let width = boundingBox.maxX - boundingBox.minX;
        let height = boundingBox.maxY - boundingBox.minY;
        let depth = boundingBox.maxZ - boundingBox.minZ;

        switch (face) {
            case EnumBlockFace.BOTTOM:
            case EnumBlockFace.TOP:
                maxU = minU + (16 / 256 * width);
                maxV = minV + (16 / 256 * depth);
                break;
            case EnumBlockFace.NORTH:
            case EnumBlockFace.SOUTH:
                maxU = minU + (16 / 256 * width);
                maxV = minV + (16 / 256 * height);
                
                if (height < 1.0 && block?.topAlign !== true) {
                    let vOffset = (16 / 256) * (1.0 - height);
                    minV += vOffset;
                    maxV += vOffset;
                }
                
                break;
            case EnumBlockFace.WEST:
            case EnumBlockFace.EAST:
                maxU = minU + (16 / 256 * depth);
                maxV = minV + (16 / 256 * height);

                if (height < 1.0 && block?.topAlign !== true) {
                    let vOffset = (16 / 256) * (1.0 - height);
                    minV += vOffset;
                    maxV += vOffset;
                }
                
                break;
        }

        // Flip V
        minV = 1 - minV;
        maxV = 1 - maxV;

        // Get color multiplier
        let color = block.getColor(world, x, y, z, face);
        let red = (color >> 16 & 255) / 255.0;
        let green = (color >> 8 & 255) / 255.0;
        let blue = (color & 255) / 255.0;

        // Classic lightning
        if (!ambientOcclusion) {
            let rgbColor = world === null ? [1, 1, 1] : world.getTotalRgbLightAt(minX + face.x, minY + face.y, minZ + face.z);
            let shade = face.getShading();
            
            let finalR = red * rgbColor[0] * shade;
            let finalG = green * rgbColor[1] * shade;
            let finalB = blue * rgbColor[2] * shade;

            if (world === null) {
                this.tessellator2.setColor(finalR, finalG, finalB);
            }
            this.tessellator.setColor(finalR, finalG, finalB);
        }

        // Set opacity of block (Using alpha channel in texture right now)
        // this.tessellator.setAlpha(1 - block.getTransparency());


        // Add face to tessellator
        this.addFace(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, red, green, blue);
    }

    addFace(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, red = 1, green = 1, blue = 1) {
        if (face === EnumBlockFace.BOTTOM) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, maxZ, maxU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, minZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, maxZ, minU, maxV, red, green, blue);
        }
        if (face === EnumBlockFace.TOP) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, maxZ, minU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, minZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, minZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, maxZ, maxU, maxV, red, green, blue);
        }
        if (face === EnumBlockFace.NORTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, minZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, minZ, minU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, minZ, minU, minV, red, green, blue);
        }
        if (face === EnumBlockFace.SOUTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, maxZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, maxZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, maxZ, maxU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, maxZ, minU, maxV, red, green, blue);
        }
        if (face === EnumBlockFace.WEST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, maxZ, maxU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, minU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, minZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, maxZ, maxU, minV, red, green, blue);
        }
        if (face === EnumBlockFace.EAST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, maxZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, minZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, minZ, maxU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, maxZ, minU, maxV, red, green, blue);
        }
    }

    addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, x, y, z, u, v, red, green, blue) {
        // Smooth lightning
        if (ambientOcclusion) {
            this.setAverageBrightness(world, face, x, y, z, red, green, blue);
        }

        if (world === null) {
            this.tessellator2.addVertexWithUV(x - (chunkX << 4), y - (chunkY << 4), z - (chunkZ << 4), u, v);
        } else {
            this.tessellator.addVertexWithUV(x - (chunkX << 4), y - (chunkY << 4), z - (chunkZ << 4), u, v);
        }
    }

    setAverageBrightness(world, face, x, y, z, red = 1, green = 1, blue = 1) {
        // Get the average RGB light level of all 4 blocks at this corner
        let [avgR, avgG, avgB] = this.getAverageRgbLightAt(world, x, y, z);

        // The light levels are already 0.0-1.0. We just need to apply face shading.
        let shading = face.getShading();

        // Apply base block color (red, green, blue) and face shading
        let finalR = avgR * red * shading;
        let finalG = avgG * green * shading;
        let finalB = avgB * blue * shading;

        if (world === null) {
            this.tessellator2.setColor(finalR, finalG, finalB);
        } else {
            this.tessellator.setColor(finalR, finalG, finalB);
        }
    }

    getAverageRgbLightAt(world, x, y, z) {
        if (world === null) {
            return [1.0, 1.0, 1.0];
        }

        let totalR = 0;
        let totalG = 0;
        let totalB = 0;
        let totalBlocks = 0;

        // For all blocks around this corner
        for (let offsetX = -1; offsetX <= 0; offsetX++) {
            for (let offsetY = -1; offsetY <= 0; offsetY++) {
                for (let offsetZ = -1; offsetZ <= 0; offsetZ++) {
                    let typeId = world.getBlockAt(x + offsetX, y + offsetY, z + offsetZ);
                    let block = typeId === 0 ? null : Block.getById(typeId);

                    // Does it contain air?
                    if (block === null || block.isTranslucent()) {
                        // Sum up the light levels
                        let rgbColor = world.getTotalRgbLightAt(x + offsetX, y + offsetY, z + offsetZ);
                        totalR += rgbColor[0];
                        totalG += rgbColor[1];
                        totalB += rgbColor[2];
                        totalBlocks++;
                    } else {
                        // Count the block if it's on the same level
                        if (offsetY === 0) {
                            totalBlocks++;
                        }
                    }
                }
            }
        }

        // Calculate the average light level of all surrounding blocks
        if (totalBlocks === 0) {
            return [0, 0, 0];
        }
        
        return [
            totalR / totalBlocks,
            totalG / totalBlocks,
            totalB / totalBlocks
        ];
    }

    renderTorch(world, block, x, y, z) {
        let chunkX = x >> 4;
        let chunkY = y >> 4;
        let chunkZ = z >> 4;

        // Thickness of the torch
        let size = 1 / 16;

        let distortX = 0;
        let distortZ = 0;

        // Attach torch at wall
        if (world != null) {
            switch (world.getBlockDataAt(x, y, z)) {
                case 1:
                    distortX = -0.2;
                    break;
                case 2:
                    distortX = 0.2;
                    break;
                case 3:
                    distortZ = -0.2;
                    break;
                case 4:
                    distortZ = 0.2;
                    break;
            }
        }

        // Model type
        let centerX = 0.5 + distortX * 1.5;
        let centerZ = 0.5 + distortZ * 1.5;

        // Lift the torch up
        if (distortX !== 0 || distortZ !== 0) {
            y += 0.2;
        }

        // Vertex mappings
        let minX = x + centerX - size;
        let minY = y;
        let minZ = z + centerZ - size;
        let maxX = x + centerX + size;
        let maxY = y + 10 / 16;
        let maxZ = z + centerZ + size;

        // UV Mapping
        let textureIndex = block.getTextureForFace(EnumBlockFace.NORTH);
        let minU = (textureIndex % 16) / 16.0;
        let minV = Math.floor(textureIndex / 16) / 16.0;

        // Cut to torch texture at 7:6
        minU += 7 / 256;
        minV += 6 / 256;

        // Size of torch texture (2x10)
        let maxU = minU + 2 / 256;
        let maxV = minV + 10 / 256;

        // Flip V
        minV = 1 - minV;
        maxV = 1 - maxV;

        // Set color with shading
        if (world === null) {
            this.tessellator2.setColor(1, 1, 1);
        } else {
            let [r, g, b] = block.getLightColorValue(world, x, y, z);
            let intensity = block.getLightValue(world, x, y, z) / 15.0;
            
            this.tessellator.setColor(1, 1, 1);
        }

        // Add faces to tessellator
        this.addTorchFace(world, EnumBlockFace.NORTH, false, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX, distortZ);
        this.addTorchFace(world, EnumBlockFace.EAST, false, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX, distortZ);
        this.addTorchFace(world, EnumBlockFace.SOUTH, false, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX, distortZ);
        this.addTorchFace(world, EnumBlockFace.WEST, false, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX, distortZ);
        this.addFace(world, EnumBlockFace.TOP, false, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV + 8 / 256);
    }

    addLeverFace(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX, distortZ) {
        if (face === EnumBlockFace.NORTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, maxY, minZ + distortZ, minU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, minZ, maxU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, maxY, minZ + distortZ, maxU, minV);
        }
        if (face === EnumBlockFace.SOUTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, maxY, maxZ + distortZ, maxU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, maxY, maxZ + distortZ, minU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, maxZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, maxZ, maxU, maxV);
        }
        if (face === EnumBlockFace.WEST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, maxZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, maxY, minZ, maxU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, maxY, maxZ, minU, minV);
        }
        if (face === EnumBlockFace.EAST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, maxY, maxZ + distortZ, maxU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, maxY, minZ + distortZ, minU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, minZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, maxZ, maxU, maxV);
        }
    }

    addTorchFace(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, distortX, distortZ) {
        if (face === EnumBlockFace.NORTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, minZ, minU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, minY, minZ + distortZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, minY, minZ + distortZ, maxU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, minZ, maxU, minV);
        }
        if (face === EnumBlockFace.SOUTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, maxZ, maxU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, maxZ, minU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, minY, maxZ + distortZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, minY, maxZ + distortZ, maxU, maxV);
        }
        if (face === EnumBlockFace.WEST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, minY, maxZ + distortZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX + distortX, minY, minZ + distortZ, maxU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, minZ, maxU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, maxZ, minU, minV);
        }
        if (face === EnumBlockFace.EAST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, maxZ, maxU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, minZ, minU, minV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, minY, minZ + distortZ, minU, maxV);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX + distortX, minY, maxZ + distortZ, maxU, maxV);
        }
    }

    renderDecoration(world, block, ambientOcclusion, x, y, z) {
        let boundingBox = block.getBoundingBox(world, x, y, z);

        let values = EnumBlockFace.values();
        for (let i = 2; i < values.length; i++) {
            let face = values[i];

            // Check if face is hidden by other block
            if (world != null) {

                // Render face
                this.renderDecorationFace(world, block, boundingBox, face, true, x, y, z);
            }
        }
    }

    renderDecorationFace(world, block, boundingBox, face, ambientOcclusion, x, y, z) {
        let chunkX = x >> 4;
        let chunkY = y >> 4;
        let chunkZ = z >> 4;

        // Vertex mappings
        let minX = x;
        let minY = y;
        let minZ = z;
        let maxX = x + 1;
        let maxY = y + 1;
        let maxZ = z + 1;

        // UV Mapping
        let textureIndex = block.getTextureForFace(face);
        let minU = (textureIndex % 16) / 16.0;
        let maxU = minU + (16 / 256);
        let minV = Math.floor(textureIndex / 16) / 16.0;
        let maxV = minV + (16 / 256);

        // Flip V
        minV = 1 - minV;
        maxV = 1 - maxV;

        // Get color multiplier
        let color = block.getColor(world, x, y, z, face);
        let red = (color >> 16 & 255) / 255.0;
        let green = (color >> 8 & 255) / 255.0;
        let blue = (color & 255) / 255.0;

        // Classic lightning
        if (!ambientOcclusion) {
            let rgbColor = world === null ? [1, 1, 1] : world.getTotalRgbLightAt(minX + face.x, minY + face.y, minZ + face.z);
            let shade = face.getShading();
            
            let finalR = red * rgbColor[0] * shade;
            let finalG = green * rgbColor[1] * shade;
            let finalB = blue * rgbColor[2] * shade;
            
            if (world === null) {
                this.tessellator2.setColor(finalR, finalG, finalB, 0);
            } else {
                this.tessellator.setColor(finalR, finalG, finalB, 0);
            }
        }

        // Add face to tessellator
        this.addDecorationFace(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, red, green, blue);
    }

    addDecorationFace(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV, red = 1, green = 1, blue = 1) {
        if (face === EnumBlockFace.NORTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, maxZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, maxZ, minU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, minZ, maxU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, minZ, maxU, minV, red, green, blue);
        }
        if (face === EnumBlockFace.SOUTH) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, maxZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, minZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, minZ, minU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, maxZ, maxU, maxV, red, green, blue);
        }
        if (face === EnumBlockFace.WEST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, maxZ, minU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, maxU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, minZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, maxZ, minU, minV, red, green, blue);
        }
        if (face === EnumBlockFace.EAST) {
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, maxY, maxZ, maxU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, maxY, minZ, minU, minV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, minX, minY, minZ, minU, maxV, red, green, blue);
            this.addBlockCorner(world, face, ambientOcclusion, chunkX, chunkY, chunkZ, maxX, minY, maxZ, maxU, maxV, red, green, blue);
        }
    }

    renderBlockInHandThirdPerson(group, block, brightness) {
        this.tessellator2.startDrawing();

        // Render block
        this.renderBlock(null, block, false, 0, 0, 0);

        // Change brightness
        this.tessellator2.transformBrightness(brightness);

        // Create mesh
        let mesh = this.tessellator2.draw(group, false);
        mesh.geometry.center();

        // Relative position
        mesh.position.x = 0;
        mesh.position.y = 9;
        mesh.position.z = -5;

        // Rotation
        mesh.rotation.y = Math.PI / 4;

        // Scale
        mesh.scale.x = 6;
        mesh.scale.y = -6;
        mesh.scale.z = 6;
    }

    renderBlockInFirstPerson(group, block, brightness) {
        this.tessellator2.startDrawing();

        // Render block
        this.renderBlock(null, block, false, 0, 0, 0);

        // Change brightness
        this.tessellator2.transformBrightness(brightness);

        // Create mesh
        let mesh = this.tessellator2.draw(group, false);
        mesh.geometry.center();

        // Scale
        mesh.scale.x = 16;
        mesh.scale.y = 16;
        mesh.scale.z = 16;
    }
    
    renderBlockInNullWorld(group, block, brightness, x, y, z) {
        this.tessellator2.startDrawing();

        // Render block
        this.renderBlock(null, block, false, x, y, z);

        // Change brightness
        this.tessellator2.transformBrightness(brightness);

        // Create mesh
        let mesh = this.tessellator2.draw(group, false, false);
        mesh.geometry.center();

        return mesh;
    }
    
    renderBlockInWorld(group, block, brightness, x, y, z) {
        this.tessellator.startDrawing();

        // Render block
        this.renderBlock(null, block, false, x, y, z);

        // Change brightness
        this.tessellator.transformBrightness(brightness);

        // Create mesh
        let mesh = this.tessellator.draw(group, false, true);
        mesh.geometry.center();

        return mesh;
    }

    renderGuiBlock(group, block, x, y, size, brightness, gui = null, x2 = 0, y2 = 0, stack = null) {
        if (!block) {return};
        this.tessellator2.startDrawing();
        this.tessellator2.setColor(1, 1, 1);

        let boundingBox = block.getBoundingBox(null, 0, 0, 0);

        // Render block by type
        switch (block.getRenderType()) {
            case BlockRenderType.BLOCK:
                this.renderBlock(null, block, false, 0, 0, 0)
                break;
            case BlockRenderType.MODEL:
                this.renderBlock(null, block, false, 0, 0, 0)
                break;
            default:
                this.renderGuiItem(block, gui, x2, y2, stack);
                break;
        }

        // Change brightness
        this.tessellator2.transformBrightness(brightness);

        // Create mesh
        let mesh = this.tessellator2.draw(group, false);
        mesh.geometry.center();

        // Rotate block
        switch (block.getRenderType()) {
            case BlockRenderType.BLOCK:
                mesh.rotation.x = MathHelper.toRadians(45 / 1.5);
                mesh.rotation.y = -MathHelper.toRadians(45 + 90);
                break;
            case BlockRenderType.MODEL:
                mesh.rotation.x = MathHelper.toRadians(45 / 1.5);
                mesh.rotation.y = -MathHelper.toRadians(45 + 90);
                break;
            default:
                mesh.rotation.y = MathHelper.toRadians(180);
                size += 5;
                break;
        }

        // Relative position
        mesh.position.x = x;
        mesh.position.y = -y;
        mesh.position.z = -10;

        // Scale
        mesh.scale.x = size;
        mesh.scale.y = size;
        mesh.scale.z = size;
    }

    renderGuiItem(block, gui = null, x2 = 0, y2 = 0, stack2 = null) {
        //console.log(gui, x2, y2, stack2);

        // Vertex mappings
        let minX = 0;
        let minY = 0;
        let minZ = 0;
        let maxX = 1;
        let maxY = 1;
        let maxZ = 1;

        let offset = (1 / 256);

        // UV Mapping
        let textureIndex = block.getTextureForFace(EnumBlockFace.NORTH);
        let minU = (textureIndex % 16) / 16.0;
        let maxU = minU + (16 / 256);
        let minV = Math.floor(textureIndex / 16) / 16.0;
        let maxV = minV + (16 / 256);

        // Flip V
        minV = 1 - minV;
        maxV = 1 - maxV;

        minU += offset;
        maxU -= offset;
        minV -= offset;
        maxV += offset;

        // Render item
        this.addFace(null, EnumBlockFace.NORTH, false, 0, 0, 0, minX, minY, minZ, maxX, maxY, maxZ, minU, minV, maxU, maxV);

        /*
        if (!gui) {return};
        let stack = this.worldRenderer.minecraft.window.canvasItems2.getContext('2d');
        
        const TILE_SIZE = 1 / 16;
        const TEXTURE_SIZE = 256; 

        let textureIndex = block.getTextureForFace(EnumBlockFace.NORTH);
        
        let minU = (textureIndex % 16) / 16.0;
        let minV = Math.floor(textureIndex / 16) / 16.0;
        let maxU = minU + TILE_SIZE;
        let maxV = minV + TILE_SIZE;

        if (stack !== null) {
            stack.webkitImageSmoothingEnabled = false;
            stack.mozImageSmoothingEnabled = false;
            stack.imageSmoothingEnabled = false;
            const terrainImage = BlockRenderer.getTerrainTextureImage();
            
            let minV2D = minV;
            let maxV2D = maxV;
            
            const srcX = Math.round(minU * TEXTURE_SIZE);
            const srcY = Math.round(minV2D * TEXTURE_SIZE);
            const srcW = Math.round((maxU - minU) * TEXTURE_SIZE);
            const srcH = Math.round((maxV2D - minV2D) * TEXTURE_SIZE);
            
            const destX = x2;
            const destY = y2;
            const destSize = 16; 
        
            if (terrainImage && terrainImage.complete) {
                stack.drawImage(
                    terrainImage,
                    srcX, srcY, srcW, srcH,
                    destX, destY, destSize, destSize
                );
            }
            return; 
        }*/
    }
}