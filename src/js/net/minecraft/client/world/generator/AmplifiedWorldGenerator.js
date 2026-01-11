import WorldGenerator from "./WorldGenerator.js";

/**
 * An amplified version of the WorldGenerator, mimicking Minecraft's "Amplified" world type
 * by increasing the vertical scale and steepness of the terrain noise.
 */
export default class AmplifiedWorldGenerator extends WorldGenerator {

    constructor(world, seed) {
        super(world, seed);
    }

    // Override the core terrain noise generation method
    generateTerrainNoise(noiseX, noiseY, noiseZ, width, height, depth) {
        let strength = 684.412;

        // Generate terrain noise (using inherited NoiseGeneratorOctaves)
        let terrainNoise1 = this.terrainGenerator1.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, 1, depth, 1.0, 0.0, 1.0);
        let terrainNoise2 = this.terrainGenerator2.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, 1, depth, 100, 0.0, 100);
        let terrainNoise3 = this.terrainGenerator3.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength / 80, strength / 160, strength / 80);
        let terrainNoise4 = this.terrainGenerator4.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength, strength, strength);
        let terrainNoise5 = this.terrainGenerator5.generateNoiseOctaves(noiseX, noiseY, noiseZ, width, height, depth, strength, strength, strength);

        // Output noise
        let output = [];

        let index = 0;
        let id = 0;

        // Amplification Constants
        const AMPLIFIED_VERTICAL_DIVISOR = 2; // Was 6 in the original WorldGenerator logic area
        const AMPLIFIED_HEIGHT_MULTIPLIER = 8; // Increased from a factor of (height / 16)
        const AMPLIFIED_STEEPNESS = 30; // Increased from 12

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

                    // *** AMPLIFICATION CHANGE 1: Increase base vertical scale ***
                    out2 /= AMPLIFIED_VERTICAL_DIVISOR; // Changed from original '/ 6'
                }

                out1 += 0.5;

                // *** AMPLIFICATION CHANGE 2: Increase the height translation factor ***
                // out2 = (out2 * height) / 16; // Original line equivalent
                out2 = out2 * AMPLIFIED_HEIGHT_MULTIPLIER; // High multiplier for amplified height

                id++;

                let h = height / 2 + out2 * 4;

                // Y loop
                for (let y = 0; y < height; y++) {
                    let noise = 0;
                    
                    // *** AMPLIFICATION CHANGE 3: Increase steepness of features ***
                    // let value = ((y - h) * 12) / out1; // Original line equivalent
                    let value = ((y - h) * AMPLIFIED_STEEPNESS) / out1; // Increased from 12 to 30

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

}
