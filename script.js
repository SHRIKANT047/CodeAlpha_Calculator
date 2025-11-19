const themeSwitcher = document.getElementById('theme-switcher');
const htmlRoot = document.getElementById('html-root');
const themeIconMoon = document.getElementById('theme-icon-moon');
const themeIconSun = document.getElementById('theme-icon-sun');

themeSwitcher.addEventListener('click', () => {
    htmlRoot.classList.toggle('dark');

    const isDarkMode = htmlRoot.classList.contains('dark');
    if (isDarkMode) {
        themeIconMoon.style.display = 'none';
        themeIconSun.style.display = 'block';
    } else {
        themeIconMoon.style.display = 'block';
        themeIconSun.style.display = 'none';
    }
});

const displayCurrent = document.getElementById('current-operand');
const displayPrevious = document.getElementById('previous-operand');
const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const equalsButton = document.querySelector('[data-equals]');
const allClearButton = document.querySelector('[data-all-clear]');
const signButton = document.querySelector('[data-sign]');
const percentButton = document.querySelector('[data-percent]');
const decimalButton = document.querySelector('[data-decimal]');

let currentOperand = '0';
let previousOperand = '';
let operation = null;
let overwriteMode = false;

function updateDisplay() {
    displayCurrent.innerText = formatDisplayNumber(currentOperand);
    if (operation != null) {
        displayPrevious.innerText = `${formatDisplayNumber(previousOperand)} ${operation === '*' ? '×' : operation === '/' ? '÷' : operation}`;
    } else {
        displayPrevious.innerText = '';
    }
}

function formatDisplayNumber(numberString) {
    if (numberString === 'Error') return 'Error';
    if (numberString === '' || numberString === '-') return numberString;

    const [integerPart, decimalPart] = numberString.split('.');
    let formattedInteger;
    try {
        formattedInteger = parseFloat(integerPart).toLocaleString('en-US', {
            maximumFractionDigits: 0 
        });
    } catch {
        formattedInteger = '';
    }

    if (decimalPart == null) {
        return formattedInteger;
    } else {
        return `${formattedInteger}.${decimalPart}`;
    }
}

function appendNumber(number) {
    if (currentOperand === 'Error') currentOperand = '0';
    if (currentOperand === '0' || overwriteMode) {
        currentOperand = number;
        overwriteMode = false;
    } else {
        if (currentOperand.length >= 15) return;
        currentOperand += number;
    }
}

function chooseOperation(op) {
    if (currentOperand === 'Error') clear();
    if (currentOperand === '' && previousOperand === '') return;
    
    if (previousOperand !== '') {
        calculate();
    }

    operation = op;
    previousOperand = currentOperand;
    currentOperand = '';
}

function calculate() {
    let result;
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);

    if (isNaN(prev) || isNaN(current)) return;

    switch (operation) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            if (current === 0) {
                result = 'Error';
            } else {
                result = prev / current;
            }
            break;
        default:
            return;
    }

    if (result === 'Error') {
        currentOperand = 'Error';
    } else {
        result = Math.round(result * 1000000000) / 1000000000;
        currentOperand = result.toString();
    }
    
    operation = null;
    previousOperand = '';
    overwriteMode = true;
}

function clear() {
    currentOperand = '0';
    previousOperand = '';
    operation = null;
    overwriteMode = false;
}

function changeSign() {
    if (currentOperand === 'Error' || currentOperand === '0' || currentOperand === '') return;
    currentOperand = (parseFloat(currentOperand) * -1).toString();
}

function getPercent() {
    if (currentOperand === 'Error' || currentOperand === '') return;
    currentOperand = (parseFloat(currentOperand) / 100).toString();
    overwriteMode = true;
}

numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        appendNumber(button.innerText);
        updateDisplay();
    });
});

operatorButtons.forEach(button => {
    button.addEventListener('click', () => {
        chooseOperation(button.dataset.operator);
        updateDisplay();
    });
});

equalsButton.addEventListener('click', () => {
    calculate();
    updateDisplay();
});

allClearButton.addEventListener('click', () => {
    clear();
    updateDisplay();
});

decimalButton.addEventListener('click', () => {
    appendDecimal();
    updateDisplay();
});

signButton.addEventListener('click', () => {
    changeSign();
    updateDisplay();
});

percentButton.addEventListener('click', () => {
    getPercent();
    updateDisplay();
});

window.addEventListener('keydown', handleKeyboardInput);

function handleKeyboardInput(e) {
    const key = e.key;

    if (key >= '0' && key <= '9') {
        appendNumber(key);
        updateDisplay();
    } else if (key === '.') {
        appendDecimal();
        updateDisplay();
    } else if (key === '=' || key === 'Enter') {
        e.preventDefault();
        calculate();
        updateDisplay();
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        chooseOperation(key);
        updateDisplay();
    } else if (key === 'Backspace') {
        if (currentOperand === 'Error' || overwriteMode) {
            clear();
        } else {
            currentOperand = currentOperand.slice(0, -1);
            if (currentOperand === '') currentOperand = '0';
        }
        updateDisplay();
    } else if (key === 'Escape') {
        clear();
        updateDisplay();
    } else if (key === '%') {
        getPercent();
        updateDisplay();
    }
}

updateDisplay();