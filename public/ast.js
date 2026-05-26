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

function findMainOperator(expr) {

    let minPriority = 100;
    let index = -1;
    let bracket = 0;

    // RIGHT TO LEFT parsing
    for (let i = expr.length - 1; i >= 0; i--) {

        let ch = expr[i];

        if (ch === ")") bracket++;
        else if (ch === "(") bracket--;

        if (bracket === 0) {

            let priority = -1;

            if (ch === "+" || ch === "-")
                priority = 1;

            else if (ch === "*" || ch === "/")
                priority = 2;

            if (
                priority !== -1 &&
                priority <= minPriority
            ) {
                minPriority = priority;
                index = i;
            }
        }
    }

    return index;
}

function buildAST(expr) {

    // REMOVE ALL EXTRA SPACES
    expr = expr.replace(/\s+/g, '');

    // REMOVE VALID OUTER BRACKETS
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

        expr = expr.slice(1, -1);
    }

    let minPriority = 100;
    let index = -1;
    let bracket = 0;

    // RIGHT TO LEFT
    for (let i = expr.length - 1; i >= 0; i--) {

        let ch = expr[i];

        if (ch === ')') bracket++;
        else if (ch === '(') bracket--;

        if (bracket === 0) {

            let priority = -1;

            if (ch === '+' || ch === '-')
                priority = 1;

            else if (
                ch === '*' ||
                ch === '/'
            )
                priority = 2;

            if (
                priority !== -1 &&
                priority <= minPriority
            ) {
                minPriority = priority;
                index = i;
            }
        }
    }

    // LEAF NODE
    if (index === -1) {

        return {
            value: expr
        };
    }

    return {

        value: expr[index],

        left: buildAST(
            expr.substring(0, index)
        ),

        right: buildAST(
            expr.substring(index + 1)
        )
    };
}

// CREATE HTML TREE
function createTreeHTML(node) {

    if (!node) return "";

    let html = `
        <li>
            <div>${node.value}</div>
    `;

    if (node.left || node.right) {

        html += "<ul>";

        if (node.left)
            html += createTreeHTML(node.left);

        if (node.right)
            html += createTreeHTML(node.right);

        html += "</ul>";
    }

    html += "</li>";

    return html;
}

// GENERATE AST
function generateAST() {

    const input =
        document.getElementById("input").value;

    const lines = input.split("\n");

    let finalHTML = "";
    let processed = new Set();

    for (let line of lines) {

        if (!line.includes("="))
            continue;

        const rhs =
            line.split("=")[1].trim();

        if (processed.has(rhs)) {
    continue;
}

processed.add(rhs);

const tree = buildAST(rhs);

        finalHTML += `
            <div style="
                margin-bottom:60px;
            ">

                <h3 style="
                    color:white;
                    margin-bottom:20px;
                ">
                    Expression: ${rhs}
                </h3>

                <div class="tree">
                    <ul>
                        ${createTreeHTML(tree)}
                    </ul>
                </div>

            </div>
        `;
    }

    document.getElementById("astContainer")
        .innerHTML = finalHTML;
}