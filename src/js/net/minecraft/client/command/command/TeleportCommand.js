import Command from "../Command.js";

export default class TeleportCommand extends Command {

    constructor() {
        super("tp", "<x> <y> <z>", "Teleport to a position")
    }

    execute(minecraft, args) {
        if (args.length !== 3) {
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

        minecraft.player.setPosition(x, y, z);
        minecraft.addMessageToChat("Teleported to " + x + " " + y + " " + z);

        return true;
    }

}
