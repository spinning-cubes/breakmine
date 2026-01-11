import Command from "../Command.js";

export default class GamemodeCommand extends Command {

    constructor() {
        super("gamemode", "<mode>", "Set gamemode of player")
    }

    execute(minecraft, args) {
        if (args.length !== 1) {
            return false;
        }

        if (['0', '1'].includes(args[0].toString())) {
            minecraft.player.creative = args[0] >= 1;
            let mode = args[0].toString() === '1' ? 'creative' : 'survival';
            minecraft.addMessageToChat("Set gamemode of player " + minecraft.player.username + " to " + mode);
        } else if (['survival', 'creative'].includes(args[0].toString())) {
            minecraft.player.creative = args[0] === 'creative';
            minecraft.addMessageToChat("Set gamemode of player " + minecraft.player.username + " to " + args[0].toString());
        } else {
            minecraft.addMessageToChat("Invalid gamemode '" + args[0].toString() + "'");
        }

        return true;
    }

}
