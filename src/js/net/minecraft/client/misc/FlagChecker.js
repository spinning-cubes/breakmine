export default class FlagChecker {
    static hasFlag(flag) {
        return new URLSearchParams(window.location.search).has(flag);
    }
    
    static getFlag(flag) {
        return new URLSearchParams(window.location.search).get(flag);
    }

    static isFlagOn(flag) {
        return FlagChecker.getFlag(flag) === 'y';
    }
    
    static isFlagOff(flag) {
        return !FlagChecker.isFlagOn(flag);
    }
    
    static getFlagWithDefault(flag, defaultValue) {
        return FlagChecker.hasFlag(flag) ? FlagChecker.getFlag(flag) : defaultValue;
    }

    constructor() {}
}