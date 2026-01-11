import Command from "../Command.js";
import Minecraft from "../../Minecraft.js";

export default class VersionCommand extends Command {

    constructor() {
        super("version", "", "Displays game version")
    }

    execute(minecraft, args) {
        minecraft.addMessageToChat("Version " + Minecraft.VERSION +  ", protocol " + Minecraft.PROTOCOL_VERSION.toString());
        minecraft.addMessageToChat("Proxy: " + Minecraft.PROXY["url"]);
        return true;
    }

}
