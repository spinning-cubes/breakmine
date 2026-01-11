export default class GameSettings {

    constructor() {
        this.keyCrouching = 'ShiftLeft';
        this.keySprinting = 'ControlLeft';
        this.keyTogglePerspective = 'KeyI';
        this.keyToggleDebug = 'KeyP'
        this.keyOpenChat = 'KeyT';
        this.keyOpenInventory = 'KeyE';
        this.keyPlayerList = 'Tab';
        this.keyDropItem = 'KeyQ';

        this.session = null;

        this.thirdPersonView = 0;
        this.fov = 70;
        this.viewBobbing = true;
        this.ambientOcclusion = true;
        this.sensitivity = 100;
        this.viewDistance = 4;
        this.debugOverlay = false;
        this.serverAddress = '';
        this.proxy = '';

        this.publicServerAddress = '127.0.0.1';
        this.publicProxy = '147.185.221.29:62017';

        this.token = ''; // TODO: Make more secure
        this.username = '';

        this.particles = true;

        this.shaders = false;
        this.noFrustum = true;
        this.shadowType = 0;
        this.brightness = 30;

        this.logarithmicDepthBuffer = true; // Intel fix

        this.antialias = true;
        this.powerPreference = true; //high-performance, low-power
        this.pixelRatio = window.devicePixelRatio;
    }

    load() {
        for (let prop in this) {
            let nameEQ = prop + "=";
            let ca = document.cookie.split(';');
            for (let i = 0; i < ca.length; i++) {
                let c = ca[i];
                while (c.charAt(0) === ' ') c = c.substring(1, c.length);
                if (c.indexOf(nameEQ) === 0) {
                    let value = c.substring(nameEQ.length, c.length);
                    if (value.match(/^[0-9]+$/)) {
                        value = parseInt(value);
                    }
                    if (value === 'true') {
                        value = true;
                    }
                    if (value === 'false') {
                        value = false;
                    }
                    if (value === 'null') {
                        value = null;
                    }
                    this[prop] = value;
                }
            }
        }
    }

    save() {
        for (let prop in this) {
            document.cookie = prop + "=" + this[prop] + "; path=/; expires=Fri, 31 Dec 9999 23:59:59 GMT";
        }
    }

}
