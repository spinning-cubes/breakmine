import Command from "../Command.js";
import FallingBlockEntity from "../../entity/FallingBlockEntity.js";
import ItemEntity from "../../entity/ItemEntity.js";
import CreeperEntity from "../../entity/CreeperEntity.js";
import MuttMuttEntity from "../../entity/MuttMuttEntity.js";
import MuttMuttBuilderEntity from "../../entity/MuttMuttBuilderEntity.js";
import MuttMuttMinerEntity from "../../entity/MuttMuttMinerEntity.js";
import MuttMuttMoverEntity from "../../entity/MuttMuttMoverEntity.js";
import PigEntity from "../../entity/PigEntity.js";
import SheepEntity from "../../entity/SheepEntity.js";
import BlockEntity from "../../entity/BlockEntity.js";

export default class SummonCommand extends Command {

    constructor() {
        super("summon", "<x> <y> <z> <entity>", "Summon entity at position")
    }

    execute(minecraft, args) {
        if (args.length !== 4) {
            return false;
        }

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

        const entitiesToPick = {
            "falling_gravel": new FallingBlockEntity(minecraft, minecraft.world, 13, x, y, z),
            "falling_sand": new FallingBlockEntity(minecraft, minecraft.world, 12, x, y, z),
            "item": new ItemEntity(minecraft, minecraft.world, 58, x, y, z),
            "creeper": new CreeperEntity(minecraft, minecraft.world, 463, x, y, z),
            "mutt": new MuttMuttEntity(minecraft, minecraft.world, 463, x, y, z),
            "buildmutt": new MuttMuttBuilderEntity(minecraft, minecraft.world, 463, x, y, z),
            "minermutt": new MuttMuttMinerEntity(minecraft, minecraft.world, 463, x, y, z),
            "movemutt": new MuttMuttMoverEntity(minecraft, minecraft.world, 463, x, y, z),
            "pig": new PigEntity(minecraft, minecraft.world, 463, x, y, z),
            "sheep": new SheepEntity(minecraft, minecraft.world, 463, x, y, z),
            "block": new BlockEntity(minecraft, minecraft.world, 1, x, y, z),
        };

        if (entitiesToPick[args[3]] !== undefined) {
            minecraft.world.addEntity(entitiesToPick[args[3]]);
            minecraft.addMessageToChat("Summoned " + args[3] + " at " + x + " " + y + " " + z);
        } else {
            minecraft.addMessageToChat("There is no entity named " + args[3]);
        }

        return true;
    }

}
