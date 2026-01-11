import Command from "../Command.js";
import {BlockRegistry} from "../../world/block/BlockRegistry.js";

export default class GiveCommand extends Command {

    constructor() {
        super("give", "<block> <amount?>", "Give yourself a block")
    }

    execute(minecraft, args) {
        if (!(args.length === 1 || args.length === 2)) {
            return false;
        }

        //BlockRegistry.create();
        let typeId = BlockRegistry.getBlockByName(args[0]);
        
        if (!typeId) {
            return false;
        }

        if (args[0].toUpperCase() === "AIR") {
            return false;
        }

        let slotIndex = 0;

        while (minecraft.player.inventory.getItemInSlot(slotIndex) !== 0 && minecraft.player.inventory.getItemInSlot(slotIndex) !== typeId.getId()) {
            if (slotIndex > 35) {
                break;
            }
            slotIndex++;
        }

        minecraft.player.inventory.setItem(slotIndex, typeId.getId());
        let prevAmount = minecraft.player.inventory.getItemDataInSlot(slotIndex)['stack_num'] ?? 1;
        let newAmount = args[1] ?? 1;
        minecraft.player.inventory.setItemDataInSlot(slotIndex, {'stack_num': (prevAmount - 1) + newAmount});

        return true;
    }

}
