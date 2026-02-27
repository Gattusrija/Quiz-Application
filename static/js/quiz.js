let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let topic = "";

const setupView = document.getElementById('setup-view');
const loadingView = document.getElementById('loading-view');
const quizView = document.getElementById('quiz-view');
const resultsView = document.getElementById('results-view');

const topicInput = document.getElementById('topic-input');
const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionCount = document.getElementById('question-count');
const progressBar = document.getElementById('progress-bar');

startBtn.addEventListener('click', async () => {
    topic = topicInput.value.trim();
    if (!topic) {
        alert("Please enter a topic!");
        return;
    }

    setupView.style.display = 'none';
    loadingView.style.display = 'block';

    try {
        const response = await fetch(`/quiz/fetch-questions/?topic=${encodeURIComponent(topic)}`);
        const data = await response.json();
        
        if (data.questions && data.questions.length > 0) {
            questions = data.questions;
            startQuiz();
        } else {
            alert("Failed to fetch questions. Please try another topic.");
            setupView.style.display = 'block';
            loadingView.style.display = 'none';
        }
    } catch (error) {
        console.error("Error fetching questions:", error);
        alert("An error occurred. Please try again.");
        setupView.style.display = 'block';
        loadingView.style.display = 'none';
    }
});

function startQuiz() {
    loadingView.style.display = 'none';
    quizView.style.display = 'block';
    currentQuestionIndex = 0;
    score = 0;
    showQuestion();
}

function showQuestion() {
    const q = questions[currentQuestionIndex];
    questionText.textContent = q.question;
    questionCount.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    progressBar.style.width = `${((currentQuestionIndex + 1) / questions.length) * 100}%`;

    optionsContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    
    q.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span style="font-weight:700; color:var(--primary);">${letters[index]}</span> ${option}`;
        btn.onclick = () => handleAnswer(letters[index], btn);
        optionsContainer.appendChild(btn);
    });

    nextBtn.style.display = 'none';
}

function handleAnswer(selectedLetter, selectedBtn) {
    const q = questions[currentQuestionIndex];
    const allBtns = optionsContainer.querySelectorAll('.option-btn');
    
    allBtns.forEach(btn => btn.disabled = true);

    if (selectedLetter === q.correct_answer) {
        selectedBtn.classList.add('correct');
        score++;
    } else {
        selectedBtn.classList.add('wrong');
        // Show correct answer
        allBtns.forEach((btn, index) => {
            if (['A', 'B', 'C', 'D'][index] === q.correct_answer) {
                btn.classList.add('correct');
            }
        });
    }

    nextBtn.style.display = 'block';
}

nextBtn.addEventListener('click', () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        finishQuiz();
    }
});

async function finishQuiz() {
    quizView.style.display = 'none';
    resultsView.style.display = 'block';
    document.getElementById('final-score').textContent = score;

    // Send score to backend
    try {
        await fetch('/quiz/save-score/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify({
                topic: topic,
                score: score,
                total: questions.length
            })
        });
    } catch (error) {
        console.error("Error saving score:", error);
    }
}

function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
