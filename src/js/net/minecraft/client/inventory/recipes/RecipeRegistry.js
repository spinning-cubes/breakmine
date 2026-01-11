import Recipe from "./Recipe.js";

export default class RecipeRegistry {
    constructor() {
        this.recipes = [];
    }

    create() {
        // REGULAR RECIPES
        this.recipes.push(new Recipe([17, 0, 0, 0, 0, 0, 0, 0, 0], 5, 4)); //wood->plank(x4)
        this.recipes.push(new Recipe([5, 5, 0, 5, 5, 0, 0, 0, 0], 51, 1, false, false)); //plank(x4)->crafting table
        this.recipes.push(new Recipe([4, 0, 0, 0, 0, 0, 0, 0, 0], 1, 1)); //cobblestone->stone
        this.recipes.push(new Recipe([1, 0, 0, 0, 0, 0, 0, 0, 0], 4, 1)); //stone->cobblestone
        this.recipes.push(new Recipe([
            90, 90, 90, 
            0, 93, 0, 
            0, 93, 0], -1, 1)); //iron pickaxe
        this.recipes.push(new Recipe([94, 0, 0, 0, 0, 0, 0, 0, 0], 90, 4, false)); //iron_ore->iron
        this.recipes.push(new Recipe([95, 0, 0, 0, 0, 0, 0, 0, 0], 91, 2, false)); //gold_ore->gold
        this.recipes.push(new Recipe([96, 0, 0, 0, 0, 0, 0, 0, 0], 89, 1, false)); //diamond_ore->diamond
        this.recipes.push(new Recipe([5, 0, 0, 5, 0, 0, 0, 0, 0], 93, 4)); //stick-1

        // TINY RECIPES
        this.recipes.push(new Recipe([17, 0, 0, 0], 5, 4, true)); //wood->plank(x4)
        this.recipes.push(new Recipe([5, 5, 5, 5], 51, 1, true)); //plank(x4)->crafting table
        this.recipes.push(new Recipe([5, 0, 5, 0], 93, 4)); //stick-1
        this.recipes.push(new Recipe([0, 5, 0, 5], 93, 4)); //stick-2
        this.recipes.push(new Recipe([94, 0, 0, 0], 90, 4, true)); //iron_ore->iron
        this.recipes.push(new Recipe([95, 0, 0, 0], 91, 2, true)); //gold_ore->gold
        this.recipes.push(new Recipe([96, 0, 0, 0], 89, 1, true)); //diamond_ore->diamond

        console.log('recipes added');
    }
}