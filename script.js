const colorPool = [
    "#e6194b",
    "#3cb44b",
    "#0082c8",
    "#ffe119",
    "#f58231",
    "#911eb4",
    "#46f0f0",
    "#f032e6",
    "#d2f53c",
    "#fabebe"
];

let sequence = [];
let startTime = 0;
let testCount = 0;
let totalTests = 0;
const results = [];

const startBtn = document.getElementById("start-btn");
const numColorsInput = document.getElementById("num-colors");
const displayTimeInput = document.getElementById("display-time");
const numTestsInput = document.getElementById("num-tests");

const colorBoxes = document.getElementById("color-boxes");
const userContainer = document.getElementById("user-container");
const resultsTableBody = document.querySelector("#results-table tbody");
const resultsTable = document.getElementById("results-table");
const resultsTitle = document.getElementById("results-title");

startBtn.addEventListener("click", startTest);

function startTest() {
    totalTests = parseInt(numTestsInput.value);
    testCount = 0;
    results.length = 0;

    document.getElementById("settings").style.display = "none";
    resultsTable.style.display = "none";
    resultsTitle.style.display = "none";

    runNextTest();
}

function runNextTest() {
    if (testCount >= totalTests) {
        showFinalResults();
        return;
    }

    const numColors = parseInt(numColorsInput.value);
    const displayTime = parseInt(displayTimeInput.value) * 1000;

    sequence = [];
    colorBoxes.innerHTML = "";
    userContainer.innerHTML = "";

    for (let i = 0; i < numColors; i++) {
        const selectedColor = colorPool[Math.floor(Math.random() * colorPool.length)];
        sequence.push(selectedColor);
    }

    sequence.forEach(color => {
        const box = document.createElement("div");
        box.className = "color-box";
        box.style.backgroundColor = color;
        box.dataset.color = color; // ✅ HEX değeri saklıyoruz
        colorBoxes.appendChild(box);
    });

    setTimeout(() => {
        colorBoxes.innerHTML = "";
        showUserBoxes();
        startTime = Date.now();
    }, displayTime);
}

function showUserBoxes() {
    const shuffled = [...sequence].sort(() => Math.random() - 0.5);

    const message = document.createElement("div");
    message.className = "message";
    message.textContent = "Doğru sırayı oluşturun";
    userContainer.appendChild(message);

    const container = document.createElement("div");
    container.className = "color-container";

    shuffled.forEach(color => {
        const box = document.createElement("div");
        box.className = "color-box";
        box.style.backgroundColor = color;
        box.dataset.color = color; // ✅ HEX korunuyor
        box.draggable = true;

        box.addEventListener("dragstart", dragStart);
        box.addEventListener("dragover", dragOver);
        box.addEventListener("drop", drop);

        container.appendChild(box);
    });

    userContainer.appendChild(container);

    const submitBtn = document.createElement("button");
    submitBtn.textContent = "Tamam";
    submitBtn.addEventListener("click", checkResult);
    userContainer.appendChild(submitBtn);
}

let dragged = null;

function dragStart(e) {
    dragged = e.target;
}

function dragOver(e) {
    e.preventDefault();
}

function drop(e) {
    e.preventDefault();
    if (e.target.classList.contains("color-box") && e.target !== dragged) {
        const container = e.target.parentNode;
        const nodes = Array.from(container.children);
        const draggedIndex = nodes.indexOf(dragged);
        const targetIndex = nodes.indexOf(e.target);

        if (draggedIndex < targetIndex)
            container.insertBefore(dragged, e.target.nextSibling);
        else
            container.insertBefore(dragged, e.target);
    }
}

function checkResult() {
    const boxes = Array.from(userContainer.querySelectorAll(".color-box"));
    let correct = 0;

    boxes.forEach((box, index) => {
        if (box.dataset.color === sequence[index]) {
            correct++;
        }
    });

    const reactionTime = ((Date.now() - startTime) / 1000).toFixed(2);
    const accuracy = ((correct / sequence.length) * 100).toFixed(2);

    results.push({ correct, accuracy, reactionTime });
    testCount++;

    runNextTest();
}

function showFinalResults() {
    userContainer.innerHTML = "";
    colorBoxes.innerHTML = "";
    resultsTableBody.innerHTML = "";

    let totalCorrect = 0;
    let totalAccuracy = 0;
    let totalTime = 0;

    results.forEach((res, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${res.correct}</td>
            <td>${res.accuracy}%</td>
            <td>${res.reactionTime}</td>
        `;
        resultsTableBody.appendChild(row);

        totalCorrect += res.correct;
        totalAccuracy += parseFloat(res.accuracy);
        totalTime += parseFloat(res.reactionTime);
    });

    const avgRow = document.createElement("tr");
    avgRow.style.fontWeight = "bold";
    avgRow.innerHTML = `
        <td>Ortalama</td>
        <td>${(totalCorrect / results.length).toFixed(2)}</td>
        <td>${(totalAccuracy / results.length).toFixed(2)}%</td>
        <td>${(totalTime / results.length).toFixed(2)}</td>
    `;

    resultsTableBody.appendChild(avgRow);

    resultsTable.style.display = "table";
    resultsTitle.style.display = "block";

    const exitBtn = document.createElement("button");
    exitBtn.textContent = "Sayfadan Çık";
    exitBtn.style.marginTop = "20px";
    exitBtn.onclick = () => location.reload();

    userContainer.appendChild(exitBtn);
}