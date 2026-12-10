const mainDisplay = document.getElementById("main-display");
const expressionDisplay = document.getElementById("expression-display");
const angleToggle = document.getElementById("angle-toggle");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let isDegree = true;
let justCalculated = false;

function updateScreen() {
    mainDisplay.value = currentInput;
}

// Toggle between Degrees and Radians
angleToggle.addEventListener("click", () => {
    isDegree = !isDegree;
    angleToggle.textContent = isDegree ? "DEG" : "RAD";
});

// Handle button clicks
keypad.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const value = btn.dataset.value;
    const action = btn.dataset.action;

    if (value) appendValue(value);
    if (action) handleAction(action);
});

function appendValue(val) {
    if (currentInput === "Error" || (justCalculated && !isOperator(val))) {
        currentInput = "";
    }
    justCalculated = false;

    if (currentInput === "0" && val !== "." && !isOperator(val)) {
        currentInput = val;
    } else {
        currentInput += val;
    }
    updateScreen();
}

function isOperator(char) {
    return ["+", "-", "*", "/", "^", "%"].includes(char);
}

function handleAction(action) {
    switch (action) {
        case "clear":
            currentInput = "0";
            expressionDisplay.textContent = "";
            justCalculated = false;
            break;

        case "backspace":
            if (currentInput === "Error" || currentInput.length === 1) {
                currentInput = "0";
            } else {
                currentInput = currentInput.slice(0, -1);
            }
            break;

        case "sin":
        case "cos":
        case "tan":
        case "log":
        case "ln":
        case "sqrt":
            if (currentInput === "0" || currentInput === "Error" || justCalculated) {
                currentInput = `${action}(`;
            } else {
                currentInput += `${action}(`;
            }
            justCalculated = false;
            break;

        case "square":
            currentInput += "^2";
            justCalculated = false;
            break;

        case "inv":
            currentInput = `1/(${currentInput})`;
            calculateResult();
            return;

        case "negate":
            if (currentInput !== "0" && currentInput !== "Error") {
                currentInput = currentInput.startsWith("-")
                    ? currentInput.slice(1)
                    : "-" + currentInput;
            }
            break;

        case "fact":
            currentInput += "!";
            justCalculated = false;
            break;

        case "calculate":
            calculateResult();
            return;
    }
    updateScreen();
}

function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) return NaN;
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

function sinCalc(x) {
    const rad = isDegree ? (x * Math.PI) / 180 : x;
    return Math.abs(Math.sin(rad)) < 1e-12 ? 0 : Math.sin(rad);
}

function cosCalc(x) {
    const rad = isDegree ? (x * Math.PI) / 180 : x;
    return Math.abs(Math.cos(rad)) < 1e-12 ? 0 : Math.cos(rad);
}

function tanCalc(x) {
    if (isDegree && Math.abs(x % 180) === 90) return NaN;
    const rad = isDegree ? (x * Math.PI) / 180 : x;
    return Math.tan(rad);
}

function calculateResult() {
    try {
        expressionDisplay.textContent = currentInput + " =";

        // Auto-close missing parentheses
        const openParens = (currentInput.match(/\(/g) || []).length;
        const closeParens = (currentInput.match(/\)/g) || []).length;
        let expr = currentInput + ")".repeat(Math.max(0, openParens - closeParens));

        // Convert visual symbols into valid JavaScript Math expressions
        expr = expr
            .replace(/π/g, "Math.PI")
            .replace(/\be\b/g, "Math.E")
            .replace(/\^/g, "**")
            .replace(/(\d+)!/g, "factorial($1)")
            .replace(/sin\(/g, "sinCalc(")
            .replace(/cos\(/g, "cosCalc(")
            .replace(/tan\(/g, "tanCalc(")
            .replace(/log\(/g, "Math.log10(")
            .replace(/ln\(/g, "Math.log(")
            .replace(/sqrt\(/g, "Math.sqrt(")
            .replace(/(\d)(Math\.|sinCalc|cosCalc|tanCalc|sqrt|\()/g, "$1*$2");

        // Safely evaluate the math expression
        const evaluate = new Function("sinCalc", "cosCalc", "tanCalc", "factorial", `return ${expr}`);
        const result = evaluate(sinCalc, cosCalc, tanCalc, factorial);

        if (!Number.isFinite(result) || Number.isNaN(result)) {
            currentInput = "Error";
        } else {
            currentInput = String(Math.round(result * 1e10) / 1e10);
        }
        justCalculated = true;
    } catch {
        currentInput = "Error";
        justCalculated = true;
    }
    updateScreen();
}

// Keyboard support
document.addEventListener("keydown", (e) => {
    if ((e.key >= "0" && e.key <= "9") || ["+", "-", "*", "/", ".", "(", ")", "^", "%"].includes(e.key)) {
        appendValue(e.key);
    } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        calculateResult();
    } else if (e.key === "Backspace") {
        handleAction("backspace");
    } else if (e.key === "Escape") {
        handleAction("clear");
    }
});
