import * as THREE from "../../../../../../libraries/three.module.js";

/**
 * TextureStitcher - Runtime texture atlas stitching for custom blocks
 * Combines custom block textures into the main terrain texture atlas
 */
export default class TextureStitcher {
    
    // Atlas constants
    static ATLAS_WIDTH = 256;
    static ATLAS_HEIGHT = 256;
    static TILE_SIZE = 16;
    static TILES_PER_ROW = TextureStitcher.ATLAS_WIDTH / TextureStitcher.TILE_SIZE;
    static TILES_PER_COL = TextureStitcher.ATLAS_HEIGHT / TextureStitcher.TILE_SIZE;
    static MAX_TILES = TextureStitcher.TILES_PER_ROW * TextureStitcher.TILES_PER_COL; // 256 total slots
    static CUSTOM_START_INDEX = 110; // Start custom blocks at index 110

    constructor() {
        this.customTextures = new Map(); // Map of textureIndex -> {image, name}
        this.nextAvailableIndex = TextureStitcher.CUSTOM_START_INDEX;
    }

    /**
     * Register a custom block texture
     * @param {Image|HTMLImageElement|Canvas} textureImage - The texture image (16x16 pixels)
     * @param {string} name - Name identifier for the texture
     * @returns {number} - The texture index in the atlas (or -1 if failed)
     */
    registerCustomTexture(textureImage, name) {
        if (this.nextAvailableIndex >= TextureStitcher.MAX_TILES) {
            console.error(`TextureStitcher: Cannot register texture "${name}" - atlas is full`);
            return -1;
        }

        // Validate texture size (should be 16x16 or scalable to it)
        if (!this._validateTexture(textureImage)) {
            console.error(`TextureStitcher: Invalid texture image for "${name}"`);
            return -1;
        }

        const index = this.nextAvailableIndex;
        this.customTextures.set(index, {
            image: textureImage,
            name: name
        });

        console.log(`TextureStitcher: Registered custom texture "${name}" at index ${index}`);
        this.nextAvailableIndex++;
        return index;
    }

    /**
     * Validate and normalize texture dimensions
     * @private
     */
    _validateTexture(textureImage) {
        if (!textureImage) return false;
        
        // For Image elements, check if loaded
        if (textureImage instanceof Image && !textureImage.complete) {
            return false;
        }

        // Canvas or valid image
        return true;
    }

    /**
     * Stitch all registered custom textures into the main terrain atlas
     * @param {THREE.Texture} baseTexture - The base terrain texture
     * @returns {THREE.Texture} - The updated texture with custom blocks stitched in
     */
    stitchTextures(baseTexture) {
        if (this.customTextures.size === 0) {
            return baseTexture; // No custom textures to stitch
        }

        // Create a canvas to render the complete atlas
        const canvas = document.createElement('canvas');
        canvas.width = TextureStitcher.ATLAS_WIDTH;
        canvas.height = TextureStitcher.ATLAS_HEIGHT;
        const ctx = canvas.getContext('2d');

        // First, draw the base texture onto the canvas
        if (baseTexture.image) {
            try {
                ctx.drawImage(baseTexture.image, 0, 0);
            } catch (e) {
                console.warn('TextureStitcher: Could not draw base texture, starting with blank canvas', e);
            }
        }

        // Now stitch in all custom textures
        for (const [index, textureData] of this.customTextures) {
            this._stitchTextureAtIndex(ctx, textureData.image, index);
        }

        // Create a new texture from the canvas
        const newTexture = new THREE.CanvasTexture(canvas);
        newTexture.magFilter = THREE.NearestFilter;
        newTexture.minFilter = THREE.NearestFilter;
        newTexture.needsUpdate = true;

        return newTexture;
    }

    /**
     * Stitch a single texture at the specified atlas index
     * @private
     */
    _stitchTextureAtIndex(ctx, textureImage, atlasIndex) {
        try {
            // Calculate position in atlas grid
            const col = atlasIndex % TextureStitcher.TILES_PER_ROW;
            const row = Math.floor(atlasIndex / TextureStitcher.TILES_PER_ROW);
            const x = col * TextureStitcher.TILE_SIZE;
            const y = row * TextureStitcher.TILE_SIZE;

            // Draw the texture tile (scaled to 16x16 if necessary)
            ctx.drawImage(
                textureImage,
                0, 0,
                TextureStitcher.TILE_SIZE,
                TextureStitcher.TILE_SIZE,
                x, y,
                TextureStitcher.TILE_SIZE,
                TextureStitcher.TILE_SIZE
            );
        } catch (e) {
            console.error(`TextureStitcher: Failed to stitch texture at index ${atlasIndex}:`, e);
        }
    }

    /**
     * Get the registered texture index for a custom texture by name
     * @param {string} name - The name identifier
     * @returns {number} - The index, or -1 if not found
     */
    getTextureIndexByName(name) {
        for (const [index, data] of this.customTextures) {
            if (data.name === name) {
                return index;
            }
        }
        return -1;
    }

    /**
     * Get the number of registered custom textures
     * @returns {number}
     */
    getCustomTextureCount() {
        return this.customTextures.size;
    }

    /**
     * Clear all registered custom textures
     */
    clearCustomTextures() {
        this.customTextures.clear();
        this.nextAvailableIndex = TextureStitcher.CUSTOM_START_INDEX;
    }

    /**
     * Get diagnostic information
     * @returns {Object}
     */
    getDiagnostics() {
        return {
            customTextures: this.customTextures.size,
            nextAvailableIndex: this.nextAvailableIndex,
            maxCapacity: TextureStitcher.MAX_TILES,
            availableSlots: TextureStitcher.MAX_TILES - this.nextAvailableIndex,
            usedRange: `${TextureStitcher.CUSTOM_START_INDEX}-${this.nextAvailableIndex - 1}`
        };
    }
}
