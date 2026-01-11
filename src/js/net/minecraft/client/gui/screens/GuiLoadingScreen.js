import GuiScreen from "../GuiScreen.js";

export default class GuiLoadingScreen extends GuiScreen {

    constructor() {
        super();
        this.ticks = 40;
        this.splash = '';
        this.splash2 = '';
    }

    init() {
        super.init();
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Render dirt background
        this.drawBackground(stack, this.textureBackground, this.width, this.height);

        const title = this.minecraft.isSingleplayer() ? `Building terrain...`: `Downloading terrain...`;

        // Render title
        this.drawCenteredString(stack, title, this.width / 2, this.height / 2 - 20);

        // Render splash
        this.drawCenteredString(stack, this.splash, this.width / 2, this.height / 2 + 40);
        this.drawCenteredString(stack, this.splash2, this.width / 2, this.height / 2 + 49);

        let progressWidth = 100;
        let progressHeight = 2;

        // Render background of progress
        this.drawRect(
            stack,
            this.width / 2 - progressWidth / 2,
            this.height / 2 - progressHeight / 2,
            this.width / 2 + progressWidth / 2,
            this.height / 2 + progressHeight / 2,
            '#808080',
        );

        // Render progress
        this.drawRect(
            stack,
            this.width / 2 - progressWidth / 2,
            this.height / 2 - progressHeight / 2,
            this.width / 2 - progressWidth / 2 + progressWidth * this.progress,
            this.height / 2 + progressHeight / 2,
            '#80ff80',
        );

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    updateScreen() {
        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            button.onTick();
        }
        this.ticks += 1;
        if (this.ticks >= 20) {
            this.ticks = 0;
            this.updateSplash();
        }
    }

    updateSplash() {
        const splashes = [
            'Drop items with the "Q" key!',
            'Nukes explode in a 240 block radius.',
            'Explosives can be activiated with energy.',
            'Sand and gravel can fall.',
            ':)',
            'Breakmine started as a joke.',
            'You can X-Ray with two-block tall structures.',
            'Did you know that there are dungeons?',
            'Dungeons are called UndergroundHouse in the code.',
            'Made by Kai!',
            'Breakmine also runs on Windows and Linux as a app.',
            'Applebot!',
            'You can download Breakmine and load it faster',
            'Multiplayer works!',
            'Have you made an account yet?',
            'Who let the dogs out?',
            'Nope, not today!',
            'The original Breakmine was made originally in 2024 in 2 hours.',
            'The original Breakmine had only one block: dirt.',
            'Breakmine used to be called Google Classroom.',
        ];
        this.splash = splashes[Math.floor(Math.random() * splashes.length)];
        if (this.splash === 'You can download Breakmine and load it faster') {
            this.splash2 = 'than from our servers, but mods will not work.'
        } else {
            this.splash2 = '';
        }
    }

    setTitle(title) {
        this.title = title;
    }

    setProgress(progress) {
        if (progress < this.progress || progress > 1) {
            return;
        }
        this.progress = progress;
    }

    keyTyped(key) {
        // Cancel key inputs
    }
}
