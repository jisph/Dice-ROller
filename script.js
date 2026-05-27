const form = document.getElementById("roller-form");
const diceCountInput = document.getElementById("dice-count");
const rollButton = document.getElementById("roll-btn");
const diceResults = document.getElementById("dice-results");
const totalResult = document.getElementById("total-result");
const historyList = document.getElementById("roll-history");
const clearHistoryButton = document.getElementById("clear-history");

const pipMap = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9],
};

let history = [];

form.addEventListener("submit", (event) => {
    event.preventDefault();
    rollDice();
});

clearHistoryButton.addEventListener("click", () => {
    history = [];
    renderHistory();
});

diceCountInput.addEventListener("input", () => {
    diceCountInput.value = clampNumber(diceCountInput.value, 1, 24);
});

function rollDice() {
    const sides = Number(document.querySelector("input[name='diceType']:checked").value);
    const count = Number(clampNumber(diceCountInput.value, 1, 24));

    rollButton.classList.add("is-rolling");
    rollButton.textContent = "Rolling...";
    diceResults.innerHTML = "";
    totalResult.textContent = "--";

    const rolls = Array.from({ length: count }, () => randomInt(1, sides));
    const total = sum(rolls);

    window.setTimeout(() => {
        rolls.forEach((value, rollIndex) => {
            const die = createDie(value, sides);
            die.style.animationDelay = `${rollIndex * 44}ms`;
            diceResults.appendChild(die);
        });

        totalResult.textContent = total;
        rollButton.classList.remove("is-rolling");
        rollButton.textContent = "Roll Dice";

        addHistory({
            total,
            sides,
            count,
            rolls,
        });
    }, 260);
}

function createDie(value, sides) {
    const die = document.createElement("div");
    die.className = "die";
    die.setAttribute("aria-label", `${value} on a d${sides}`);

    if (sides === 6 && value <= 6) {
        const grid = document.createElement("span");
        grid.className = "pip-grid";
        for (let index = 1; index <= 9; index += 1) {
            const cell = document.createElement("span");
            if (pipMap[value].includes(index)) {
                cell.className = "pip";
            }
            grid.appendChild(cell);
        }
        die.appendChild(grid);
    } else {
        die.textContent = value;
    }

    return die;
}

function addHistory(entry) {
    history.unshift(entry);
    history = history.slice(0, 8);
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-history";
        empty.textContent = "Your rolls will appear here.";
        historyList.appendChild(empty);
        return;
    }

    history.forEach((entry) => {
        const item = document.createElement("li");

        item.innerHTML = `
            <div class="history-total">
                <span>${entry.count}d${entry.sides}</span>
                <strong>${entry.total}</strong>
            </div>
            <div class="history-meta">Rolls: ${entry.rolls.join(", ")}</div>
        `;
        historyList.appendChild(item);
    });
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sum(values) {
    return values.reduce((total, value) => total + value, 0);
}

function clampNumber(value, min, max) {
    const number = Number(value);
    if (Number.isNaN(number)) return min;
    return Math.min(Math.max(number, min), max);
}
