export default class StickyKeysEasterEgg {
    constructor(minecraft) {
        this.minecraft = minecraft;
    }

    init() {
        let shiftPressCount = 0;
        let lastShiftPressTime = 0;
        document.addEventListener('keydown', (event) => {
        if (event.key === 'Shift') {
            const currentTime = new Date().getTime();

            if (currentTime - lastShiftPressTime < 500) {
                shiftPressCount++;
            } else {
                shiftPressCount = 1;
            }

            lastShiftPressTime = currentTime;

            const tab = '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;';

            if (shiftPressCount >= 5) {
                this.minecraft.reportError(`Do you want to turn on Sticky Keys?<br>
${tab}Sticky Keys lets you use the SHIFT, CTRL, ALT, or Super keys by pressing<br>
${tab}one key at a time. The keyboard shortcut to turn on Sticky Keys is to press the<br>
${tab}SHIFT key 5 times.<br><br>
<span style="float: right;">
<button>Yes</button> <button>No</button>
</span>`, "Sticky Keys");
                shiftPressCount = 0;
            }
        }
        }); 
    }
}