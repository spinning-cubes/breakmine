import NoiseGeneratorOctaves from "./noise/NoiseGeneratorOctaves.js";
import {BlockRegistry} from "../block/BlockRegistry.js";
import ChunkSection from "../ChunkSection.js";

// Placeholder for a simple seeded Random class (must match the main thread's implementation)
let MockRandom = function(seed) {
    this.seed = seed;
};
MockRandom.prototype.setSeed = function(s) { this.seed = s; };
MockRandom.prototype.nextInt = function(max) {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return Math.floor(this.seed / 233280 * max);
};
MockRandom.prototype.nextDouble = function() {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
};
MockRandom.prototype.nextFloat = function() {
    return this.nextDouble();
};

let generatorContext = {};

/**
 * Initializes the worker's generator context.
 */
function initGenerator(seed, seaLevel) {
    generatorContext.random = new MockRandom(seed);
    generatorContext.seaLevel = seaLevel;

    // Recreate all noise generators (as copied from WorldGenerator.js)
    generatorContext.terrainGenerator4 = new NoiseGeneratorOctaves(generatorContext.random, 16);
    generatorContext.terrainGenerator5 = new NoiseGeneratorOctaves(generatorContext.random, 16);
    generatorContext.terrainGenerator3 = new NoiseGeneratorOctaves(generatorContext.random, 8);
    generatorContext.natureGenerator1 = new NoiseGeneratorOctaves(generatorContext.random, 4);
    generatorContext.natureGenerator2 = new NoiseGeneratorOctaves(generatorContext.random, 4);
    generatorContext.terrainGenerator1 = new NoiseGeneratorOctaves(generatorContext.random, 10);
    generatorContext.terrainGenerator2 = new NoiseGeneratorOctaves(generatorContext.random, 16);
    generatorContext.populationNoiseGenerator = new NoiseGeneratorOctaves(generatorContext.random, 8);
}

/**
 * Simulates Generator.setChunkSeed
 */
function setChunkSeed(chunkX, chunkZ) {
    generatorContext.random.setSeed(
        chunkX * 0x4f9939f508 + chunkZ * 0x1ef1565bd5
    );
}

/**
 * COPIED from WorldGenerator.generateTerrainNoise
 */
function generateTerrainNoise(noiseX, noiseY, noiseZ, width, height, depth) {
    let {terrainGenerator1, terrainGenerator2, terrainGenerator3, terrainGenerator4, terrainGenerator5} = generatorContext;
    let strength = 684.412;

    // Generate terrain noise
    let terrainNoise1 = terrainGenerator1.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, 1, depth, 1.0, 0.0, 1.0);
    let terrainNoise2 = terrainGenerator2.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, 1, depth, 100, 0.0, 100);
    let terrainNoise3 = terrainGenerator3.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength / 80, strength / 160, strength / 80);
    let terrainNoise4 = terrainGenerator4.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength, strength, strength);
    let terrainNoise5 = terrainGenerator5.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength, strength, strength);

    // Output noise
    let output = [];

    let index = 0;
    let id = 0;

    // For each x, z coordinate
    for (let x = 0; x < width; x++) {
        for (let z = 0; z < depth; z++) {
            let out1 = (terrainNoise1[id] + 256) / 512;
            if (out1 > 1.0) {
                out1 = 1.0;
            }

            let maxY = 0.0;
            let out2 = terrainNoise2[id] / 8000;

            if (out2 < 0.0) {
                out2 = -out2;
            }

            out2 = out2 * 3 - 3;

            if (out2 < 0.0) {
                out2 /= 2;

                if (out2 < -1) {
                    out2 = -1;
                }

                out2 /= 1.4;
                out2 /= 2;
                out1 = 0.0;
            } else {
                if (out2 > 1.0) {
                    out2 = 1.0;
                }
                out2 /= 6;
            }

            out1 += 0.5;
            out2 = (out2 * height) / 16;
            id++;

            let h = height / 2 + out2 * 4;

            // Y loop
            for (let y = 0; y < height; y++) {
                let noise = 0;
                let value = ((y - h) * 12) / out1;

                if (value < 0.0) {
                    value *= 4;
                }

                let out4 = terrainNoise4[index] / 512;
                let out5 = terrainNoise5[index] / 512;
                let out3 = (terrainNoise3[index] / 10 + 1.0) / 2;

                if (out3 < 0.0) {
                    noise = out4;
                } else if (out3 > 1.0) {
                    noise = out5;
                } else {
                    noise = out4 + (out5 - out4) * out3;
                }

                noise -= value;

                if (y > height - 4) {
                    let diff = (y - (height - 4)) / 3;
                    noise = noise * (1.0 - diff) + -10 * diff;
                }

                if (y < maxY) {
                    let diff = (maxY - y) / 4;

                    if (diff < 0.0) {
                        diff = 0.0;
                    }

                    if (diff > 1.0) {
                        diff = 1.0;
                    }
                    noise = noise * (1.0 - diff) + -10 * diff;
                }

                // Add noise to array and increase index
                output[index] = noise;
                index++;
            }
        }
    }

    return output;
}

/**
 * COPIED from WorldGenerator.generateTerrain
 */
function generateTerrain(chunkX, chunkZ, primer) {
    let {seaLevel} = generatorContext;
    let range = 4;
    let sizeX = range + 1;
    let sizeZ = 17;
    let factor = 1 / 4;

    // Generate terrain noise
    let noise = generateTerrainNoise(chunkX * range, 0, chunkZ * range, sizeX, sizeZ, sizeX);

    let isSnowBiome = false;

    for (let indexX = 0; indexX < range; indexX++) {
        for (let indexZ = 0; indexZ < range; indexZ++) {
            for (let indexY = 0; indexY < 16; indexY++) {
                let sec = 1 / 8;

                // Terrain base noise values
                let noise1 = noise[(indexX * sizeX + indexZ) * sizeZ + indexY];
                let noise2 = noise[(indexX * sizeX + (indexZ + 1)) * sizeZ + indexY];

                let noise3 = noise[((indexX + 1) * sizeX + indexZ) * sizeZ + indexY];
                let noise4 = noise[((indexX + 1) * sizeX + (indexZ + 1)) * sizeZ + indexY];

                // Mutation noise values
                let mut1 = (noise[(indexX * sizeX + indexZ) * sizeZ + (indexY + 1)] - noise1) * sec;
                let mut2 = (noise[(indexX * sizeX + (indexZ + 1)) * sizeZ + (indexY + 1)] - noise2) * sec;
                let mut3 = (noise[((indexX + 1) * sizeX + indexZ) * sizeZ + (indexY + 1)] - noise3) * sec;
                let mut4 = (noise[((indexX + 1) * sizeX + (indexZ + 1)) * sizeZ + (indexY + 1)] - noise4) * sec;

                // For each y level of the section
                for (let y = 0; y < 8; y++) {
                    // Take two noise values for the stone to rise
                    let stoneNoiseAtY1 = noise1;
                    let stoneNoiseAtY2 = noise2;

                    // Calculate difference of the selected noise values and two other noise values
                    let diffNoiseY1 = (noise3 - noise1) * factor;
                    let diffNoiseY2 = (noise4 - noise2) * factor;

                    // For each x and z coordinate of the section
                    for (let x = 0; x < 4; x++) {
                        let stoneNoise = stoneNoiseAtY1;
                        let diffNoiseX = (stoneNoiseAtY2 - stoneNoiseAtY1) * factor;

                        for (let z = 0; z < 4; z++) {
                            let typeId = 0;

                            // Set water if y level is below sea level
                            if (indexY * 8 + y < seaLevel) {
                                if (isSnowBiome && indexY * 8 + y >= seaLevel - 1) {
                                    typeId = BlockRegistry.WATER.getId(); // TODO add ice block
                                } else {
                                    typeId = BlockRegistry.WATER.getId();
                                }
                            }

                            // Let the terrain rise out of the water
                            if (stoneNoise > 0.0) {
                                typeId = BlockRegistry.STONE.getId();
                            }

                            //Set target type id
                            // primer.set is assumed to directly write to the Int32Array view (primer.data)
                            primer.data[
                                ((indexY * 8 + y) * ChunkSection.SIZE + (indexZ * 4 + z)) * ChunkSection.SIZE + (indexX * 4 + x)
                            ] = typeId;

                            // Increase noise by noise x difference
                            stoneNoise += diffNoiseX;
                        }

                        // Increase noise by noise y differences
                        stoneNoiseAtY1 += diffNoiseY1;
                        stoneNoiseAtY2 += diffNoiseY2;
                    }

                    // Mutate noise values
                    noise1 += mut1;
                    noise2 += mut2;
                    noise3 += mut3;
                    noise4 += mut4;
                }
            }
        }
    }
}

/**
 * COPIED from WorldGenerator.naturalize
 */
function naturalize(chunkX, chunkZ, primer) {
    let {random, natureGenerator1, natureGenerator2, seaLevel} = generatorContext;
    let strength = 1 / 32;
    let chunkSize = ChunkSection.SIZE;

    // Generate noise for nature painting
    let natureNoise1 = natureGenerator1.generateNoiseOctaves(
        chunkX * chunkSize, chunkZ * chunkSize,
        0.0, chunkSize, chunkSize, 1,
        strength, strength, 1.0
    );
    let natureNoise2 = natureGenerator1.generateNoiseOctaves(
        chunkZ * chunkSize, 109.0134, chunkX * chunkSize,
        chunkSize, 1, chunkSize,
        strength, 1.0, strength);
    let natureNoise3 = natureGenerator2.generateNoiseOctaves(
        chunkX * chunkSize, chunkZ * chunkSize, 0.0,
        chunkSize, chunkSize, 1,
        strength * 2, strength * 2, strength * 2
    );

    // Paint entire chunk with nature blocks
    for (let x = 0; x < 16; x++) {
        for (let z = 0; z < 16; z++) {
            // Pull noise values for patches
            let sandPatchNoise = natureNoise1[x + z * 16] + random.nextFloat() * 0.2 > 0;
            let gravelPatchNoise = natureNoise2[x + z * 16] + random.nextFloat() * 0.2 > 3;
            let stonePatchNoise = (natureNoise3[x + z * 16] / 3 + 3 + random.nextFloat() * 0.25);

            let prevStonePatchNoise = -1;

            // Default layer type ids
            let topLayerTypeId = BlockRegistry.GRASS.getId();
            let innerLayerTypeId = BlockRegistry.DIRT.getId();

            // For the entire height of the chunk
            for (let y = 127; y >= 0; y--) {
                // Get block type at current position
                // primer.get is assumed to read directly from primer.data
                const getIndex = (y * chunkSize + z) * chunkSize + x;
                let typeIdAt = primer.data[getIndex];

                // Set bedrock on floor level
                if (y <= (random.nextInt(6)) - 1 || y === 0) {
                    primer.data[getIndex] = BlockRegistry.BEDROCK.getId();
                    continue;
                }

                // Ignore air block
                if (typeIdAt === 0) {
                    prevStonePatchNoise = -1;
                    continue;
                }

                // Check if it's a stone block
                if (typeIdAt !== BlockRegistry.STONE.getId()) {
                    continue;
                }

                // Check if previous iteration was an air block
                if (prevStonePatchNoise === -1) {
                    if (stonePatchNoise <= 0) {
                        // Keep the stone
                        topLayerTypeId = 0;
                        innerLayerTypeId = BlockRegistry.STONE.getId();
                    } else if (y >= seaLevel - 4 && y <= seaLevel + 1) {
                        // Fallback is grass and dirt
                        topLayerTypeId = BlockRegistry.GRASS.getId();
                        innerLayerTypeId = BlockRegistry.DIRT.getId();

                        // Add gravel patches
                        if (gravelPatchNoise) {
                            topLayerTypeId = 0;
                            innerLayerTypeId = BlockRegistry.GRAVEL.getId();
                        }

                        // Add sand patches
                        if (sandPatchNoise) {
                            topLayerTypeId = BlockRegistry.SAND.getId();
                            innerLayerTypeId = BlockRegistry.SAND.getId();
                        }
                    }

                    // Set water if it's below the sea level
                    if (y < seaLevel && topLayerTypeId === 0) {
                        topLayerTypeId = BlockRegistry.WATER.getId(); // TODO add water moving block
                    }

                    // Set flag that we hit a block
                    prevStonePatchNoise = stonePatchNoise;

                    // Set grass or dirt type depending on sea level height
                    if (y >= seaLevel - 1) {
                        primer.data[getIndex] = topLayerTypeId;
                    } else {
                        primer.data[getIndex] = innerLayerTypeId;
                    }
                    continue;
                }

                // Set further inner layer blocks
                if (prevStonePatchNoise > 0) {
                    prevStonePatchNoise--;
                    primer.data[getIndex] = innerLayerTypeId;
                }
            }
        }
    }
}


/**
 * Heavy part of populateChunk: Calculates the new Random state based on noise.
 */
function calculatePopulationRandomState(chunkX, chunkZ) {
    let {random, populationNoiseGenerator} = generatorContext;
    let absoluteX = chunkX * 16;
    let absoluteY = chunkZ * 16;
    
    // RND calls for tree logic (calculation)
    let amount = Math.floor((populationNoiseGenerator.perlin(absoluteX * 0.5, absoluteY * 0.5) / 8 + random.nextDouble() * 4 + 4) / 3);
    if (amount < 0) { amount = 0; }
    if (random.nextInt(10) === 0) { amount++; }

    random.nextInt(10); // bigTree

    // RND calls for tree placement loop (calculation)
    for (let i = 0; i < amount; i++) {
        random.nextInt(16); // totalX
        random.nextInt(16); // totalZ
    }
    
    // RND calls for plant logic (calculation)
    amount = Math.floor((populationNoiseGenerator.perlin(absoluteX * 0.5, absoluteY * 0.5) / 8 + random.nextDouble() * 4 + 10)/2);
    if (amount < 0) { amount = 0; }
    
    // RND calls for plant placement loop (calculation)
    for (let i = 0; i < amount; i++) {
        random.nextInt(16); // totalX
        random.nextInt(16); // totalZ
    }
    
    return random.seed;
}


// --- Worker Message Handler ---

self.onmessage = function(e) {
    const { action, payload } = e.data;

    try {
        switch (action) {
            case 'INIT':
                initGenerator(payload.seed, payload.seaLevel);
                break;

            case 'GENERATE_IN_CHUNK':
                setChunkSeed(payload.chunkX, payload.chunkZ);
                
                // Use ArrayBuffer view for direct manipulation
                const primerDataView = new Int32Array(payload.primerData);
                const primer = { data: primerDataView };
                
                generateTerrain(payload.chunkX, payload.chunkZ, primer);
                naturalize(payload.chunkX, payload.chunkZ, primer);
                
                // Transfer the modified ArrayBuffer back
                self.postMessage({
                    action: 'GENERATE_IN_CHUNK_COMPLETE',
                    payload: {
                        chunkX: payload.chunkX,
                        chunkZ: payload.chunkZ,
                        primerData: payload.primerData, 
                    }
                }, [payload.primerData]);
                break; 

            case 'POPULATE_CHUNK':
                generatorContext.random.setSeed(payload.randomSeed); // Resume the random sequence
                
                // Perform the heavy random/noise calculation part
                const finalSeed = calculatePopulationRandomState(payload.chunkX, payload.chunkZ);

                self.postMessage({ 
                    action: 'POPULATE_CHUNK_COMPLETE', 
                    payload: {
                        chunkX: payload.chunkX,
                        chunkZ: payload.chunkZ,
                        newRandomSeed: finalSeed // Send the final RNG state
                    }
                });
                break;

            default:
                throw new Error(`Unknown action: ${action}`);
        }

    } catch (error) {
        // Report error back to the main thread
        self.postMessage({ action: 'ERROR', payload: { message: error.message, stack: error.stack } });
    }
};
