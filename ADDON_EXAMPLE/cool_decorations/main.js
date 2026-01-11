/**
 * Main entry point for the Advanced Building Materials addon
 * This demonstrates the new modular addon system with:
 * - Extended classes in extended/ folder
 * - Organized code in src/ folder
 * - Static assets in assets/ folder
 */

console.log('Advanced Building Materials Addon: Loading...');

(async function() {
    try {
        // Access addon context to load utilities
        const TextureFactory = await addonContext.importExtendedClass('TextureFactory.js');
        const BlockFactory = await addonContext.importExtendedClass('BlockFactory.js');

        // Create instances of extended classes
        const textureFactory = new TextureFactory.TextureFactory(addonContext);
        const blockFactory = new BlockFactory.BlockFactory(addonContext, textureFactory);

        // Initialize the addon
        console.log('Advanced Building Materials Addon: Registering blocks...');

        // Register textures from assets/ folder
        await textureFactory.registerAllTextures();

        // Register custom blocks
        await blockFactory.registerAllBlocks();

        // Rebuild texture atlas after all textures are registered
        addonContext.rebuildTextureAtlas();

        console.log('Advanced Building Materials Addon: Ready!');
    } catch (err) {
        console.error('Advanced Building Materials Addon: Error during initialization:', err);
    }
})();
