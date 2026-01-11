import Command from "../Command.js";

export default class PosCommand extends Command {

    constructor() {
        super("pos", "", "Get player's XYZ")
    }

    execute(minecraft, args) {
        if (args.length !== 0) {
            return false;
        }
        let x = Math.trunc(minecraft.player.getBlockPosX());
        let y = Math.trunc(minecraft.player.getBlockPosY());
        let z = Math.trunc(minecraft.player.getBlockPosZ());
        minecraft.addMessageToChat(`${x}, ${y}, ${z}`);

        return true;
    }

}
