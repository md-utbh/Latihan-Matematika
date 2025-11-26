// ===== Application State =====
let allQuestions = [];
let examQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = {};
let timerInterval = null;
let timeRemaining = 90 * 60; // 90 minutes in seconds
let examMode = 'exam'; // 'exam' or 'practice'
let examStartTime = null;

// ===== DOM Elements =====
const welcomeScreen = document.getElementById('welcomeScreen');
const examScreen = document.getElementById('examScreen');
const resultsScreen = document.getElementById('resultsScreen');
const startBtn = document.getElementById('startBtn');
const questionCard = document.getElementById('questionCard');
const timerDisplay = document.getElementById('timer');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');
const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const retryBtn = document.getElementById('retryBtn');
const examModeSelect = document.getElementById('examMode');
const currentQuestionSpan = document.getElementById('currentQuestion');
const totalQuestionsSpan = document.getElementById('totalQuestions');
const answeredCountSpan = document.getElementById('answeredCount');
const progressFill = document.getElementById('progressFill');

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', async () => {
    await loadQuestions();
    setupEventListeners();
    checkForSavedProgress();
});

// ===== Load Questions from JSON =====
async function loadQuestions() {
    try {
        const response = await fetch('data/questions.json');
        const data = await response.json();
        allQuestions = data.questions;
        console.log(`Loaded ${allQuestions.length} questions successfully`);
    } catch (error) {
        console.error('Error loading questions:', error);
        alert('Gagal memuat soal. Pastikan file questions.json ada di folder data/');
    }
}

// ===== Event Listeners =====
function setupEventListeners() {
    startBtn.addEventListener('click', startExam);
    prevBtn.addEventListener('click', () => navigateQuestion(-1));
    nextBtn.addEventListener('click', () => navigateQuestion(1));
    submitBtn.addEventListener('click', submitExam);
    saveBtn.addEventListener('click', saveProgress);
    resetBtn.addEventListener('click', resetExam);
    retryBtn.addEventListener('click', retryExam);
    examModeSelect.addEventListener('change', (e) => {
        examMode = e.target.value;
    });
    
    // Warn before leaving page during exam
    window.addEventListener('beforeunload', (e) => {
        if (examScreen.classList.contains('hidden') === false) {
            e.preventDefault();
            e.returnValue = 'Ujian sedang berlangsung. Yakin ingin meninggalkan halaman?';
            return e.returnValue;
        }
    });
}

// ===== Start Exam =====
function startExam() {
    examMode = examModeSelect.value;
    
    // Select 30 random questions from 50
    examQuestions = selectRandomQuestions(allQuestions, 30);
    
    // Shuffle answer options for each question
    examQuestions = examQuestions.map(q => ({
        ...q,
        shuffledOptions: shuffleArray([...q.options])
    }));
    
    // Reset state
    currentQuestionIndex = 0;
    userAnswers = {};
    timeRemaining = 90 * 60;
    examStartTime = Date.now();
    
    // Update UI
    totalQuestionsSpan.textContent = examQuestions.length;
    welcomeScreen.classList.add('hidden');
    examScreen.classList.remove('hidden');
    
    // Start timer
    startTimer();
    
    // Display first question
    displayQuestion();
    
    // Clear any saved progress
    localStorage.removeItem('examProgress');
}

// ===== Select Random Questions =====
function selectRandomQuestions(questions, count) {
    const shuffled = shuffleArray([...questions]);
    return shuffled.slice(0, count);
}

// ===== Shuffle Array (Fisher-Yates) =====
function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ===== Timer Functions =====
function startTimer() {
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            autoSubmitExam();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    timerDisplay.textContent = display;
    
    // Change color based on time remaining
    timerDisplay.classList.remove('warning', 'danger');
    if (timeRemaining <= 300) { // 5 minutes
        timerDisplay.classList.add('danger');
    } else if (timeRemaining <= 600) { // 10 minutes
        timerDisplay.classList.add('warning');
    }
}

// ===== Display Question =====
function displayQuestion() {
    const question = examQuestions[currentQuestionIndex];
    const userAnswer = userAnswers[question.id];
    
    // Update progress
    currentQuestionSpan.textContent = currentQuestionIndex + 1;
    updateProgressBar();
    updateAnsweredCount();
    
    // Build question HTML
    let html = `
        <div class="question-header">
            <span class="question-number">Soal ${currentQuestionIndex + 1} dari ${examQuestions.length}</span>
            <span class="question-type type-${question.type}">
                ${getQuestionTypeLabel(question.type)}
            </span>
        </div>
        <div class="question-text">${question.question}</div>
    `;
    
    // Add image if exists
    if (question.image) {
        html += `<img src="${question.image}" alt="Gambar soal" class="question-image">`;
    }
    
    // Add options
    html += '<div class="options-container">';
    
    const inputType = question.type === 'mcq_multi' ? 'checkbox' : 'radio';
    const inputName = `question-${question.id}`;
    
    question.shuffledOptions.forEach((option, index) => {
        const optionLetter = String.fromCharCode(65 + question.options.indexOf(option)); // A, B, C, D...
        const isChecked = question.type === 'mcq_multi' 
            ? (userAnswer && userAnswer.includes(optionLetter))
            : (userAnswer === optionLetter);
        
        html += `
            <div class="option ${isChecked ? 'selected' : ''}" data-option="${optionLetter}">
                <input 
                    type="${inputType}" 
                    id="option-${index}" 
                    name="${inputName}" 
                    value="${optionLetter}"
                    ${isChecked ? 'checked' : ''}
                >
                <label for="option-${index}">${option}</label>
            </div>
        `;
    });
    
    html += '</div>';
    
    // Show feedback in practice mode if answered
    if (examMode === 'practice' && userAnswer) {
        const isCorrect = checkAnswer(question, userAnswer);
        html += `
            <div class="feedback ${isCorrect ? 'correct' : 'incorrect'}">
                <div class="feedback-title">${isCorrect ? '✅ Benar!' : '❌ Salah'}</div>
                <div><strong>Jawaban yang benar:</strong> ${formatCorrectAnswer(question.correctAnswer)}</div>
                <div><strong>Penjelasan:</strong> ${question.explanation}</div>
            </div>
        `;
    }
    
    questionCard.innerHTML = html;
    
    // Render LaTeX
    renderMathInElement(questionCard, {
        delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false}
        ],
        throwOnError: false
    });
    
    // Add event listeners to options
    const options = questionCard.querySelectorAll('.option');
    options.forEach(option => {
        option.addEventListener('click', (e) => {
            if (e.target.tagName !== 'INPUT') {
                const input = option.querySelector('input');
                if (question.type === 'mcq_multi') {
                    input.checked = !input.checked;
                } else {
                    input.checked = true;
                }
                handleAnswerChange();
            } else {
                handleAnswerChange();
            }
        });
    });
    
    // Update navigation buttons
    prevBtn.disabled = currentQuestionIndex === 0;
    nextBtn.disabled = currentQuestionIndex === examQuestions.length - 1;
}

// ===== Handle Answer Change =====
function handleAnswerChange() {
    const question = examQuestions[currentQuestionIndex];
    const inputName = `question-${question.id}`;
    
    if (question.type === 'mcq_multi') {
        const checked = Array.from(document.querySelectorAll(`input[name="${inputName}"]:checked`))
            .map(input => input.value);
        userAnswers[question.id] = checked.length > 0 ? checked : null;
    } else {
        const selected = document.querySelector(`input[name="${inputName}"]:checked`);
        userAnswers[question.id] = selected ? selected.value : null;
    }
    
    // Update option styling
    const options = questionCard.querySelectorAll('.option');
    options.forEach(option => {
        const input = option.querySelector('input');
        if (input.checked) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
    
    updateAnsweredCount();
    updateProgressBar();
    
    // In practice mode, show immediate feedback
    if (examMode === 'practice') {
        displayQuestion();
    }
}

// ===== Navigation =====
function navigateQuestion(direction) {
    currentQuestionIndex += direction;
    currentQuestionIndex = Math.max(0, Math.min(currentQuestionIndex, examQuestions.length - 1));
    displayQuestion();
}

// ===== Update Progress Bar =====
function updateProgressBar() {
    const progress = ((currentQuestionIndex + 1) / examQuestions.length) * 100;
    progressFill.style.width = `${progress}%`;
}

// ===== Update Answered Count =====
function updateAnsweredCount() {
    const answered = Object.values(userAnswers).filter(a => a !== null && a !== undefined && (Array.isArray(a) ? a.length > 0 : true)).length;
    answeredCountSpan.textContent = `Terjawab: ${answered}/${examQuestions.length}`;
}

// ===== Save Progress =====
function saveProgress() {
    const progress = {
        examQuestions,
        currentQuestionIndex,
        userAnswers,
        timeRemaining,
        examMode,
        examStartTime
    };
    
    localStorage.setItem('examProgress', JSON.stringify(progress));
    alert('✅ Progress berhasil disimpan!');
}

// ===== Check for Saved Progress =====
function checkForSavedProgress() {
    const saved = localStorage.getItem('examProgress');
    if (saved) {
        const shouldRestore = confirm('Ditemukan progress ujian yang tersimpan. Lanjutkan ujian sebelumnya?');
        if (shouldRestore) {
            restoreProgress(JSON.parse(saved));
        } else {
            localStorage.removeItem('examProgress');
        }
    }
}

// ===== Restore Progress =====
function restoreProgress(progress) {
    examQuestions = progress.examQuestions;
    currentQuestionIndex = progress.currentQuestionIndex;
    userAnswers = progress.userAnswers;
    timeRemaining = progress.timeRemaining;
    examMode = progress.examMode;
    examStartTime = progress.examStartTime;
    
    examModeSelect.value = examMode;
    totalQuestionsSpan.textContent = examQuestions.length;
    
    welcomeScreen.classList.add('hidden');
    examScreen.classList.remove('hidden');
    
    startTimer();
    displayQuestion();
}

// ===== Reset Exam =====
function resetExam() {
    const confirmed = confirm('⚠️ Yakin ingin reset ujian? Semua jawaban akan hilang dan soal akan diacak ulang.');
    if (confirmed) {
        clearInterval(timerInterval);
        localStorage.removeItem('examProgress');
        
        examScreen.classList.add('hidden');
        resultsScreen.classList.add('hidden');
        welcomeScreen.classList.remove('hidden');
        
        // Reset state
        examQuestions = [];
        currentQuestionIndex = 0;
        userAnswers = {};
        timeRemaining = 90 * 60;
    }
}

// ===== Submit Exam =====
function submitExam() {
    const answered = Object.values(userAnswers).filter(a => a !== null && a !== undefined && (Array.isArray(a) ? a.length > 0 : true)).length;
    const unanswered = examQuestions.length - answered;
    
    let message = `Anda akan submit ${answered} jawaban.`;
    if (unanswered > 0) {
        message += `\n\n⚠️ ${unanswered} soal belum dijawab.`;
    }
    message += '\n\nLanjutkan submit?';
    
    const confirmed = confirm(message);
    if (confirmed) {
        clearInterval(timerInterval);
        calculateResults();
    }
}

// ===== Auto Submit (when time runs out) =====
function autoSubmitExam() {
    alert('⏰ Waktu habis! Jawaban akan di-submit otomatis.');
    calculateResults();
}

// ===== Calculate Results =====
function calculateResults() {
    let totalScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    
    const results = examQuestions.map(question => {
        const userAnswer = userAnswers[question.id];
        
        if (!userAnswer || (Array.isArray(userAnswer) && userAnswer.length === 0)) {
            unansweredCount++;
            return {
                question,
                userAnswer: null,
                isCorrect: false,
                score: 0
            };
        }
        
        const isCorrect = checkAnswer(question, userAnswer);
        const score = calculateQuestionScore(question, userAnswer);
        
        totalScore += score;
        
        if (score === 1) {
            correctCount++;
        } else if (score === 0) {
            wrongCount++;
        } else {
            // Partial credit for mcq_multi
            if (isCorrect) {
                correctCount++;
            } else {
                wrongCount++;
            }
        }
        
        return {
            question,
            userAnswer,
            isCorrect,
            score
        };
    });
    
    displayResults(totalScore, correctCount, wrongCount, unansweredCount, results);
}

// ===== Check Answer =====
function checkAnswer(question, userAnswer) {
    if (!userAnswer) return false;
    
    if (question.type === 'mcq_multi') {
        const correct = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
        const user = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
        
        if (user.length !== correct.length) return false;
        
        const sortedCorrect = [...correct].sort();
        const sortedUser = [...user].sort();
        
        return sortedCorrect.every((val, idx) => val === sortedUser[idx]);
    } else {
        return userAnswer === question.correctAnswer;
    }
}

// ===== Calculate Question Score =====
function calculateQuestionScore(question, userAnswer) {
    if (!userAnswer || (Array.isArray(userAnswer) && userAnswer.length === 0)) {
        return 0;
    }
    
    if (question.type === 'mcq_multi') {
        const correct = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
        const user = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
        
        const correctSelected = user.filter(ans => correct.includes(ans)).length;
        const incorrectSelected = user.filter(ans => !correct.includes(ans)).length;
        
        // Formula: max(0, (correct_selected - incorrect_selected) / total_correct)
        const score = Math.max(0, (correctSelected - incorrectSelected) / correct.length);
        return score;
    } else {
        return userAnswer === question.correctAnswer ? 1 : 0;
    }
}

// ===== Display Results =====
function displayResults(totalScore, correctCount, wrongCount, unansweredCount, results) {
    const percentage = ((totalScore / examQuestions.length) * 100).toFixed(1);
    
    // Update score display
    document.getElementById('finalScore').textContent = totalScore.toFixed(2);
    document.getElementById('percentage').textContent = `${percentage}%`;
    document.getElementById('correctCount').textContent = correctCount;
    document.getElementById('wrongCount').textContent = wrongCount;
    document.getElementById('unansweredCount').textContent = unansweredCount;
    
    // Build review HTML
    const reviewContainer = document.getElementById('reviewContainer');
    reviewContainer.innerHTML = results.map((result, index) => {
        const statusClass = result.userAnswer === null ? 'unanswered' : (result.isCorrect ? 'correct' : 'incorrect');
        const statusIcon = result.userAnswer === null ? '⚠️' : (result.isCorrect ? '✅' : '❌');
        const statusText = result.userAnswer === null ? 'Tidak Dijawab' : (result.isCorrect ? 'Benar' : 'Salah');
        
        return `
            <div class="review-item ${statusClass}">
                <div class="review-header">
                    <strong>Soal ${index + 1}</strong>
                    <span>${statusIcon} ${statusText} (${result.score.toFixed(2)} poin)</span>
                </div>
                <div class="review-question">${result.question.question}</div>
                <div class="review-answer">
                    <strong>Jawaban Anda:</strong> ${result.userAnswer ? formatCorrectAnswer(result.userAnswer) : '-'}
                </div>
                <div class="review-answer">
                    <strong>Jawaban Benar:</strong> ${formatCorrectAnswer(result.question.correctAnswer)}
                </div>
                <div class="review-explanation">
                    <strong>💡 Penjelasan:</strong> ${result.question.explanation}
                </div>
            </div>
        `;
    }).join('');
    
    // Render LaTeX in results
    renderMathInElement(reviewContainer, {
        delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false}
        ],
        throwOnError: false
    });
    
    // Show results screen
    examScreen.classList.add('hidden');
    resultsScreen.classList.remove('hidden');
    
    // Clear saved progress
    localStorage.removeItem('examProgress');
}

// ===== Retry Exam =====
function retryExam() {
    resultsScreen.classList.add('hidden');
    welcomeScreen.classList.remove('hidden');
}

// ===== Helper Functions =====
function getQuestionTypeLabel(type) {
    const labels = {
        'mcq': 'Pilihan Ganda',
        'mcq_multi': 'Pilihan Ganda Kompleks',
        'tf': 'Benar/Salah'
    };
    return labels[type] || type;
}

function formatCorrectAnswer(answer) {
    if (Array.isArray(answer)) {
        return answer.join(', ');
    }
    return answer;
}
