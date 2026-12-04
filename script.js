/* ==========================================================================
   CLASSROOM CHAOS – THE DSA ARRANGEMENT CHALLENGE
   Manual implementations of Array, Queue (FIFO), Stack (LIFO),
   Bubble Sort, Linear Search, Binary Search, and Emergency Challenges.
   ========================================================================== */

// ----------------------
// 1. CORE DATA STRUCTURES
// ----------------------
let classroomArray = []; // Array representing classroom seats (null = empty seat)
let entryQueue = [];     // Queue (FIFO) using an array
let tempStack = [];      // Stack (LIFO) using an array

// ----------------------
// 2. GAME STATE
// ----------------------
let totalSeats = 10;
let selectedSeats = [];  // Holds up to 2 selected seat indices for PUSH / SWAP
let isSorting = false;
let isArraySorted = false;

let gameActive = false;
let timerInterval = null;
let timeLeft = 60;
let score = 0;
let level = 1;
let dsaOps = 0;

// ----------------------
// 3. DOM ELEMENTS
// ----------------------
const classroomGrid = document.getElementById("classroomGrid");
const arrayDisplay = document.getElementById("arrayDisplay");
const studentCountInput = document.getElementById("studentCountInput");
const generateClassroomBtn = document.getElementById("generateClassroomBtn");

const queueContainer = document.getElementById("queueContainer");
const queueFrontDisplay = document.getElementById("queueFrontDisplay");
const queueRearDisplay = document.getElementById("queueRearDisplay");
const queueSizeDisplay = document.getElementById("queueSizeDisplay");
const enqueueInput = document.getElementById("enqueueInput");

const stackContainer = document.getElementById("stackContainer");
const stackTopDisplay = document.getElementById("stackTopDisplay");
const stackSizeDisplay = document.getElementById("stackSizeDisplay");

const levelDisplay = document.getElementById("levelDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const opsDisplay = document.getElementById("opsDisplay");
const statusMessage = document.getElementById("statusMessage");
const challengeBadge = document.getElementById("challengeBadge");
const selectionHint = document.getElementById("selectionHint");

const sortStatus = document.getElementById("sortStatus");
const sortedArrayDisplay = document.getElementById("sortedArrayDisplay");
const searchInput = document.getElementById("searchInput");
const searchResult = document.getElementById("searchResult");

const resultModal = document.getElementById("resultModal");
const modalTitle = document.getElementById("modalTitle");
const modalSubtitle = document.getElementById("modalSubtitle");
const modalTime = document.getElementById("modalTime");
const modalOps = document.getElementById("modalOps");
const modalScore = document.getElementById("modalScore");

// ----------------------
// 4. INITIALIZATION
// ----------------------
window.addEventListener("DOMContentLoaded", () => {
  generateClassroom(10);
  bindEvents();
});

function bindEvents() {
  generateClassroomBtn.addEventListener("click", () => {
    const count = parseInt(studentCountInput.value, 10);
    if (isNaN(count) || count < 5 || count > 30) {
      updateStatus("Please enter a valid student count between 5 and 30.");
      return;
    }
    generateClassroom(count);
  });

  // Queue & Stack side buttons
  document.getElementById("enqueueSideBtn").addEventListener("click", handleEnqueue);
  document.getElementById("dequeueSideBtn").addEventListener("click", handleDequeue);
  document.getElementById("pushSideBtn").addEventListener("click", handlePush);
  document.getElementById("popSideBtn").addEventListener("click", handlePop);

  // DSA Toolbox buttons
  document.getElementById("toolPushBtn").addEventListener("click", handlePush);
  document.getElementById("toolPopBtn").addEventListener("click", handlePop);
  document.getElementById("toolEnqueueBtn").addEventListener("click", handleEnqueue);
  document.getElementById("toolDequeueBtn").addEventListener("click", handleDequeue);
  document.getElementById("toolSwapBtn").addEventListener("click", handleSwap);

  // Sorting & Searching
  document.getElementById("bubbleSortBtn").addEventListener("click", runBubbleSort);
  document.getElementById("linearSearchBtn").addEventListener("click", runLinearSearch);
  document.getElementById("binarySearchBtn").addEventListener("click", runBinarySearch);

  // Emergency Challenges
  document.getElementById("evenFirstBtn").addEventListener("click", challengeEvenFirst);
  document.getElementById("reverseSeatingBtn").addEventListener("click", challengeReverseSeating);
  document.getElementById("descendingOrderBtn").addEventListener("click", challengeDescendingOrder);

  // Game Controls
  document.getElementById("startGameBtn").addEventListener("click", startGame);
  document.getElementById("resetGameBtn").addEventListener("click", resetGame);
  document.getElementById("modalPlayAgainBtn").addEventListener("click", () => {
    resultModal.classList.add("hidden");
    startGame();
  });
  document.getElementById("modalCloseBtn").addEventListener("click", () => {
    resultModal.classList.add("hidden");
  });
}

// ----------------------
// 5. CLASSROOM SETUP (ARRAY)
// ----------------------
function generateClassroom(count) {
  if (isSorting) return;
  totalSeats = count;
  classroomArray = [];
  entryQueue = [];
  tempStack = [];
  selectedSeats = [];
  isArraySorted = false;

  // Generate unique random roll numbers between 101 and 199
  const used = {};
  for (let i = 0; i < totalSeats; i++) {
    let roll;
    do {
      roll = Math.floor(Math.random() * 90) + 101;
    } while (used[roll]);
    used[roll] = true;
    classroomArray[i] = roll;
  }

  sortedArrayDisplay.textContent = "-";
  sortStatus.textContent = "Status: Unsorted";
  searchResult.textContent = "Enter a roll number and choose a search method.";
  updateStatus(`Generated classroom with ${totalSeats} students in random order.`);
  renderAll();
}

// ----------------------
// 6. QUEUE OPERATIONS (FIFO)
// ----------------------
function handleEnqueue() {
  if (isSorting) return;

  let roll = parseInt(enqueueInput.value, 10);
  if (isNaN(roll)) {
    // Auto-generate a unique roll number if input is left blank
    roll = generateUniqueRoll();
  } else if (roll < 1 || roll > 999) {
    updateStatus("Invalid roll number. Enter a number between 1 and 999.");
    return;
  } else if (rollExistsAnywhere(roll)) {
    updateStatus(`Roll #${roll} already exists in the classroom, queue, or stack.`);
    return;
  }

  // Manual ENQUEUE: add element at the rear of the queue
  entryQueue[entryQueue.length] = roll;
  enqueueInput.value = "";
  incrementOps();
  updateStatus(`ENQUEUE: Student #${roll} joined the REAR of the entry queue.`);
  renderAll();
}

function handleDequeue() {
  if (isSorting) return;

  // Handle empty queue condition
  if (entryQueue.length === 0) {
    updateStatus("Queue Underflow! The entry queue is empty.");
    return;
  }

  // Find an empty seat in the classroom
  let emptyIndex = -1;
  for (let i = 0; i < classroomArray.length; i++) {
    if (classroomArray[i] === null) {
      emptyIndex = i;
      break;
    }
  }

  // Handle full classroom condition
  if (emptyIndex === -1) {
    updateStatus("Classroom is FULL! Push a student to the stack to free a seat first.");
    return;
  }

  // Manual DEQUEUE: remove element from the front (index 0) and shift remaining elements
  const frontStudent = entryQueue[0];
  for (let i = 0; i < entryQueue.length - 1; i++) {
    entryQueue[i] = entryQueue[i + 1];
  }
  entryQueue.length = entryQueue.length - 1;

  classroomArray[emptyIndex] = frontStudent;
  isArraySorted = false;
  incrementOps();
  updateStatus(`DEQUEUE: Student #${frontStudent} entered Seat ${emptyIndex}.`);
  renderAll();
}

// ----------------------
// 7. STACK OPERATIONS (LIFO)
// ----------------------
function handlePush() {
  if (isSorting) return;

  if (selectedSeats.length === 0) {
    updateStatus("Select an occupied classroom seat first, then click PUSH.");
    return;
  }

  const seatIdx = selectedSeats[0];
  const studentRoll = classroomArray[seatIdx];

  if (studentRoll === null) {
    updateStatus(`Seat ${seatIdx} is already empty!`);
    selectedSeats = [];
    renderAll();
    return;
  }

  // Manual PUSH: place student at the top of the stack
  tempStack[tempStack.length] = studentRoll;
  classroomArray[seatIdx] = null;
  selectedSeats = [];
  isArraySorted = false;
  incrementOps();
  updateStatus(`PUSH: Student #${studentRoll} moved from Seat ${seatIdx} to the TOP of the stack.`);
  renderAll();
}

function handlePop() {
  if (isSorting) return;

  // Handle empty stack condition
  if (tempStack.length === 0) {
    updateStatus("Stack Underflow! The temporary stack is empty.");
    return;
  }

  // Find an empty seat in the classroom
  let emptyIndex = -1;
  for (let i = 0; i < classroomArray.length; i++) {
    if (classroomArray[i] === null) {
      emptyIndex = i;
      break;
    }
  }

  if (emptyIndex === -1) {
    updateStatus("Classroom is FULL! No empty seat available for POP.");
    return;
  }

  // Manual POP: remove the most recently pushed student from the top
  const topStudent = tempStack[tempStack.length - 1];
  tempStack.length = tempStack.length - 1;

  classroomArray[emptyIndex] = topStudent;
  isArraySorted = false;
  incrementOps();
  updateStatus(`POP: Student #${topStudent} returned from stack to Seat ${emptyIndex}.`);
  renderAll();
}

// ----------------------
// 8. SWAP OPERATION
// ----------------------
function handleSwap() {
  if (isSorting) return;

  if (selectedSeats.length !== 2) {
    updateStatus("Select exactly 2 classroom seats to SWAP.");
    return;
  }

  const idx1 = selectedSeats[0];
  const idx2 = selectedSeats[1];

  // Manual SWAP using a temporary variable
  const temp = classroomArray[idx1];
  classroomArray[idx1] = classroomArray[idx2];
  classroomArray[idx2] = temp;

  selectedSeats = [];
  isArraySorted = checkIfSortedAscending();
  incrementOps();
  updateStatus(`SWAP: Exchanged Seat ${idx1} and Seat ${idx2}.`);
  renderAll();
  checkGameWinCondition();
}

// ----------------------
// 9. MANUAL BUBBLE SORT (ASCENDING)
// ----------------------
async function runBubbleSort() {
  if (isSorting) return;

  // Ensure no empty seats before sorting
  for (let i = 0; i < classroomArray.length; i++) {
    if (classroomArray[i] === null) {
      updateStatus("Fill all empty seats (via POP or DEQUEUE) before sorting!");
      return;
    }
  }

  isSorting = true;
  selectedSeats = [];
  const n = classroomArray.length;
  sortStatus.textContent = "Sorting in progress...";

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      // Highlight the two elements being compared
      renderAll([j, j + 1], []);
      sortStatus.textContent = `Comparing Seat ${j} (#${classroomArray[j]}) and Seat ${j + 1} (#${classroomArray[j + 1]})`;
      await sleep(220);

      if (classroomArray[j] > classroomArray[j + 1]) {
        // Manual swap
        const temp = classroomArray[j];
        classroomArray[j] = classroomArray[j + 1];
        classroomArray[j + 1] = temp;
        swapped = true;

        renderAll([], [j, j + 1]);
        sortStatus.textContent = `Swapped Seat ${j} and Seat ${j + 1}!`;
        await sleep(220);
      }
    }
    if (!swapped) break;
  }

  isSorting = false;
  isArraySorted = true;
  incrementOps();
  addScore(50);
  sortStatus.textContent = "Status: Sorted in Ascending Order!";
  sortedArrayDisplay.textContent = `[${classroomArray.join(", ")}]`;
  updateStatus("Bubble Sort complete! Classroom is now sorted in ascending order.");
  renderAll();
  checkGameWinCondition();
}

// ----------------------
// 10. SEARCHING (LINEAR & BINARY)
// ----------------------
async function runLinearSearch() {
  if (isSorting) return;

  const target = parseInt(searchInput.value, 10);
  if (isNaN(target)) {
    searchResult.textContent = "Please enter a valid roll number to search.";
    return;
  }

  incrementOps();
  searchResult.textContent = `Running Linear Search for #${target}...`;

  // Manual Linear Search: check one element at a time
  for (let i = 0; i < classroomArray.length; i++) {
    renderAll([i], []);
    await sleep(180);

    if (classroomArray[i] === target) {
      renderAll([], [], [i]);
      searchResult.textContent = `Linear Search: Roll #${target} FOUND at Seat ${i}!`;
      updateStatus(`Found Roll #${target} at Seat ${i} using Linear Search.`);
      addScore(20);
      return;
    }
  }

  renderAll();
  searchResult.textContent = `Linear Search: Roll #${target} NOT FOUND in classroom.`;
  updateStatus(`Roll #${target} not found.`);
}

async function runBinarySearch() {
  if (isSorting) return;

  const target = parseInt(searchInput.value, 10);
  if (isNaN(target)) {
    searchResult.textContent = "Please enter a valid roll number to search.";
    return;
  }

  // Binary Search requires the array to be sorted in ascending order
  if (!checkIfSortedAscending()) {
    searchResult.textContent = "Array is NOT sorted! Please run Bubble Sort first before using Binary Search.";
    updateStatus("Binary Search requires a sorted classroom. Run Bubble Sort first!");
    return;
  }

  incrementOps();
  let left = 0;
  let right = classroomArray.length - 1;

  // Manual Binary Search
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    renderAll([mid], []);
    searchResult.textContent = `Checking middle Seat ${mid} (#${classroomArray[mid]})...`;
    await sleep(300);

    if (classroomArray[mid] === target) {
      renderAll([], [], [mid]);
      searchResult.textContent = `Binary Search: Roll #${target} FOUND at Seat ${mid}!`;
      updateStatus(`Found Roll #${target} at Seat ${mid} using Binary Search.`);
      addScore(30);
      return;
    } else if (classroomArray[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  renderAll();
  searchResult.textContent = `Binary Search: Roll #${target} NOT FOUND in classroom.`;
  updateStatus(`Roll #${target} not found.`);
}

// ----------------------
// 11. EMERGENCY CHALLENGES
// ----------------------
function challengeEvenFirst() {
  if (isSorting) return;

  const evens = [];
  const odds = [];
  const empties = [];

  // Preserve original order within even and odd groups
  for (let i = 0; i < classroomArray.length; i++) {
    const val = classroomArray[i];
    if (val === null) {
      empties[empties.length] = null;
    } else if (val % 2 === 0) {
      evens[evens.length] = val;
    } else {
      odds[odds.length] = val;
    }
  }

  let idx = 0;
  for (let i = 0; i < evens.length; i++) classroomArray[idx++] = evens[i];
  for (let i = 0; i < odds.length; i++) classroomArray[idx++] = odds[i];
  for (let i = 0; i < empties.length; i++) classroomArray[idx++] = null;

  isArraySorted = checkIfSortedAscending();
  incrementOps();
  addScore(40);
  updateStatus("Emergency Challenge A: Even roll numbers arranged first (order preserved).");
  renderAll();
}

function challengeReverseSeating() {
  if (isSorting) return;

  // Manual two-pointer array reversal
  let left = 0;
  let right = classroomArray.length - 1;
  while (left < right) {
    const temp = classroomArray[left];
    classroomArray[left] = classroomArray[right];
    classroomArray[right] = temp;
    left++;
    right--;
  }

  isArraySorted = checkIfSortedAscending();
  incrementOps();
  addScore(40);
  updateStatus("Emergency Challenge B: Classroom seating reversed!");
  renderAll();
}

function challengeDescendingOrder() {
  if (isSorting) return;

  for (let i = 0; i < classroomArray.length; i++) {
    if (classroomArray[i] === null) {
      updateStatus("Fill all empty seats before arranging in descending order!");
      return;
    }
  }

  // Manual Bubble Sort (Descending)
  const n = classroomArray.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (classroomArray[j] < classroomArray[j + 1]) {
        const temp = classroomArray[j];
        classroomArray[j] = classroomArray[j + 1];
        classroomArray[j + 1] = temp;
      }
    }
  }

  isArraySorted = false;
  incrementOps();
  addScore(40);
  updateStatus("Emergency Challenge C: Classroom arranged in descending order!");
  renderAll();
}

// ----------------------
// 12. GAME TIMER & SCORING
// ----------------------
function startGame() {
  clearInterval(timerInterval);
  gameActive = true;
  timeLeft = 60;
  score = 0;
  dsaOps = 0;
  level = 1;

  generateClassroom(totalSeats);
  challengeBadge.textContent = `LEVEL ${level}`;
  updateStatus("60s Challenge Started! Sort the classroom in ascending order to complete Level 1.");
  updateHUD();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateHUD();
    if (timeLeft <= 0) {
      endGame(false);
    }
  }, 1000);
}

function resetGame() {
  clearInterval(timerInterval);
  gameActive = false;
  timeLeft = 60;
  score = 0;
  dsaOps = 0;
  level = 1;
  document.querySelector(".timer-card").classList.remove("urgent");
  generateClassroom(totalSeats);
  updateHUD();
  updateStatus("Game reset. Ready to practice or start a new 60s challenge!");
}

function checkGameWinCondition() {
  if (!gameActive) return;
  if (checkIfSortedAscending()) {
    addScore(100 + timeLeft * 2);
    level++;
    endGame(true);
  }
}

function endGame(won) {
  clearInterval(timerInterval);
  gameActive = false;
  const timeTaken = 60 - timeLeft;

  modalTitle.textContent = won ? "Challenge Complete!" : "Time's Up!";
  modalSubtitle.textContent = won
    ? `Awesome! You arranged the classroom in ${timeTaken}s.`
    : "The 60-second timer ended. Try again to beat your score!";
  modalTime.textContent = `${timeTaken}s`;
  modalOps.textContent = dsaOps;
  modalScore.textContent = score;

  resultModal.classList.remove("hidden");
}

function incrementOps() {
  dsaOps++;
  updateHUD();
}

function addScore(points) {
  score += points;
  updateHUD();
}

function updateHUD() {
  levelDisplay.textContent = level;
  scoreDisplay.textContent = score;
  timerDisplay.textContent = `${timeLeft}s`;
  opsDisplay.textContent = dsaOps;

  const timerCard = document.querySelector(".timer-card");
  if (gameActive && timeLeft <= 10) {
    timerCard.classList.add("urgent");
  } else {
    timerCard.classList.remove("urgent");
  }
}

// ----------------------
// 13. RENDERING & HELPERS
// ----------------------
function renderAll(comparingIndices = [], swappingIndices = [], foundIndices = []) {
  renderClassroom(comparingIndices, swappingIndices, foundIndices);
  renderQueue();
  renderStack();
  updateSelectionHint();
}

function renderClassroom(comparingIndices = [], swappingIndices = [], foundIndices = []) {
  classroomGrid.innerHTML = "";

  for (let i = 0; i < classroomArray.length; i++) {
    const roll = classroomArray[i];
    const seat = document.createElement("div");
    seat.className = "seat-card";

    if (roll === null) {
      seat.classList.add("empty-seat");
    } else {
      seat.classList.add("occupied");
    }

    if (selectedSeats.indexOf(i) !== -1) seat.classList.add("selected");
    if (comparingIndices.indexOf(i) !== -1) seat.classList.add("comparing");
    if (swappingIndices.indexOf(i) !== -1) seat.classList.add("swapping");
    if (foundIndices.indexOf(i) !== -1) seat.classList.add("found");

    seat.innerHTML = `
      <span class="seat-index">Seat ${i}</span>
      <span class="seat-roll">${roll !== null ? "#" + roll : "Empty"}</span>
    `;

    seat.addEventListener("click", () => toggleSeatSelection(i));
    classroomGrid.appendChild(seat);
  }

  const formatted = classroomArray.map((v) => (v === null ? "null" : v)).join(", ");
  arrayDisplay.textContent = `[${formatted}]`;
}

function renderQueue() {
  queueContainer.innerHTML = "";
  queueSizeDisplay.textContent = entryQueue.length;
  queueFrontDisplay.textContent = entryQueue.length > 0 ? "0" : "-1";
  queueRearDisplay.textContent = entryQueue.length > 0 ? String(entryQueue.length - 1) : "-1";

  if (entryQueue.length === 0) {
    queueContainer.innerHTML = '<div class="empty-msg">Queue is empty</div>';
    return;
  }

  for (let i = 0; i < entryQueue.length; i++) {
    const item = document.createElement("div");
    item.className = "queue-item";
    const isFront = i === 0;
    const isRear = i === entryQueue.length - 1;
    if (isFront) item.classList.add("is-front");
    if (isRear) item.classList.add("is-rear");

    let label = "";
    if (isFront && isRear) label = "FRONT & REAR";
    else if (isFront) label = "FRONT";
    else if (isRear) label = "REAR";

    item.innerHTML = `
      <span>#${entryQueue[i]}</span>
      ${label ? `<span class="pointer-badge">${label}</span>` : ""}
    `;
    queueContainer.appendChild(item);
  }
}

function renderStack() {
  stackContainer.innerHTML = "";
  stackSizeDisplay.textContent = tempStack.length;
  stackTopDisplay.textContent = tempStack.length > 0 ? String(tempStack.length - 1) : "-1";

  if (tempStack.length === 0) {
    stackContainer.innerHTML = '<div class="empty-msg">Stack is empty</div>';
    return;
  }

  for (let i = 0; i < tempStack.length; i++) {
    const item = document.createElement("div");
    item.className = "stack-item";
    const isTop = i === tempStack.length - 1;
    if (isTop) item.classList.add("is-top");

    item.innerHTML = `
      <span>#${tempStack[i]}</span>
      ${isTop ? '<span class="pointer-badge">TOP</span>' : ""}
    `;
    stackContainer.appendChild(item);
  }
}

function toggleSeatSelection(index) {
  if (isSorting) return;
  const pos = selectedSeats.indexOf(index);
  if (pos !== -1) {
    selectedSeats.splice(pos, 1);
  } else {
    if (selectedSeats.length >= 2) {
      selectedSeats.shift();
    }
    selectedSeats.push(index);
  }
  renderClassroom();
  updateSelectionHint();
}

function updateSelectionHint() {
  if (selectedSeats.length === 0) {
    selectionHint.textContent = "Click a seat to select it for PUSH or SWAP.";
  } else if (selectedSeats.length === 1) {
    selectionHint.textContent = `Selected Seat ${selectedSeats[0]} (Ready for PUSH, or select 1 more for SWAP).`;
  } else {
    selectionHint.textContent = `Selected Seats ${selectedSeats[0]} & ${selectedSeats[1]} (Ready for SWAP).`;
  }
}

function checkIfSortedAscending() {
  for (let i = 0; i < classroomArray.length; i++) {
    if (classroomArray[i] === null) return false;
    if (i > 0 && classroomArray[i] < classroomArray[i - 1]) return false;
  }
  return true;
}

function rollExistsAnywhere(roll) {
  for (let i = 0; i < classroomArray.length; i++) {
    if (classroomArray[i] === roll) return true;
  }
  for (let i = 0; i < entryQueue.length; i++) {
    if (entryQueue[i] === roll) return true;
  }
  for (let i = 0; i < tempStack.length; i++) {
    if (tempStack[i] === roll) return true;
  }
  return false;
}

function generateUniqueRoll() {
  let roll;
  do {
    roll = Math.floor(Math.random() * 90) + 101;
  } while (rollExistsAnywhere(roll));
  return roll;
}

function updateStatus(msg) {
  statusMessage.textContent = msg;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
