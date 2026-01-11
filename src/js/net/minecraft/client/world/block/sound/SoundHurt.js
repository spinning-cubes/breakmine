import Sound from "./Sound.js";

export default class SoundHurt extends Sound {

    constructor(name, pitch) {
        super(name, pitch);
    }

    getBreakSound() {
        return "random.hurt";
    }

}
