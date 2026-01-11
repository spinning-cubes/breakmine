import BlockLog from "./type/BlockLog.js";
import BlockStone from "./type/BlockStone.js";
import BlockGrass from "./type/BlockGrass.js";
import BlockDirt from "./type/BlockDirt.js";
import BlockLiquid from "./type/BlockLiquid.js";
import BlockLeave from "./type/BlockLeave.js";
import BlockWater from "./type/BlockWater.js";
import BlockLava from "./type/BlockLava.js";
import BlockSand from "./type/BlockSand.js";
import BlockTorch from "./type/BlockTorch.js";
import BlockShaft from "./type/BlockShaft.js";
import BlockPressurePlate from "./type/BlockPressurePlate.js";
import Sound from "./sound/Sound.js";
import Block from "./Block.js";
import BlockSphere from "./type/BlockSphere.js";
import BlockNetherack from "./type/BlockNetherack.js";
import ItemPlaceable from "./type/ItemPlaceable.js";
import ItemPortalGun from "./type/ItemPortalGun.js";
import BlockOre from "./type/BlockOre.js";
import BlockWood from "./type/BlockWood.js";
import BlockTest from "./type/BlockTest.js";
import BlockLightDetector from "./type/BlockLightDetector.js";
import BlockBedrock from "./type/BlockBedrock.js";
import BlockRedstone from "./type/BlockRedstone.js";
import BlockClay from "./type/BlockTerracotta.js";
import BlockGlass from "./type/BlockGlass.js";
import SoundGlass from "./sound/SoundGlass.js";
import BlockGravel from "./type/BlockGravel.js";
import BlockCobblestone from "./type/BlockCobblestone.js";
import BlockBricks from "./type/BlockBricks.js";
import BlockSponge from "./type/BlockSponge.js";
import BlockGold from "./type/BlockGold.js";
import BlockIron from "./type/BlockIron.js";
import BlockDoubleSlab from "./type/BlockDoubleSlab.js";
import BlockBookshelf from "./type/BlockBookshelf.js";
import BlockMossyCobblestone from "./type/BlockMossyCobblestone.js";
import BlockObsidian from "./type/BlockObsidian.js";
import BlockTNT from "./type/BlockTNT.js";
import BlockWool from "./type/BlockWool.js";
import BlockSapling from "./type/BlockSapling.js";
import BlockDandelion from "./type/BlockDandelion.js";
import BlockPoppy from "./type/BlockPoppy.js";
import BlockBarrier from "./type/BlockBarrier.js";
import BlockBrownMushroom from "./type/BlockBrownMushroom.js";
import BlockRedMushroom from "./type/BlockRedMushroom.js";
import BlockSlab from "./type/BlockSlab.js";
import BlockWire from "./type/BlockWire.js";
import BlockLever from "./type/BlockLever.js";
import BlockLamp from "./type/BlockLamp.js";
import BlockPiston from "./type/BlockPiston.js";
import BlockSimple from "./type/BlockSimple.js";
import BlockStickyPiston from "./type/BlockStickyPiston.js";
import BlockSnow from "./type/BlockSnow.js";
import BlockChair from "./type/BlockChair.js";
import BlockFence from "./type/BlockFence.js";
import SoundGrass from "./sound/SoundGrass.js";
import BlockCraftingTable from "./type/BlockCraftingTable.js";
import Item from "./type/Item.js";
import ItemWire from "./type/ItemWire.js";
import Pickaxe from '../tool/type/Pickaxe.js'
import UndergroundHouseGenerator from "../generator/structure/UndergroundHouseGenerator.js";
import BlockDiamond from "./type/BlockDiamond.js";
import BlockModelPedestal from "./type/BlockModelPedestal.js";
import BlockModelFancyPedestal from "./type/BlockModelFancyPedestal.js";
import BlockModelPlate from "./type/BlockModelPlate.js";
import BlockIce from "./type/BlockIce.js";
import BlockModelStatue from "./type/BlockModelStatue.js";
import BlockTable from "./type/BlockTable.js";
import BlockSimpleSided from "./type/BlockSimpleSided.js";
import BlockLiving from "./type/BlockLiving.js";
import BlockScaffold from "./type/BlockScaffold.js";
import BlockPipe from "./type/BlockPipe.js";
import BlockPump from "./type/BlockPump.js";
import BlockRotator from "./type/BlockRotator.js";
import BlockCable from "./type/BlockCable.js";

export class BlockRegistry {
    static blocks = new Map();
    static blocksByStringId = new Map();
    static sounds = {};
    static tempBlocks = [];

    static create() {
        // Sounds
        Block.sounds.stone = new Sound("stone", 1.0);
        Block.sounds.wood = new Sound("wood", 1.0);
        Block.sounds.gravel = new Sound("gravel", 1.0);
        Block.sounds.dirt = new Sound("dirt", 1.0);
        Block.sounds.grass = new SoundGrass("grass", 1.0);
        Block.sounds.cloth = new Sound("cloth", 1.0);
        Block.sounds.sand = new Sound("sand", 1.0);
        Block.sounds.glass = new SoundGlass("stone", 1.0);

        // Sound Effects
        Block.sounds.explode = new Sound("explode", 1.0);

        // Core Blocks
        //this.register("breakmine:air", "AIR", new Block(0, -1, "Air"));
        this.register("breakmine:stone", "STONE", new BlockStone(1, 0));
        this.register("breakmine:grass", "GRASS", new BlockGrass(2, 1));
        this.register("breakmine:dirt", "DIRT", new BlockDirt(3, 2));
        this.register("breakmine:cobblestone", "COBBLE_STONE", new BlockCobblestone(4, 14));
        this.register("breakmine:oak_wood", "OAK_WOOD", new BlockWood(5, 10, "Oak", false));
        this.register("breakmine:sapling", "SAPLING", new BlockSapling(6, 43));
        this.register("breakmine:bedrock", "BEDROCK", new BlockBedrock(7, 11));
        this.register("breakmine:water", "WATER", new BlockWater(9, 7));
        this.register("breakmine:sand", "SAND", new BlockSand(12, 8));
        this.register("breakmine:gravel", "GRAVEL", new BlockGravel(13, 13));
        this.register("breakmine:oak_log", "OAK_LOG", new BlockLog(17, 4, "Oak"));
        this.register("breakmine:oak_leaves", "OAK_LEAVES", new BlockLeave(18, 6, "Oak"));
        this.register("breakmine:sponge", "SPONGE", new BlockSponge(19, 16));
        this.register("breakmine:glass", "GLASS", new BlockGlass(20, 12));

        // Wool
        this.register("breakmine:wool_red", "WOOL_RED", new BlockWool(21, 27));
        this.register("breakmine:wool_orange", "WOOL_ORANGE", new BlockWool(22, 28));
        this.register("breakmine:wool_yellow", "WOOL_YELLOW", new BlockWool(23, 29));
        this.register("breakmine:wool_lime", "WOOL_LIME", new BlockWool(24, 30));
        this.register("breakmine:wool_green", "WOOL_GREEN", new BlockWool(25, 31));
        this.register("breakmine:wool_cyan", "WOOL_CYAN", new BlockWool(26, 32));
        this.register("breakmine:wool_lightblue", "WOOL_LIGHTBLUE", new BlockWool(27, 33));
        this.register("breakmine:wool_blue", "WOOL_BLUE", new BlockWool(28, 34));
        this.register("breakmine:wool_purple", "WOOL_PURPLE", new BlockWool(29, 35));
        this.register("breakmine:wool_magenta", "WOOL_MAGENTA", new BlockWool(30, 36));
        this.register("breakmine:wool_pink", "WOOL_PINK", new BlockWool(31, 37));
        this.register("breakmine:wool_white", "WOOL_WHITE", new BlockWool(32, 38));
        this.register("breakmine:wool_lightgray", "WOOL_LIGHTGRAY", new BlockWool(33, 39));
        this.register("breakmine:wool_gray", "WOOL_GRAY", new BlockWool(34, 40));
        this.register("breakmine:wool_black", "WOOL_BLACK", new BlockWool(35, 41));
        this.register("breakmine:wool_brown", "WOOL_BROWN", new BlockWool(36, 42));

        // Nature
        this.register("breakmine:dandelion", "DANDELION", new BlockDandelion(37, 44));
        this.register("breakmine:poppy", "POPPY", new BlockPoppy(38, 45));
        this.register("breakmine:brown_mushroom", "BROWN_MUSHROOM", new BlockBrownMushroom(39, 46));
        this.register("breakmine:red_mushroom", "RED_MUSHROOM", new BlockRedMushroom(40, 47));

        // Materials & Utility
        this.register("breakmine:gold_block", "GOLD_BLOCK", new BlockGold(41, 18));
        this.register("breakmine:iron_block", "IRON_BLOCK", new BlockIron(42, 19));
        this.register("breakmine:slab", "SLAB", new BlockSlab(44, 14, "Cobblestone"));
        this.register("breakmine:bricks", "BRICKS", new BlockBricks(45, 15));
        this.register("breakmine:tnt", "TNT", new BlockTNT(46, 21));
        this.register("breakmine:bookshelf", "BOOKSHELF", new BlockBookshelf(47, 17));
        this.register("breakmine:mossy_cobblestone", "MOSSY_COBBLE_STONE", new BlockMossyCobblestone(48, 23));
        this.register("breakmine:obsidian", "OBSIDIAN", new BlockObsidian(49, 24));
        this.register("breakmine:torch", "TORCH", new BlockTorch(50, 9, [255, 255, 255], "White"));
        this.register("breakmine:crafting_table", "CRAFTING_TABLE", new BlockCraftingTable(51, 49));
        this.register("breakmine:lava", "LAVA", new BlockLava(52, 51));
        
        // Technical/Redstone
        this.register("breakmine:wire", "WIRE", new BlockWire(53, 52));
        this.register("breakmine:lever", "LEVER", new BlockLever(54, 55));
        this.register("breakmine:lamp", "LAMP", new BlockLamp(55, 53));
        this.register("breakmine:clay", "CLAY", new BlockClay(56, 73));
        this.register("breakmine:redstone_block", "REDSTONE_BLOCK", new BlockRedstone(57, 60));
        this.register("breakmine:piston", "PISTON", new BlockPiston(58, 60));
        this.register("breakmine:test", "TEST", new BlockTest(59, 23));
        this.register("breakmine:snow", "SNOW", new BlockSnow(60, 61));
        
        // Wood Variations
        this.register("breakmine:oak_fence", "OAK_FENCE", new BlockFence(61, 10, "Oak", 5));
        this.register("breakmine:spruce_fence", "SPRUCE_FENCE", new BlockFence(62, 65, "Spruce", 66));
        this.register("breakmine:birch_fence", "BIRCH_FENCE", new BlockFence(63, 64, "Birch", 65));
        this.register("breakmine:birch_wood", "BIRCH_WOOD", new BlockWood(65, 64, "Birch"));
        this.register("breakmine:spruce_wood", "SPRUCE_WOOD", new BlockWood(66, 65, "Spruce"));
        
        this.register("breakmine:pressure_plate", "PRESSURE_PLATE", new BlockPressurePlate(67, 0));
        this.register("breakmine:sticky_piston", "STICKY_PISTON", new BlockStickyPiston(68, 60));
        this.register("breakmine:solar_panel", "SOLAR_PANEL", new BlockLightDetector(69, 12));
        this.register("breakmine:nuke", "NUKE", new BlockTNT(70, 76, "Nuke"));
        this.register("breakmine:birch_log", "BIRCH_LOG", new BlockLog(71, 66, "Birch"));
        this.register("breakmine:spruce_log", "SPRUCE_LOG", new BlockLog(72, 68, "Spruce"));
        this.register("breakmine:birch_leaves", "BIRCH_LEAVES", new BlockLeave(73, 6, "Birch"));
        this.register("breakmine:spruce_leaves", "SPRUCE_LEAVES", new BlockLeave(74, 71, "Spruce"));
        
        // Items & Tools
        this.register("breakmine:rope", "ROPE", new ItemWire(77, 24, undefined, "Rope"));
        this.register("breakmine:shaft", "SHAFT", new BlockShaft(78, 14));

        // Colored Torches
        this.register("breakmine:red_torch", "RED_TORCH", new BlockTorch(79, 9, [255, 0, 0], "Red"));
        this.register("breakmine:green_torch", "GREEN_TORCH", new BlockTorch(80, 9, [0, 255, 0], "Green"));
        this.register("breakmine:blue_torch", "BLUE_TORCH", new BlockTorch(81, 9, [0, 0, 255], "Blue"));
        this.register("breakmine:yellow_torch", "YELLOW_TORCH", new BlockTorch(82, 9, [255, 255, 0], "Yellow"));
        this.register("breakmine:cyan_torch", "CYAN_TORCH", new BlockTorch(83, 9, [0, 255, 255], "Cyan"));
        this.register("breakmine:orange_torch", "ORANGE_TORCH", new BlockTorch(84, 9, [255, 165, 0], "Orange"));
        this.register("breakmine:purple_torch", "PURPLE_TORCH", new BlockTorch(85, 9, [128, 0, 128], "Purple"));

        this.register("breakmine:liquid", "LIQUID", new BlockLiquid(86, 10));
        this.register("breakmine:barrier", "BARRIER", new BlockBarrier(87, 100));

        // Items
        this.register("breakmine:diamond", "DIAMOND", new Item(89, 88, null, 'Diamond'));
        this.register("breakmine:iron_ingot", "IRON", new Item(90, 90, null, 'Iron Ingot'));
        this.register("breakmine:gold_ingot", "GOLD", new Item(91, 89, null, 'Gold Ingot'));
        this.register("breakmine:quartz", "QUARTZ", new Item(92, 91, null, 'Quartz'));
        this.register("breakmine:stick", "STICK", new Item(93, 93, null, 'Stick'));

        // Ores
        this.register("breakmine:iron_ore", "IRON_ORE", new BlockOre(94, 87, 'Iron'));
        this.register("breakmine:gold_ore", "GOLD_ORE", new BlockOre(95, 86, 'Gold'));
        this.register("breakmine:diamond_ore", "DIAMOND_ORE", new BlockOre(96, 84, 'Diamond'));
        this.register("breakmine:diamond_block", "DIAMOND_BLOCK", new BlockDiamond(97, 85));
        this.register("breakmine:netherack", "NETHERACK", new BlockNetherack(98, 83));
        
        // Models & Deco
        this.register("breakmine:oak_pedestal", "OAK_PEDESTAL", new BlockModelPedestal(100, 10));
        
        // Ghost Blocks
        this.register("breakmine:ghost_grass", "GHOST_GRASS", new BlockGrass(101, 1, true));
        this.register("breakmine:ghost_dirt", "GHOST_DIRT", new BlockDirt(102, 2, true));
        this.register("breakmine:ghost_cobblestone", "GHOST_COBBLE_STONE", new BlockCobblestone(103, 14, true));
        this.register("breakmine:ghost_oak_wood", "GHOST_OAK_WOOD", new BlockWood(104, 10, "Oak", true));
        
        this.register("breakmine:oak_fancy_pedestal", "OAK_FANCY_PEDESTAL", new BlockModelFancyPedestal(105, 10));
        this.register("breakmine:plate", "PLATE", new BlockModelPlate(106, 61));
        this.register("breakmine:ice", "ICE", new BlockIce(107, 100));

        // Statues
        this.register("breakmine:statue_clay", "PLAYER_STATUE_CLAY", new BlockModelStatue(108, 73, "Clay"));
        this.register("breakmine:statue_gold", "PLAYER_STATUE_GOLD", new BlockModelStatue(109, 18, "Gold"));
        this.register("breakmine:statue_iron", "PLAYER_STATUE_IRON", new BlockModelStatue(110, 19, "Iron"));
        this.register("breakmine:statue_diamond", "PLAYER_STATUE_DIAMOND", new BlockModelStatue(111, 85, "Diamond"));

        // Tables & Furniture
        this.register("breakmine:oak_table", "OAK_TABLE", new BlockTable(112, 10, "Oak", 5));
        this.register("breakmine:spruce_table", "SPRUCE_TABLE", new BlockTable(113, 65, "Spruce", 66));
        this.register("breakmine:birch_table", "BIRCH_TABLE", new BlockTable(114, 64, "Birch", 65));
        this.register("breakmine:living_block", "LIVING_BLOCK", new BlockLiving(115, 106));
        
        this.register("breakmine:oak_bench", "OAK_BENCH", new BlockChair(116, 10, "Oak", 5));
        this.register("breakmine:spruce_bench", "SPRUCE_BENCH", new BlockChair(117, 65, "Spruce", 66));
        this.register("breakmine:birch_bench", "BIRCH_BENCH", new BlockChair(118, 64, "Birch", 65));

        this.register("breakmine:oak_chair", "OAK_CHAIR", new BlockChair(119, 10, "Oak", 5, true));
        this.register("breakmine:spruce_chair", "SPRUCE_CHAIR", new BlockChair(120, 65, "Spruce", 66, true));
        this.register("breakmine:birch_chair", "BIRCH_CHAIR", new BlockChair(121, 64, "Birch", 65, true));

        this.register("breakmine:super_nuke", "SUPER_NUKE", new BlockTNT(122, 76, "Super Nuke"));

        // More Slabs
        this.register("breakmine:oak_slab", "OAK_SLAB", new BlockSlab(123, 10, "Oak"));
        this.register("breakmine:birch_slab", "BIRCH_SLAB", new BlockSlab(124, 64, "Birch"));
        this.register("breakmine:spruce_slab", "SPRUCE_SLAB", new BlockSlab(125, 65, "Spruce"));
        this.register("breakmine:dirt_slab", "DIRT_SLAB", new BlockSlab(126, 2, "Dirt"));

        this.register("breakmine:cheese", "CHEESE", new BlockSimple(127, 102, "Cheese", 3));
        this.register("breakmine:uranium", "URANIUM", new BlockSimple(128, 103, "Uranium", 10));
        this.register("breakmine:brick_slab", "BRICK_SLAB", new BlockSlab(129, 15, "Brick"));

        // Food
        this.register("breakmine:toast", "TOAST", new BlockSimpleSided(130, 1, "Toast", 107, 105, 109));
        this.register("breakmine:bread", "BREAD", new BlockSimpleSided(131, 1, "Bread", 104, 106, 108));

        this.register("breakmine:portal_gun", "PORTAL_GUN", new ItemPortalGun(132, 2, null, "Portal Gun"));
        this.register("breakmine:scaffold_dirt", "SCAFFOLD_DIRT", new BlockScaffold(133, 2));
        
        this.register("breakmine:iron_pickaxe", "IRON_PICKAXE", new Item(138, 74, new Pickaxe('iron'), "Iron Pickaxe"));
    }

    static addNew(blockClass, registryName, isTemp) {
        if (isTemp) {
            BlockRegistry.tempBlocks.push(registryName);
        }
        BlockRegistry[registryName] = blockClass;
    }

    static clearTemp() {
        BlockRegistry.tempBlocks.forEach(blockName => {
            delete BlockRegistry[blockName];
        });
        BlockRegistry.tempBlocks = [];
    }

    static register(namespacedId, varName, blockInstance) {
        const id = blockInstance.id;
        this.blocks.set(id, blockInstance);
        const lowerId = namespacedId.toLowerCase();
        this.blocksByStringId.set(lowerId, blockInstance);
        
        this[`BREAKMINE_${varName}`] = blockInstance;
        this[varName] = blockInstance;

        const shorthand = namespacedId.split(':')[1];
        if (shorthand && !this.blocksByStringId.has(shorthand)) {
            this.blocksByStringId.set(shorthand.toLowerCase(), blockInstance);
        }
        return blockInstance;
    }

    static getBlockByName(name) {
        if (typeof name !== 'string') return null;
        return this.blocksByStringId.get(name.toLowerCase()) || null;
    }

    static getById(id) {
        return this.blocks.get(id) || null;
    }

    static getAllBlocks() {
        return Array.from(this.blocks.values());
    }
}