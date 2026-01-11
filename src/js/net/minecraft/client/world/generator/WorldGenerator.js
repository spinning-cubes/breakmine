import NoiseGeneratorOctaves from "./noise/NoiseGeneratorOctaves.js";
import Chunk from "../Chunk.js";
import Primer from "./Primer.js";
import CaveGenerator from "./structure/CaveGenerator.js";
import {BlockRegistry} from "../block/BlockRegistry.js";
import TreeGenerator from "./structure/TreeGenerator.js";
import BigTreeGenerator from "./structure/BigTreeGenerator.js";
import Generator from "./Generator.js";
import ChunkSection from "../ChunkSection.js";
import PlantGenerator from "./structure/PlantGenerator.js";
import UndergroundHouseGenerator from "./structure/UndergroundHouseGenerator.js";
import OreVeinGenerator from "./structure/OreVeinGenerator.js";

export default class WorldGenerator extends Generator {

    constructor(world, seed) {
        super(world, seed);

        this.caveGenerator = new CaveGenerator(world, seed);

        this.terrainGenerator4 = new NoiseGeneratorOctaves(this.random, 16);
        this.terrainGenerator5 = new NoiseGeneratorOctaves(this.random, 16);
        this.terrainGenerator3 = new NoiseGeneratorOctaves(this.random, 8);

        this.natureGenerator1 = new NoiseGeneratorOctaves(this.random, 4);
        this.natureGenerator2 = new NoiseGeneratorOctaves(this.random, 4);

        this.terrainGenerator1 = new NoiseGeneratorOctaves(this.random, 10);
        this.terrainGenerator2 = new NoiseGeneratorOctaves(this.random, 16);

        // Biome Noise Generators
        this.temperatureGenerator = new NoiseGeneratorOctaves(this.random, 4);
        this.humidityGenerator = new NoiseGeneratorOctaves(this.random, 4);
        
        // Scale factor: Smaller number = Larger biomes. 
        this.BIOME_SCALE_FACTOR = 0.025; 
        this.NOISE_AMPLIFIER = 4.0; 

        this.diamondGenerator = new OreVeinGenerator(this.world, seed, BlockRegistry.DIAMOND_ORE, 2, 25, 4);
        this.ironGenerator = new OreVeinGenerator(this.world, seed, BlockRegistry.IRON_ORE, 10, 50, 32);
        this.goldGenerator = new OreVeinGenerator(this.world, seed, BlockRegistry.GOLD_ORE, 4, 30, 5);

        this.populationNoiseGenerator = new NoiseGeneratorOctaves(this.random, 8);

        if (seed === '666') {
            this.world.hell = true;
        }
    }
    
    /**
     * Helper to interpolate between two values (linear interpolation or lerp)
     */
    Interpolate(a, b, blend) {
        return a + (b - a) * blend;
    }

    /**
     * Calculates the absolute humidity value (0.0 to 1.0)
     */
    getHumidityInChunk(chunkX, chunkZ, x, y, z) {
        let absoluteX = chunkX * 16 + x;
        let absoluteZ = chunkZ * 16 + z;

        let noiseX = absoluteX * this.BIOME_SCALE_FACTOR;
        let noiseZ = absoluteZ * this.BIOME_SCALE_FACTOR;

        let humidityNoise = this.humidityGenerator.perlin(noiseX, noiseZ) * this.NOISE_AMPLIFIER;
        
        if (isNaN(humidityNoise)) return 0.5; 
        
        let humidity = (humidityNoise / 2.0) + 0.5; 
        return Math.min(1.0, Math.max(0.0, humidity));
    }
    
    /**
     * Calculates the absolute temperature value (0.0 to 1.0)
     * Includes altitude cooling.
     */
    getTemperatureInChunk(chunkX, chunkZ, x, y, z) {
        let absoluteX = chunkX * 16 + x;
        let absoluteZ = chunkZ * 16 + z;

        let noiseX = absoluteX * this.BIOME_SCALE_FACTOR;
        let noiseZ = absoluteZ * this.BIOME_SCALE_FACTOR;

        let temperatureNoise = this.temperatureGenerator.perlin(noiseX, noiseZ) * this.NOISE_AMPLIFIER;
        
        if (isNaN(temperatureNoise)) temperatureNoise = 0.0; 
        
        let temperature = (temperatureNoise / 2.0) + 0.5; 
        
        // Altitude reduction (Temperature drops as Y increases)
        const MAX_ALTITUDE = 128; 
        const ALTITUDE_EFFECT = 0.3; 
        
        let altitudeFactor = Math.max(0, (y - this.seaLevel) / MAX_ALTITUDE) * ALTITUDE_EFFECT;
        temperature = temperature - altitudeFactor;
        
        return Math.min(1.0, Math.max(0.0, temperature));
    }

    newChunk(world, chunkX, chunkZ) {
        this.random.setSeed(chunkX * 0x4f9939f508 + chunkZ * 0x1ef1565bd5);

        let chunk = new Chunk(world, chunkX, chunkZ);
        let primer = new Primer(chunk);

        this.generateInChunk(chunkX, chunkZ, primer);

        chunk.generateSkylightMap();
        chunk.generateBlockLightMap();

        return chunk;
    }

    generateInChunk(chunkX, chunkZ, primer) {
        this.generateTerrain(chunkX, chunkZ, primer);
        this.naturalize(chunkX, chunkZ, primer);
        this.caveGenerator.generateInChunk(chunkX, chunkZ, primer);
    }

    /**
     * Determines the biome type based on temp/humidity
     * Note: This is used for tree/plant population, not surface block painting, 
     * which now uses blending in naturalize().
     */
    getBiomeData(temp, hum) {
        const isDesert = temp > 0.7 && hum < 0.3;
        const isRainforest = temp > 0.6 && hum > 0.8; 
        const isForest = temp > 0.4 && hum > 0.4;
        const isSnow = temp < 0.25; 

        return { isDesert, isRainforest, isForest, isSnow };
    }

    populateChunk(chunkX, chunkZ) {
        this.setChunkSeed(chunkX, chunkZ);
        
        const centerX = 8;
        const centerZ = 8;
        // Sample biome at surface level roughly
        const temperature = this.getTemperatureInChunk(chunkX, chunkZ, centerX, 70, centerZ); 
        const humidity = this.getHumidityInChunk(chunkX, chunkZ, centerX, 70, centerZ);

        const { isDesert, isForest, isSnow } = this.getBiomeData(temperature, humidity);
        const isPlains = !isDesert && !isForest && !isSnow;

        let absoluteX = chunkX * 16;
        let absoluteZ = chunkZ * 16;
        
        let treeAmount = 0;

        if (isForest) {
            treeAmount = Math.floor((this.populationNoiseGenerator.perlin(absoluteX * 0.5, absoluteZ * 0.5) / 4 + this.random.nextDouble() * 4 + 8) / 3);
        } else if (isPlains && !isSnow) {
            treeAmount = Math.floor((this.populationNoiseGenerator.perlin(absoluteX * 0.5, absoluteZ * 0.5) / 8 + this.random.nextDouble() * 2 + 2) / 3);
        } else if (isSnow) {
            treeAmount = this.random.nextInt(5) === 0 ? 1 : 0;
        } else if (isDesert) {
            treeAmount = 0; 
        }

        if (treeAmount < 0) treeAmount = 0;
        
        if (this.random.nextInt(10) === 0 && !isDesert && !isSnow) {
            treeAmount++;
        }

        let bigTree = this.random.nextInt(10) === 0;
        let treeSeed = this.random.seed;
        let treeGenerator = bigTree ? new BigTreeGenerator(this.world, treeSeed) : new TreeGenerator(this.world, treeSeed);

        for (let i = 0; i < treeAmount; i++) {
            let totalX = absoluteX + this.random.nextInt(16) + 8;
            let totalZ = absoluteZ + this.random.nextInt(16) + 8;
            let totalY = this.world.getHeightAt(totalX, totalZ);

            if(totalY > 0) {
                 treeGenerator.generateAtBlock(totalX, totalY, totalZ);
            }
        }

        // Plants (Grass/Flowers)
        let amount = Math.floor((this.populationNoiseGenerator.perlin(absoluteX * 0.5, absoluteZ * 0.5) / 8 + this.random.nextDouble() * 4 + 10)/2);
        if (isDesert || isSnow) amount = 0; 
        
        let plantSeed = this.random.seed;
        let plantGenerator = new PlantGenerator(this.world, plantSeed);

        for (let i = 0; i < amount; i++) {
            let totalX = absoluteX + this.random.nextInt(16) + 8;
            let totalZ = absoluteZ + this.random.nextInt(16) + 8;
            let totalY = this.world.getHeightAt(totalX, totalZ);
            
            if(totalY > 0) {
                plantGenerator.generateAtBlock(totalX, totalY, totalZ);
            }
        }

        this.diamondGenerator.generateInChunk(chunkX, chunkZ);
        this.ironGenerator.generateInChunk(chunkX, chunkZ);
        this.goldGenerator.generateInChunk(chunkX, chunkZ);

        let houseGenerator = new UndergroundHouseGenerator(this.world, plantSeed);
        const UNDERGROUND_Y = 40; 
        const RARE_CHANCE_FACTOR = 100;

        if (this.random.nextInt(RARE_CHANCE_FACTOR) === 0) {
            let houseAttempts = 1; 
            for (let i = 0; i < houseAttempts; i++) {
                let totalX = absoluteX + this.random.nextInt(16) + 8;
                let totalZ = absoluteZ + this.random.nextInt(16) + 8;
                let totalY = UNDERGROUND_Y; 

                if (this.world.getBlockAt(totalX, totalY, totalZ) === 0) continue;
                
                let typeIdBelow = this.world.getBlockAt(totalX, totalY, totalZ);
                if (typeIdBelow !== BlockRegistry.STONE.getId()) continue;

                houseGenerator.generateAtBlock(totalX, totalY, totalZ);
            }
        }
    }


    generateTerrain(chunkX, chunkZ, primer) {
        let range = 4;
        let sizeX = range + 1;
        let sizeZ = 17;
        let factor = 1 / 4;

        let noise = this.generateTerrainNoise(chunkX * range, 0, chunkZ * range, sizeX, sizeZ, sizeX);

        for (let indexX = 0; indexX < range; indexX++) {
            for (let indexZ = 0; indexZ < range; indexZ++) {
                for (let indexY = 0; indexY < 16; indexY++) {
                    let sec = 1 / 8;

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

                        let diffNoiseY1 = (noise3 - noise1) * factor;
                        let diffNoiseY2 = (noise4 - noise2) * factor;

                        for (let x = 0; x < 4; x++) {
                            let stoneNoise = stoneNoiseAtY1;
                            let diffNoiseX = (stoneNoiseAtY2 - stoneNoiseAtY1) * factor;

                            for (let z = 0; z < 4; z++) {
                                let typeId = 0;

                                if (indexY * 8 + y < this.seaLevel) {
                                    typeId = BlockRegistry.WATER.getId();
                                    if (this.seed === '666') {
                                        typeId = BlockRegistry.LAVA.getId();
                                    }
                                }

                                if (stoneNoise > 0.0) {
                                    typeId = BlockRegistry.STONE.getId();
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
        let strength = 1 / 32;
        let chunkSize = ChunkSection.SIZE;
        
        // Generate noise for nature painting
        let natureNoise1 = this.natureGenerator1.generateNoiseOctaves(
            chunkX * chunkSize, chunkZ * chunkSize,
            0.0, chunkSize, chunkSize, 1,
            strength, strength, 1.0
        );
        let natureNoise2 = this.natureGenerator1.generateNoiseOctaves(
            chunkZ * chunkSize, 109.0134, chunkX * chunkSize,
            chunkSize, 1, chunkSize,
            strength, 1.0, strength);
        let natureNoise3 = this.natureGenerator2.generateNoiseOctaves(
            chunkX * chunkSize, chunkZ * chunkSize, 0.0,
            chunkSize, chunkSize, 1,
            strength * 2, strength * 2, strength * 2
        );

        // Paint entire chunk with nature blocks
        for (let x = 0; x < 16; x++) {
            for (let z = 0; z < 16; z++) {
                // Pull noise values for patches
                let sandPatchNoise = natureNoise1[x + z * 16] + this.random.nextFloat() * 0.2 > 0;
                let gravelPatchNoise = natureNoise2[x + z * 16] + this.random.nextFloat() * 0.2 > 3;
                let stonePatchNoise = (natureNoise3[x + z * 16] / 3 + 3 + this.random.nextFloat() * 0.25);

                let prevStonePatchNoise = -1;
                
                // Ensure variables are defined in this scope before conditional use
                let topLayerTypeId = BlockRegistry.GRASS.getId(); // Initialize to default for safety
                let innerLayerTypeId = BlockRegistry.DIRT.getId(); // Initialize to default for safety

                // For the entire height of the chunk
                for (let y = 127; y >= 0; y--) {
                    
                    // Determine Biome properties for this specific block (x, y, z)
                    const temperature = this.getTemperatureInChunk(chunkX, chunkZ, x, y, z);
                    const humidity = this.getHumidityInChunk(chunkX, chunkZ, x, y, z);

                    const isDesert = temperature > 0.7 && humidity < 0.3; 
                    const isCold = temperature < 0.2 || y >= 110; // New consolidated cold check

                    // Set bedrock on floor level
                    if (y <= (this.random.nextInt(6)) - 1 || y === 0) {
                        primer.set(x, y, z, BlockRegistry.BEDROCK.getId());
                        continue;
                    }

                    // Get block type at current position
                    let typeIdAt = primer.get(x, y, z);

                    // Ignore air block
                    if (typeIdAt === 0) {
                        prevStonePatchNoise = -1;
                        continue;
                    }

                    // Check if it's a stone block
                    if (typeIdAt !== BlockRegistry.STONE.getId()) {
                        continue;
                    }

                    // Check if previous iteration was an air block (i.e., this is the surface or immediately below)
                    if (prevStonePatchNoise === -1) {
                        
                        // Default Layer: Assuming temperate (Plains/Forest)
                        topLayerTypeId = BlockRegistry.GRASS.getId(); 
                        innerLayerTypeId = BlockRegistry.DIRT.getId();
                        
                        if (stonePatchNoise <= 0) {
                            // High mountains/exposed stone
                            topLayerTypeId = BlockRegistry.STONE.getId(); 
                            innerLayerTypeId = BlockRegistry.STONE.getId();
                        } else if (y >= this.seaLevel - 4 && y <= this.seaLevel + 1) {
                            
                            // BIOME SPECIFIC BLOCK LAYERS
                            if (isDesert) {
                                topLayerTypeId = BlockRegistry.SAND.getId();
                                innerLayerTypeId = BlockRegistry.SAND.getId();
                            } else if (isCold) {
                                // FIX: Set both top and inner layer to SNOW block consistently
                                topLayerTypeId = BlockRegistry.SNOW.getId(); 
                                innerLayerTypeId = BlockRegistry.SNOW.getId();
                            } else {
                                // Fallback for standard grass/dirt if not desert or cold
                                topLayerTypeId = BlockRegistry.GRASS.getId();
                                innerLayerTypeId = BlockRegistry.DIRT.getId();
                            }
                            
                            // Apply patches on top of biome default (only apply if not a snow biome)
                            if (topLayerTypeId !== BlockRegistry.SNOW.getId()) {
                                if (gravelPatchNoise) {
                                    topLayerTypeId = BlockRegistry.GRAVEL.getId();
                                    innerLayerTypeId = BlockRegistry.GRAVEL.getId();
                                }

                                // Add sand patches (e.g. beaches in non-desert biomes)
                                if (sandPatchNoise && !isDesert) {
                                    topLayerTypeId = BlockRegistry.SAND.getId();
                                    innerLayerTypeId = BlockRegistry.SAND.getId();
                                }
                            }
                        }

                        // Set water if it's below the sea level AND the block type is still stone/air (0)
                        if (y < this.seaLevel && primer.get(x, y, z) === BlockRegistry.STONE.getId()) {
                            // If it's below sea level and the noise said it's a surface layer, it should be water
                            topLayerTypeId = BlockRegistry.WATER.getId(); 
                            if (this.seed === '666') {
                                topLayerTypeId = BlockRegistry.LAVA.getId();
                            }
                            innerLayerTypeId = BlockRegistry.STONE.getId(); // Water layer is thin
                        }

                        // Set flag that we hit a block
                        prevStonePatchNoise = stonePatchNoise;

                        // Set top block
                        if (y >= this.seaLevel - 1) { 
                            primer.set(x, y, z, topLayerTypeId); 
                        } else {
                            // Set inner block
                            primer.set(x, y, z, innerLayerTypeId);
                        }
                        continue;
                    }

                    // Set further inner layer blocks
                    if (prevStonePatchNoise > 0) {
                        prevStonePatchNoise--;
                        // If it's a snow or sand biome, the innerLayerTypeId is set to snow/sand, which is correct.
                        // If it's a grass biome, innerLayerTypeId is dirt, which is correct.
                        primer.set(x, y, z, innerLayerTypeId); 
                    }
                }
            }
        }
    }
    
    generateTerrainNoise(noiseX, noiseY, noiseZ, width, height, depth) {
        let strength = 684.412;

        let terrainNoise1 = this.terrainGenerator1.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, 1, depth, 1.0, 0.0, 1.0);
        let terrainNoise2 = this.terrainGenerator2.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, 1, depth, 100, 0.0, 100);
        let terrainNoise3 = this.terrainGenerator3.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength / 80, strength / 160, strength / 80);
        let terrainNoise4 = this.terrainGenerator4.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength, strength, strength);
        let terrainNoise5 = this.terrainGenerator5.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength, strength, strength);

        let output = [];
        let index = 0;
        let id = 0;

        const AMPLIFIED_VERTICAL_DIVISOR = 2; 
        const AMPLIFIED_HEIGHT_MULTIPLIER = 0.5; 
        const AMPLIFIED_STEEPNESS = 15; 

        for (let x = 0; x < width; x++) {
            for (let z = 0; z < depth; z++) {
                let out1 = (terrainNoise1[id] + 256) / 512;
                if (out1 > 1.0) out1 = 1.0;

                let maxY = 0.0;
                let out2 = terrainNoise2[id] / 8000;

                if (out2 < 0.0) out2 = -out2;
                out2 = out2 * 3 - 3;

                if (out2 < 0.0) {
                    out2 /= 2;
                    if (out2 < -1) out2 = -1;
                    out2 /= 1.4;
                    out2 /= 2;
                    out1 = 0.0;
                } else {
                    if (out2 > 1.0) out2 = 1.0;
                    out2 /= AMPLIFIED_VERTICAL_DIVISOR;
                }

                out1 += 0.5;
                out2 = out2 * AMPLIFIED_HEIGHT_MULTIPLIER; 

                id++;
                let h = height / 2 + out2 * 4;

                for (let y = 0; y < height; y++) {
                    let noise = 0;
                    let value = ((y - h) * AMPLIFIED_STEEPNESS) / out1; 

                    if (value < 0.0) value *= 4;

                    let out4 = terrainNoise4[index] / 512;
                    let out5 = terrainNoise5[index] / 512;
                    let out3 = (terrainNoise3[index] / 10 + 1.0) / 2;

                    if (out3 < 0.0) noise = out4;
                    else if (out3 > 1.0) noise = out5;
                    else noise = out4 + (out5 - out4) * out3;

                    noise -= value;

                    if (y > height - 4) {
                        let diff = (y - (height - 4)) / 3;
                        noise = noise * (1.0 - diff) + -10 * diff;
                    }

                    if (y < maxY) {
                        let diff = (maxY - y) / 4;
                        if (diff < 0.0) diff = 0.0;
                        if (diff > 1.0) diff = 1.0;
                        noise = noise * (1.0 - diff) + -10 * diff;
                    }

                    output[index] = noise;
                    index++;
                }
            }
        }
        return output;
    }
}