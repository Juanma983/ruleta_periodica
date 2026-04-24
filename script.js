const tableContainer = document.getElementById('periodic-table');
const btnSpin = document.getElementById('btn-spin');
const modal = document.getElementById('zoom-modal');
const btnReveal = document.getElementById('btn-reveal');
const timeLeftSpan = document.getElementById('time-left');
const inputTiempo = document.getElementById('input-tiempo');
const radioModos = document.querySelectorAll('input[name="app-modo"]'); 

const bigAtomic = document.getElementById('big-atomic');
const bigSymbol = document.getElementById('big-symbol');
const bigName = document.getElementById('big-name');
const questionType = document.getElementById('question-type');
const imgAspecto = document.getElementById('img-aspecto');
const imgUso = document.getElementById('img-uso');

const tickAudio = new Audio('tic.mp3');

let timerInterval;
let isAnswerRevealed = false;
let currentHiddenElement = null;
let currentMode = 'juego';
let allNodes = []; 

// 1. SELECTOR DE MODOS
radioModos.forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentMode = e.target.value;
        document.body.className = `mode-${currentMode}`;
        btnSpin.disabled = (currentMode !== 'juego');
    });
});

// 2. INICIALIZACIÓN
function initTable() {
    tableContainer.innerHTML = "";
    allNodes = [];

    // Leyenda
    const legendBox = document.createElement('div');
    legendBox.classList.add('table-legend');
    legendBox.style.gridColumn = 1; legendBox.style.gridRow = 1;
    legendBox.innerHTML = `Grupos →<br>Periodos ↓`;
    tableContainer.appendChild(legendBox);

    // Cabeceras Grupos
    for (let i = 1; i <= 18; i++) {
        const groupLabel = document.createElement('div');
        groupLabel.classList.add('header-label');
        groupLabel.style.gridColumn = i + 1; groupLabel.style.gridRow = 1;
        groupLabel.innerText = i;
        tableContainer.appendChild(groupLabel);
    }

    // Cabeceras Periodos
    for (let i = 1; i <= 7; i++) {
        const periodLabel = document.createElement('div');
        periodLabel.classList.add('header-label');
        periodLabel.style.gridColumn = 1; periodLabel.style.gridRow = i + 1;
        periodLabel.innerText = i;
        tableContainer.appendChild(periodLabel);
    }

    // Dibujar elementos
    elementosData.forEach(el => {
        const div = document.createElement('div');
        div.classList.add('element');
        div.style.gridColumn = el.group + 1;
        div.style.gridRow = el.period + 1;
        div.innerHTML = `<span class="atomic-number">${el.atomic}</span>`;
        
        if (!el.preguntable) div.classList.add('not-askable');
        
        allNodes.push({ data: el, node: div });
        
        div.addEventListener('click', () => {
            if (currentMode === 'vista') {
                showQuestion(el, true); 
            } else if (currentMode === 'config') {
                el.preguntable = !el.preguntable;
                el.preguntable ? div.classList.remove('not-askable') : div.classList.add('not-askable');
            }
        });
        
        tableContainer.appendChild(div);
    });
}

// 3. RULETA
function spinRoulette() {
    if (currentMode !== 'juego') return; 
    let askableNodes = allNodes.filter(n => n.data.preguntable);
    if (askableNodes.length === 0) return alert("¡Selecciona algún elemento en modo Config!");
    
    btnSpin.disabled = true;
    let counter = 0;
    const totalSpins = 35;
    let currentDelay = 40;

    function jump() {
        allNodes.forEach(n => n.node.classList.remove('highlight'));
        const randomIndex = Math.floor(Math.random() * askableNodes.length);
        const selected = askableNodes[randomIndex];
        selected.node.classList.add('highlight');
        
        tickAudio.currentTime = 0;
        tickAudio.play().catch(() => {});

        counter++;
        if (counter < totalSpins) {
            if (counter > totalSpins * 0.7) currentDelay += 40;
            setTimeout(jump, currentDelay);
        } else {
            setTimeout(() => showQuestion(selected.data, false), 600);
        }
    }
    jump();
}

// 4. MOSTRAR PREGUNTA / VISTA
function showQuestion(el, isViewMode = false) {
    isAnswerRevealed = isViewMode; 
    modal.classList.remove('hidden');

    bigAtomic.innerText = el.atomic;
    bigSymbol.innerText = el.symbol;
    bigName.innerText = el.name;
    
    imgAspecto.src = el.imgAspecto || 'https://via.placeholder.com/200/000/00f3ff?text=SIN+FOTO';
    imgUso.src = el.imgUso || 'https://via.placeholder.com/200/000/00f3ff?text=SIN+FOTO';

    if (isViewMode) {
        questionType.innerText = "Ficha Técnica: " + el.name;
        bigSymbol.classList.remove('hidden-answer');
        bigSymbol.classList.add('revealed');
        bigName.classList.remove('hidden-answer');
        bigName.classList.add('revealed');
        btnReveal.innerText = "Cerrar";
        timeLeftSpan.innerText = "--";
    } else {
        bigSymbol.classList.remove('hidden-answer', 'revealed');
        bigName.classList.remove('hidden-answer', 'revealed');
        btnReveal.innerText = "Ver Respuesta";

        const askName = Math.random() < 0.5;
        if (askName) {
            questionType.innerText = "¿Cuál es el NOMBRE?";
            bigName.classList.add('hidden-answer');
            currentHiddenElement = bigName;
        } else {
            questionType.innerText = "¿Cuál es el SÍMBOLO?";
            bigSymbol.classList.add('hidden-answer');
            currentHiddenElement = bigSymbol;
        }
        startTimer();
    }
}

// 5. TEMPORIZADOR
function startTimer() {
    let timeLeft = parseInt(inputTiempo.value);
    timeLeftSpan.innerText = timeLeft;
    
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        if (timeLeft >= 0) timeLeftSpan.innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeLeftSpan.innerText = "0";
        }
    }, 1000);
}

// 6. BOTÓN REVELAR / CERRAR
btnReveal.addEventListener('click', () => {
    if (!isAnswerRevealed) {
        currentHiddenElement.classList.remove('hidden-answer');
        currentHiddenElement.classList.add('revealed');
        btnReveal.innerText = "Cerrar";
        isAnswerRevealed = true;
        clearInterval(timerInterval);
    } else {
        modal.classList.add('hidden');
        if (currentMode === 'juego') btnSpin.disabled = false;
        // Limpiar highlights de la tabla
        allNodes.forEach(n => n.node.classList.remove('highlight'));
    }
});

btnSpin.addEventListener('click', spinRoulette);
initTable();