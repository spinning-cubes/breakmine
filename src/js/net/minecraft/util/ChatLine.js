export default class ChatLine {

    constructor(message, color = 'white') {
        this.message = message;
        this.color = color;
        this.updateCounter = 0;
    }

    getMessage() {
        return this.message;
    }
}
