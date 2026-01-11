import Command from "../Command.js";
import FontRenderer from "../../render/gui/FontRenderer.js";

export default class HelpCommand extends Command {

    constructor() {
        super("help", "", "Displays a list of commands")
    }

    execute(minecraft, args) {
        minecraft.addMessageToChat("§2--- Showing help page ---");
        minecraft.commandHandler.commands.forEach(command => {
            minecraft.addMessageToChat("§b/" + command.command + "§r: §7" + command.usage + " - " + command.description);
        });
        return true;
    }

}
