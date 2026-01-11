import NoiseGeneratorOctaves from "./noise/NoiseGeneratorOctaves.js";
import Chunk from "../Chunk.js";
import Primer from "./Primer.js";
import CaveGenerator from "./structure/CaveGenerator.js";
import {BlockRegistry} from "../block/BlockRegistry.js";
import Generator from "./Generator.js";
import ChunkSection from "../ChunkSection.js";

export default class NetherWorldGenerator extends Generator {

    constructor(world, seed) {
        super(world, seed);

        this.caveGenerator = new CaveGenerator(world, seed);

        // Standard Nether lava ocean level is 32
        this.seaLevel = 60; 

        // Adjusted octaves for cavernous generation
        this.terrainGenerator4 = new NoiseGeneratorOctaves(this.random, 16);
        this.terrainGenerator5 = new NoiseGeneratorOctaves(this.random, 16);
        this.terrainGenerator3 = new NoiseGeneratorOctaves(this.random, 8);

        this.natureGenerator1 = new NoiseGeneratorOctaves(this.random, 4);
        this.natureGenerator2 = new NoiseGeneratorOctaves(this.random, 4); // Gravel/Soul Sand

        this.terrainGenerator1 = new NoiseGeneratorOctaves(this.random, 10);
        this.terrainGenerator2 = new NoiseGeneratorOctaves(this.random, 16);
    }

    newChunk(world, chunkX, chunkZ) {
        // Nether-specific jagged seed scrambling
        this.random.setSeed(chunkX * 0x4f9939f508 + chunkZ * 0x1ef1565bd5);

        let chunk = new Chunk(world, chunkX, chunkZ);
        let primer = new Primer(chunk);

        this.generateInChunk(chunkX, chunkZ, primer);

        // Init skylight (Nether usually has uniform skylight or none, but we keep init for engine)
        chunk.generateSkylightMap();
        chunk.generateBlockLightMap();

        chunk.updateBlockLight();

        return chunk;
    }

    generateInChunk(chunkX, chunkZ, primer) {
        this.generateTerrain(chunkX, chunkZ, primer);
        this.naturalize(chunkX, chunkZ, primer);
        
        // We keep standard caves to add small swiss-cheese holes to the solid parts
        this.caveGenerator.generateInChunk(chunkX, chunkZ, primer);
    }

    populateChunk(chunkX, chunkZ) {
        this.setChunkSeed(chunkX, chunkZ);
        // TODO: Add Glowstone clusters and Fire generation here
    }

    generateTerrain(chunkX, chunkZ, primer) {
        let range = 4;
        let sizeX = range + 1;
        let sizeZ = 17; // 128 height / 8
        let sizeY = sizeX;
        
        // Note: We stretch the noise inputs differently for the Nether
        // range * 2 halves the horizontal scale, making caverns wider
        let noise = this.generateTerrainNoise(chunkX * range, 0, chunkZ * range, sizeX, sizeZ, sizeY);

        for (let indexX = 0; indexX < range; indexX++) {
            for (let indexZ = 0; indexZ < range; indexZ++) {
                for (let indexY = 0; indexY < 16; indexY++) {
                    let sec = 1 / 8;

                    // Interpolation of noise values (Trilinear interpolation)
                    let noise1 = noise[(indexX * sizeX + indexZ) * sizeZ + indexY];
                    let noise2 = noise[(indexX * sizeX + (indexZ + 1)) * sizeZ + indexY];
                    let noise3 = noise[((indexX + 1) * sizeX + indexZ) * sizeZ + indexY];
                    let noise4 = noise[((indexX + 1) * sizeX + (indexZ + 1)) * sizeZ + indexY];

                    let mut1 = (noise[(indexX * sizeX + indexZ) * sizeZ + (indexY + 1)] - noise1) * sec;
                    let mut2 = (noise[(indexX * sizeX + (indexZ + 1)) * sizeZ + (indexY + 1)] - noise2) * sec;
                    let mut3 = (noise[((indexX + 1) * sizeX + indexZ) * sizeZ + (indexY + 1)] - noise3) * sec;
                    let mut4 = (noise[((indexX + 1) * sizeX + (indexZ + 1)) * sizeZ + (indexY + 1)] - noise4) * sec;

                    for (let y = 0; y < 8; y++) {
                        let stoneNoiseAtY1 = noise1;
                        let stoneNoiseAtY2 = noise2;
                        let diffNoiseY1 = (noise3 - noise1) * 0.25;
                        let diffNoiseY2 = (noise4 - noise2) * 0.25;

                        for (let x = 0; x < 4; x++) {
                            let stoneNoise = stoneNoiseAtY1;
                            let diffNoiseX = (stoneNoiseAtY2 - stoneNoiseAtY1) * 0.25;

                            for (let z = 0; z < 4; z++) {
                                // DEFAULT: Air
                                let typeId = 0; 

                                // LAVA OCEAN LOGIC
                                // If y is below sea level, fill with lava (ID 52)
                                if (indexY * 8 + y < this.seaLevel) {
                                    typeId = 52; 
                                }

                                // SOLID TERRAIN LOGIC
                                // If noise is positive, overwrite with Netherrack (ID 98)
                                if (stoneNoise > 0.0) {
                                    typeId = 98;
                                }

                                primer.set(indexX * 4 + x, indexY * 8 + y, indexZ * 4 + z, typeId);
                                stoneNoise += diffNoiseX;
                            }
                            stoneNoiseAtY1 += diffNoiseY1;
                            stoneNoiseAtY2 += diffNoiseY2;
                        }
                        noise1 += mut1;
                        noise2 += mut2;
                        noise3 += mut3;
                        noise4 += mut4;
                    }
                }
            }
        }
    }

    naturalize(chunkX, chunkZ, primer) {
        // The Nether doesn't use grass/dirt naturalization.
        // It just enforces Bedrock on top and bottom.
        
        for (let x = 0; x < 16; x++) {
            for (let z = 0; z < 16; z++) {
                for (let y = 127; y >= 0; y--) {
                    
                    // Bedrock Floor (Randomized 0 to 4)
                    if (y <= (this.random.nextInt(5)) - 1 || y === 0) {
                        primer.set(x, y, z, BlockRegistry.BEDROCK.getId());
                    }
                    
                    // Bedrock Ceiling (Randomized 123 to 127)
                    if (y >= 127 - (this.random.nextInt(5)) || y === 127) {
                        primer.set(x, y, z, BlockRegistry.BEDROCK.getId());
                    }
                }
            }
        }
    }
    
    generateTerrainNoise(noiseX, noiseY, noiseZ, width, height, depth) {
        // NETHER SCALING:
        // We stretch the Z coordinate less and X/Y differently to get the "hell" look.
        // The 684.412 is the standard notchian coordinate scale.
        let xzScale = 684.412 * 2.0; 
        let yScale = 684.412 * 2.0;  

        // Generate the noise octaves
        // Note: We are ignoring terrainNoise1 and terrainNoise2 (Depth/Scale noises from Overworld)
        // because the Nether doesn't have "biomes" or "hills" in the same way.
        
        // Main Structure Noises (The "Swiss Cheese" generators)
        let terrainNoise4 = this.terrainGenerator4.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, xzScale, yScale, xzScale);
        let terrainNoise5 = this.terrainGenerator5.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, xzScale, yScale, xzScale);
        
        // The Selector Noise (Interpolates between Noise4 and Noise5)
        let terrainNoise3 = this.terrainGenerator3.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, xzScale / 80, yScale / 60, xzScale / 80);

        let output = [];
        let index = 0;

        for (let x = 0; x < width; x++) {
            for (let z = 0; z < depth; z++) {
                for (let y = 0; y < height; y++) {
                    
                    // Standard interpolated noise calculation
                    let out4 = terrainNoise4[index] / 512;
                    let out5 = terrainNoise5[index] / 512;
                    let out3 = (terrainNoise3[index] / 10 + 1.0) / 2;

                    let noiseVal;

                    // Linear interpolation between the two structural noises
                    if (out3 < 0.0) {
                        noiseVal = out4;
                    } else if (out3 > 1.0) {
                        noiseVal = out5;
                    } else {
                        noiseVal = out4 + (out5 - out4) * out3;
                    }

                    // NETHER DENSITY ADJUSTMENT
                    // Unlike the Overworld, we do NOT subtract a heightmap.
                    // We strictly subtract a constant to ensure pockets of air form.
                    noiseVal -= 8.0; 

                    // CEILING IMPOSITION
                    // As Y approaches the top (Height 128, or index 16 in this loop),
                    // we force the noise to be solid to create the roof.
                    if (y > height - 4) {
                        let diff = (y - (height - 4)) / 3;
                        // Fade towards solidity (positive value)
                        noiseVal = noiseVal * (1.0 - diff) + 10.0 * diff;
                    }

                    // FLOOR IMPOSITION 
                    // Force solidity at the bottom so we don't fall into the void
                    // (Though Bedrock handles this, this ensures the geometry matches)
                    if (y < 4) {
                        let diff = (4 - y) / 4;
                        noiseVal = noiseVal * (1.0 - diff) + 10.0 * diff;
                    }

                    output[index] = noiseVal;
                    index++;
                }
            }
        }

        return output;
    }
}