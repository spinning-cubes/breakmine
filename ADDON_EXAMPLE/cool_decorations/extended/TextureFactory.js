/**
 * TextureFactory - Creates and registers textures for the addon
 * This is an example of extending/creating a custom class in extended/
 */

class TextureFactory {
    constructor(addonContext) {
        this.addonContext = addonContext;
        this.textureIndices = {};
    }

    /**
     * Create a solid color texture
     */
    createSolidColorTexture(color) {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 16, 16);
        return canvas;
    }

    /**
     * Create a checkered pattern texture
     */
    createCheckerboardTexture(color1, color2, squareSize = 8) {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        for (let x = 0; x < 16; x += squareSize) {
            for (let y = 0; y < 16; y += squareSize) {
                const isEven = (Math.floor(x / squareSize) + Math.floor(y / squareSize)) % 2 === 0;
                ctx.fillStyle = isEven ? color1 : color2;
                ctx.fillRect(x, y, squareSize, squareSize);
            }
        }
        return canvas;
    }

    createMetalPanelTexture(baseColor, boltColor) {
        const canvas = document.createElement('canvas');
        canvas.width = 16; canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 16, 16);
        // Border
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.strokeRect(0.5, 0.5, 15, 15);
        // Bolts
        ctx.fillStyle = boltColor;
        ctx.fillRect(2, 2, 2, 2); ctx.fillRect(12, 2, 2, 2);
        ctx.fillRect(2, 12, 2, 2); ctx.fillRect(12, 12, 2, 2);
        return canvas;
    }

    // New Pattern: Hexagonal Tiles
    createHexagonTexture(bgColor, lineColor) {
        const canvas = document.createElement('canvas');
        canvas.width = 16; canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 16, 16);
        ctx.strokeStyle = lineColor;
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(16, 4); ctx.lineTo(16, 12); ctx.lineTo(8, 16); ctx.lineTo(0, 12); ctx.lineTo(0, 4); ctx.closePath();
        ctx.stroke();
        return canvas;
    }

    // New Pattern: Rough Concrete/Asphalt
    createNoiseTexture(color, grainColor) {
        const canvas = document.createElement('canvas');
        canvas.width = 16; canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 16, 16);
        for (let i = 0; i < 40; i++) {
            ctx.fillStyle = grainColor;
            ctx.fillRect(Math.random() * 16, Math.random() * 16, 1, 1);
        }
        return canvas;
    }

    /**
     * Create a striped pattern texture
     */
    createStripedTexture(color1, color2, stripeWidth = 2) {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        for (let x = 0; x < 16; x += stripeWidth * 2) {
            ctx.fillStyle = color1;
            ctx.fillRect(x, 0, stripeWidth, 16);
            ctx.fillStyle = color2;
            ctx.fillRect(x + stripeWidth, 0, stripeWidth, 16);
        }
        return canvas;
    }

    /**
     * Create a dotted pattern texture
     */
    createDottedTexture(bgColor, dotColor, dotSize = 2) {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = dotColor;
        for (let x = dotSize; x < 16; x += dotSize * 3) {
            for (let y = dotSize; y < 16; y += dotSize * 3) {
                ctx.fillRect(x, y, dotSize, dotSize);
            }
        }
        return canvas;
    }

    /**
     * Create a wood grain texture
     */
    createWoodGrainTexture(color1, color2) {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color1;
        ctx.fillRect(0, 0, 16, 16);
        ctx.strokeStyle = color2;
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const y = Math.random() * 16;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.quadraticCurveTo(8, y + (Math.random() - 0.5) * 2, 16, y);
            ctx.stroke();
        }
        return canvas;
    }

    /**
     * Create a brick pattern texture
     */
    createBrickPatternTexture(color1, color2) {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color1;
        ctx.fillRect(0, 0, 16, 16);
        ctx.strokeStyle = color2;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(8, 16);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(16, 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(16, 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, 8);
        ctx.lineTo(24, 8);
        ctx.stroke();
        return canvas;
    }

    /**
     * Create a diamond pattern texture
     */
    createDiamondPatternTexture(color1, color2) {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color1;
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = color2;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(16, 8);
        ctx.lineTo(8, 16);
        ctx.lineTo(0, 8);
        ctx.closePath();
        ctx.fill();
        return canvas;
    }

    /**
     * Register all textures
     */
    async registerAllTextures() {
        // FLOORING TYPES
        this.textureIndices.woodFloor = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createWoodGrainTexture('#8B4513', '#654321'), 'WoodFloor'
        );
        
        this.textureIndices.stoneFloor = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createBrickPatternTexture('#A9A9A9', '#696969'), 'StoneFloor'
        );
        
        this.textureIndices.tilesFloor = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createCheckerboardTexture('#FFFFFF', '#E8E8E8', 8), 'TilesFloor'
        );
        
        this.textureIndices.marbleFloor = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createDottedTexture('#F5F5F5', '#D3D3D3', 2), 'MarbleFloor'
        );

        // DRYWALL BLOCKS
        this.textureIndices.whiteDrywall = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#FFFACD'), 'WhiteDrywall'
        );
        
        this.textureIndices.grayDrywall = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#D3D3D3'), 'GrayDrywall'
        );
        
        this.textureIndices.beigeDrywall = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#F5DEB3'), 'BeigeDrywall'
        );
        
        this.textureIndices.texturedDrywall = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createDottedTexture('#FFFACD', '#F0E68C', 1), 'TexturedDrywall'
        );

        // PAINT COLORS
        this.textureIndices.whitePaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#FFFFFF'), 'WhitePaint'
        );
        
        this.textureIndices.blackPaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#000000'), 'BlackPaint'
        );
        
        this.textureIndices.redPaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#DC143C'), 'RedPaint'
        );
        
        this.textureIndices.bluePaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#4169E1'), 'BluePaint'
        );
        
        this.textureIndices.greenPaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#228B22'), 'GreenPaint'
        );
        
        this.textureIndices.yellowPaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#FFD700'), 'YellowPaint'
        );
        
        this.textureIndices.orangePaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#FF8C00'), 'OrangePaint'
        );
        
        this.textureIndices.purplePaint = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createSolidColorTexture('#9932CC'), 'PurplePaint'
        );

        // PATTERN BLOCKS
        this.textureIndices.checkerboard = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createCheckerboardTexture('#000000', '#FFFFFF', 8), 'Checkerboard'
        );
        
        this.textureIndices.stripes = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createStripedTexture('#FF0000', '#FFFFFF', 2), 'Stripes'
        );
        
        this.textureIndices.polkaDots = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createDottedTexture('#FF69B4', '#FFFFFF', 2), 'PolkaDots'
        );
        
        this.textureIndices.diamonds = this.addonContext.minecraft.registerCustomBlockTexture(
            this.createDiamondPatternTexture('#FFD700', '#FF6347'), 'Diamonds'
        );

        // INDUSTRIAL
        this.textureIndices.steelPlate = this.addonContext.minecraft.registerCustomBlockTexture(this.createMetalPanelTexture('#708090', '#2F4F4F'), 'SteelPlate');
        this.textureIndices.rustyIron = this.addonContext.minecraft.registerCustomBlockTexture(this.createMetalPanelTexture('#8B4513', '#3E2723'), 'RustyIron');
        this.textureIndices.asphalt = this.addonContext.minecraft.registerCustomBlockTexture(this.createNoiseTexture('#333333', '#111111'), 'Asphalt');

        // LUXURY
        this.textureIndices.goldTile = this.addonContext.minecraft.registerCustomBlockTexture(this.createHexagonTexture('#FFD700', '#DAA520'), 'GoldTile');
        this.textureIndices.darkMarble = this.addonContext.minecraft.registerCustomBlockTexture(this.createDottedTexture('#1A1A1A', '#4A4A4A', 1), 'DarkMarble');

        // EXTERIOR
        this.textureIndices.redBrick = this.addonContext.minecraft.registerCustomBlockTexture(this.createBrickPatternTexture('#B22222', '#F5F5F5'), 'RedBrick');
        this.textureIndices.mossyStone = this.addonContext.minecraft.registerCustomBlockTexture(this.createDottedTexture('#696969', '#228B22', 2), 'MossyStone');

        console.log('TextureFactory: Registered ' + Object.keys(this.textureIndices).length + ' textures');
    }
}

exports.TextureFactory = TextureFactory;
