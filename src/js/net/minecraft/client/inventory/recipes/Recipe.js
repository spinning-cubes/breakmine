export default class Recipe {
    constructor(recipe, id, amount = 1, tiny = false, shapeless = true) {
        this.shapeless = shapeless;
        this.key = '';
        this.tiny = tiny;

        this.recipe = recipe;

        this.output = {
            id: id,
            amount: amount
        };

        this.buildKey();
    }

    buildKey() {
        this.recipe.forEach(element => {
            this.key += `${element}_`;
        });
    }

    listAmount(list, item) {
        let num = 0;
        list.forEach(element => {
            if (element === item) {
                num++;
            }
        });
        return num;
    }

    process(key, items) {
        let result = {
            id: 0,
            amount: 1,
            code: 0
        };
        
        if (key === this.key) {
            result.id = this.output.id;
            result.amount = this.output.amount;
            result.code = 1;
        } else if (this.shapeless === true) {
            let match = true; 

            this.recipe.forEach(element => {
                if (this.listAmount(items, element) !== this.listAmount(this.recipe, element)) {
                    match = false;
                }
            });

            if (match) {
                result.id = this.output.id;
                result.amount = this.output.amount;
                result.code = 1;
            }
        }

        return result;
    }
}