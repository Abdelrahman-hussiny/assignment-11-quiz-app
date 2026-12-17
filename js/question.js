/**
 * ============================================
 * QUESTION CLASS
 * ============================================
 *
 * This class handles displaying and interacting with a single question.
 *
 * PROPERTIES TO CREATE:
 * - quiz (Quiz) - Reference to the Quiz instance
 * - container (HTMLElement) - DOM element to render into
 * - onQuizEnd (Function) - Callback when quiz ends
 * - questionData (object) - Current question from quiz.getCurrentQuestion()
 * - index (number) - Current question index
 * - question (string) - The decoded question text
 * - correctAnswer (string) - The decoded correct answer
 * - category (string) - The decoded category name
 * - wrongAnswers (array) - Decoded incorrect answers
 * - allAnswers (array) - Shuffled array of all answers
 * - answered (boolean) - Has user answered? Starts false
 * - timerInterval (number) - The setInterval ID
 * - timeRemaining (number) - Seconds left, starts at 30 seconds
 *
 * METHODS TO IMPLEMENT:
 * - constructor(quiz, container, onQuizEnd)
 * - decodeHtml(html) - Decode HTML entities like &amp;
 * - shuffleAnswers() - Shuffle answers randomly
 * - getProgress() - Calculate progress percentage
 * - displayQuestion() - Render the question HTML
 * - addEventListeners() - Add click handlers to answers
 * - removeEventListeners() - Cleanup handlers
 * - startTimer() - Start countdown
 * - stopTimer() - Stop countdown
 * - handleTimeUp() - When timer reaches 0
 * - checkAnswer(choiceElement) - Check if answer is correct
 * - highlightCorrectAnswer() - Show correct answer
 * - getNextQuestion() - Load next or show results
 * - animateQuestion(duration) - Transition to next
 *
 * HTML ENTITIES:
 * The API returns text with HTML entities like:
 * - &amp; should become &
 * - &quot; should become "
 * - &#039; should become '
 *
 * Use this trick to decode:
 * const doc = new DOMParser().parseFromString(html, 'text/html');
 * return doc.documentElement.textContent;
 *
 * SHUFFLE ALGORITHM (Fisher-Yates):
 * for (let i = array.length - 1; i > 0; i--) {
 *   const j = Math.floor(Math.random() * (i + 1));
 *   [array[i], array[j]] = [array[j], array[i]];
 * }
 */

export default class Question {
  // TODO: Create constructor(quiz, container, onQuizEnd)
  // 1. Store the three parameters
  // 2. Get question data: this.questionData = quiz.getCurrentQuestion()
  // 3. Store index: this.index = quiz.currentQuestionIndex
  // 4. Decode and store: question, correctAnswer, category
  // 5. Decode wrong answers (use .map())
  // 6. Shuffle all answers
  // 7. Initialize: answered = false, timerInterval = null, timeRemaining

  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.correctSound = document.getElementById("correctSound");
    this.wrongSound = document.getElementById("wrongSound");

    this.questionData = this.quiz.getCurrentQuestion();
    this.index = this.quiz.currentQuestionIndex;

    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);

    this.wrongAnswers = [];

    for (let i = 0; i < this.questionData.incorrect_answers.length; i++) {
      this.wrongAnswers.push(
        this.decodeHtml(this.questionData.incorrect_answers[i]),
      );
    }

    this.allAnswers = this.shuffleAnswers();

    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
  }

  // TODO: Create decodeHtml(html) method
  // Use DOMParser to decode HTML entities
  decodeHtml(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.documentElement.textContent;
  }
  // TODO: Create shuffleAnswers() method
  // 1. Combine wrongAnswers and correctAnswer into one array
  // 2. Shuffle using Fisher-Yates algorithm
  // 3. Return shuffled array

  shuffleAnswers() {
    const answers = this.wrongAnswers.slice();
    answers.push(this.correctAnswer);

    for (let i = answers.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      const temp = answers[i];

      answers[i] = answers[randomIndex];
      answers[randomIndex] = temp;
    }

    return answers;
  }

  // TODO: Create getProgress() method
  // Calculate: ((index + 1) / quiz.numberOfQuestions) * 100
  // Round to whole number
  getProgress() {
    return Math.round(((this.index + 1) / this.quiz.numberOfQuestions) * 100);
  }

  // TODO: Create displayQuestion() method
  // 1. Create HTML string for the question card
  //    (See index.html for the structure to use)
  // 2. Use template literals with ${} for dynamic data
  // 3. Set this.container.innerHTML = yourHTML
  // 4. Call this.addEventListeners()
  // 5. Call this.startTimer()

  displayQuestion() {
    let answersHTML = "";

    for (let i = 0; i < this.allAnswers.length; i++) {
      answersHTML += `
      <button class="answer-btn" data-answer="${i}">
        <span class="answer-key">${i + 1}</span>
        <span class="answer-text">${this.allAnswers[i]}</span>
      </button>
    `;
    }

    this.container.innerHTML = `
    <div class="game-card question-card">
      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label">Progress</span>
          <span class="xp-value">
            Question ${this.index + 1}/${this.quiz.numberOfQuestions}
          </span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${this.getProgress()}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">${this.category}</div>
        <div class="stat-badge difficulty ${this.questionData.difficulty}">
          ${this.questionData.difficulty}
        </div>
        <div class="stat-badge timer">
          <span class="timer-value">${this.timeRemaining}</span>s
        </div>
        <div class="stat-badge counter">
          ${this.index + 1}/${this.quiz.numberOfQuestions}
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">${answersHTML}</div>

      <p class="keyboard-hint">Press 1-${this.allAnswers.length} to select</p>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.quiz.score}</div>
        </div>
      </div>
    </div>
  `;

    this.addEventListeners();
    this.startTimer();
  }

  // TODO: Create addEventListeners() method
  // 1. Get all answer buttons: document.querySelectorAll('.answer-btn')
  // 2. Add click event to each: call this.checkAnswer(button)
  // 3. Add keyboard support: listen for keys 1-4
  //    Valid keys are: ['1', '2', '3', '4']

  addEventListeners() {
    const question = this;
    this.answerButtons = this.container.querySelectorAll(".answer-btn");

    for (let i = 0; i < this.answerButtons.length; i++) {
      this.answerButtons[i].addEventListener("click", function () {
        question.checkAnswer(this);
      });
    }

    this.keyboardHandler = function (event) {
      const key = Number(event.key);

      if (key >= 1 && key <= question.answerButtons.length) {
        question.checkAnswer(question.answerButtons[key - 1]);
      }
    };

    document.addEventListener("keydown", this.keyboardHandler);
  }

  // TODO: Create removeEventListeners() method
  // Remove any keyboard listeners you added
  removeEventListeners() {
    document.removeEventListener("keydown", this.keyboardHandler);
  }
  // TODO: Create startTimer() method
  // 1. Get timer display element
  // 2. Use setInterval to run every 1000ms (1 second)
  // 3. Decrement timeRemaining
  // 4. Update the display
  // 5. If timeRemaining <= 10 seconds, add 'warning' class
  // 6. If timeRemaining <= 0, call stopTimer() and handleTimeUp()

  startTimer() {
    const question = this;
    const timerDisplay = this.container.querySelector(".timer-value");
    const timerBadge = this.container.querySelector(".stat-badge.timer");

    this.timerInterval = setInterval(function () {
      question.timeRemaining = question.timeRemaining - 1;
      timerDisplay.textContent = question.timeRemaining;

      if (question.timeRemaining <= 10) {
        timerBadge.classList.add("warning");
      }

      if (question.timeRemaining <= 0) {
        question.stopTimer();
        question.handleTimeUp();
      }
    }, 1000);
  }

  // TODO: Create stopTimer() method
  // Use clearInterval(this.timerInterval)
  stopTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = null;
  }
  // TODO: Create handleTimeUp() method
  // 1. Set answered = true
  // 2. Call removeEventListeners()
  // 3. Show correct answer (add 'correct' class)
  // 4. Show "TIME'S UP!" message
  // 5. Call animateQuestion() after a delay

  handleTimeUp() {
    if (this.answered) {
      return;
    }

    this.answered = true;
    this.removeEventListeners();

    for (let i = 0; i < this.answerButtons.length; i++) {
      const answerIndex = Number(this.answerButtons[i].dataset.answer);
      const answer = this.allAnswers[answerIndex];

      this.answerButtons[i].classList.add("disabled");

      if (answer.toLowerCase() === this.correctAnswer.toLowerCase()) {
        this.answerButtons[i].classList.add("correct");
      }
    }

    const message = document.createElement("div");
    message.className = "time-up-message";
    message.textContent = "TIME'S UP!";

    this.container.querySelector(".question-card").appendChild(message);
    this.animateQuestion(500);
  }

  // TODO: Create checkAnswer(choiceElement) method
  // 1. If already answered, return early
  // 2. Set answered = true
  // 3. Stop the timer
  // 4. Get selected answer from data-answer attribute
  // 5. Compare with correctAnswer (case insensitive)
  // 6. If correct: add 'correct' class, call quiz.incrementScore()
  // 7. If wrong: add 'wrong' class, call highlightCorrectAnswer()
  // 8. Disable other buttons (add 'disabled' class)
  // 9. Call animateQuestion()
  checkAnswer(choiceElement) {
    if (this.answered) {
      return;
    }
    this.answered = true;
    this.stopTimer();
    this.removeEventListeners();

    const answerIndex = Number(choiceElement.dataset.answer);
    const selectedAnswer = this.allAnswers[answerIndex];

    if (selectedAnswer.toLowerCase() === this.correctAnswer.toLowerCase()) {
      choiceElement.classList.add("correct");
      this.correctSound.currentTime = 2;
      this.correctSound.play();
      this.quiz.incrementScore();
    } else {
      choiceElement.classList.add("wrong");
      this.wrongSound.currentTime = 1;
      this.wrongSound.play();
      this.highlightCorrectAnswer();
    }

    for (let i = 0; i < this.answerButtons.length; i++) {
      this.answerButtons[i].disabled = true;

      if (this.answerButtons[i] !== choiceElement) {
        this.answerButtons[i].classList.add("disabled");
      }
    }

    this.animateQuestion(500);
  }

  // TODO: Create highlightCorrectAnswer() method
  // Find the button with correct answer and add 'correct-reveal' class
  highlightCorrectAnswer() {
    for (let i = 0; i < this.answerButtons.length; i++) {
      const answerIndex = Number(this.answerButtons[i].dataset.answer);
      const answer = this.allAnswers[answerIndex];

      if (answer.toLowerCase() === this.correctAnswer.toLowerCase()) {
        this.answerButtons[i].classList.add("correct-reveal");
      }
    }
  }
  // TODO: Create getNextQuestion() method
  // 1. Call quiz.nextQuestion()
  // 2. If returns true: create new Question and display it
  // 3. If returns false: show results using quiz.endQuiz()
  //    Also add click listener to Play Again button
  getNextQuestion() {
    const hasMoreQuestions = this.quiz.nextQuestion();

    if (hasMoreQuestions) {
      const nextQuestion = new Question(
        this.quiz,
        this.container,
        this.onQuizEnd,
      );

      nextQuestion.displayQuestion();
    } else {
      this.container.innerHTML = this.quiz.endQuiz();

      const restartButton = this.container.querySelector(".btn-restart");
      restartButton.addEventListener("click", this.onQuizEnd);
    }
  }

  // TODO: Create animateQuestion(duration) method
  // 1. Wait for 1500ms (transition delay)
  // 2. Add 'exit' class to question card
  // 3. Wait for duration
  // 4. Call getNextQuestion()
  animateQuestion(duration) {
    const question = this;

    setTimeout(function () {
      const questionCard = question.container.querySelector(".question-card");
      questionCard.classList.add("exit");

      setTimeout(function () {
        question.getNextQuestion();
      }, duration);
    }, 1500);
  }
}
