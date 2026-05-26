const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

let tempCount = 1;

function newTemp() {
    return "t" + tempCount++;
}

// SAFE BRACKET REMOVAL
function removeOuterBrackets(expr) {
    expr = expr.trim();

    while (
        expr.startsWith("(") &&
        expr.endsWith(")")
    ) {
        let count = 0;
        let valid = true;

        for (let i = 0; i < expr.length - 1; i++) {
            if (expr[i] === "(") count++;
            else if (expr[i] === ")") count--;

            if (count === 0) {
                valid = false;
                break;
            }
        }

        if (!valid) break;

        expr = expr.slice(1, -1).trim();
    }

    return expr;
}

// CONSTANT FOLDING
function evaluateConstant(left, op, right) {
    left = Number(left);
    right = Number(right);

    switch (op) {
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return right !== 0 ? left / right : null;
    }

    return null;
}

// PARSER
function parseExpression(expr, exprMap, code) {
    expr = removeOuterBrackets(expr);

    let minPriority = 10;
    let index = -1;
    let bracket = 0;

    for (let i = 0; i < expr.length; i++) {
        let ch = expr[i];

        if (ch === '(') bracket++;
        else if (ch === ')') bracket--;

        if (bracket === 0) {
            let priority = -1;

            if (ch === '+' || ch === '-') priority = 1;
            if (ch === '*' || ch === '/') priority = 2;

            if (priority !== -1 && priority <= minPriority) {
                minPriority = priority;
                index = i;
            }
        }
    }

    // BASE CASE
    if (index === -1) {
        return expr;
    }

    let left = parseExpression(expr.slice(0, index), exprMap, code);
    let right = parseExpression(expr.slice(index + 1), exprMap, code);
    let op = expr[index];

    // CONSTANT FOLDING
    if (!isNaN(left) && !isNaN(right)) {
        return evaluateConstant(left, op, right).toString();
    }

    // COMMUTATIVE CHECK
    let key = (op === '+' || op === '*')
        ? [left, right].sort().join(op)
        : left + op + right;

    // COMMON SUBEXPRESSION ELIMINATION
    if (exprMap[key]) {
        return exprMap[key];
    }

    let temp = newTemp();
    exprMap[key] = temp;

    code.push(`${temp} = ${left} ${op} ${right}`);

    return temp;
}

// DEAD CODE ELIMINATION
function removeDeadCode(code) {
    let used = new Set();

    for (let line of code) {
        let parts = line.split('=');

        if (parts.length < 2) continue;

        let rhs = parts[1];

        let matches = rhs.match(/t\d+/g);

        if (matches) {
            matches.forEach(m => used.add(m));
        }
    }

    return code.filter(line => {
        let lhs = line.split('=')[0].trim();

        if (!lhs.startsWith('t')) return true;

        return used.has(lhs) || line.includes('=');
    });
}

// MAIN OPTIMIZER
function optimize(lines) {
    let result = [];
    let exprMap = {};

    tempCount = 1;

    for (let line of lines) {
        line = line.trim();

        if (!line.includes('=')) continue;

        let [lhs, rhs] = line.split('=');

        lhs = lhs.trim();
        rhs = rhs.trim();

        let code = [];

        let finalTemp = parseExpression(rhs, exprMap, code);

        result.push(...code);
        result.push(`${lhs} = ${finalTemp}`);
    }

    // REMOVE DUPLICATES
    result = [...new Set(result)];

    // DEAD CODE ELIMINATION
    result = removeDeadCode(result);

    return result;
}

// API
app.post('/optimize', (req, res) => {
    const { input } = req.body;

    const lines = input.split('\n');

    const output = optimize(lines);

    res.json({
        output: output.join('\n')
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
