let selectedWeekday = new Date().getDay();

const activeWorkoutEntries = [];

let workoutActive = false;

let activeProgram = null;
let lastSelectedExercise = "";

let workoutStartTime = null;

let sessionEntries = [];

let workoutInterval = null;

let sessionStartTime = null;

const workoutSessions =
    JSON.parse(localStorage.getItem("forgeSessions")) || [];

function startWorkout() {

    if (!workoutActive) {

        workoutActive = true;
        activeProgram = programSelect.value !== ""
    ? JSON.parse(JSON.stringify(
        trainingPrograms[Number(programSelect.value)]
    ))
    : null;
        document.getElementById(
    "activeWorkoutIndicator"
).hidden = false;
        sessionStartTime = Date.now();
        document.getElementById("finishWorkout").textContent =
    "Lopeta harjoitus";
        activeWorkoutEntries.length = 0;

        updateActiveWorkoutStats();

        renderActiveWorkout();

        workoutStartTime = Date.now();

        sessionEntries = [];

        document.getElementById("sessionSets").textContent = 0;

        document.getElementById("workoutStatus").textContent =
            "Treeni käynnissä";

        startWorkoutTimer();

    }

    const trainingButton = document.querySelector(
        '.nav-button[data-page="training"]'
    );

    trainingButton.click();

    document.getElementById("workoutSummary").hidden = true;

}

const button = document.getElementById("startWorkout");

button.addEventListener("click", startTodayWorkout);

const exerciseName = "Penkkipunnerrus";

const trainingWeight = 85;

const trainingReps = 6;

const trainingSets = 3;

const totalVolume = trainingWeight * trainingReps * trainingSets;

console.log("Exercise:", exerciseName);

console.log("Total volume:", totalVolume, "kg");

const workoutEntries = JSON.parse(localStorage.getItem("forgeWorkouts")) || [];

const workoutForm = document.getElementById("workoutForm");

workoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const exercise = document.getElementById("exerciseInput").value;

    const weight = Number(document.getElementById("weightInput").value);

    const reps = Number(document.getElementById("repsInput").value);

    const volume = weight * reps;

    const workout = {
    exercise: exercise,
    weight: weight,
    reps: reps,
    volume: volume,
    date: new Date().toISOString()
};

    workoutEntries.push(workout);
    if (workoutActive) {

    activeWorkoutEntries.push(workout);

    updateExerciseSetTracker();

    updateActiveWorkoutStats();

    renderActiveWorkout();

    showToast("Sarja tallennettu");

}

    if (workoutActive) {

    sessionEntries.push(workout);

    document.getElementById("sessionSets").textContent =
        sessionEntries.length;

    startRestTimer();
}

    localStorage.setItem("forgeWorkouts", JSON.stringify(workoutEntries));

    renderWorkoutHistory();
    updateStats();

    console.log(workoutEntries);

const result = document.getElementById("resultMessage");

result.textContent = exercise + ": " + weight + " kg × " + reps + " reps = " + volume + " kg";

advanceToNextExercise();

});

function renderWorkoutHistory() {

    const history = document.getElementById("workoutHistory");

    history.innerHTML = "";

    for (
        let i = workoutEntries.length - 1;
         i >= 0;
          i--
    
    )   {

        const workout = workoutEntries[i];

        const entry = document.createElement("div");
        entry.className = "workout-entry";

        const info = document.createElement("span");

        info.textContent = workout.exercise + " – " +
            workout.weight + " kg × " +
            workout.reps + " toistoa";
        
        const dateText = document.createElement("small");

if (workout.date) {

    dateText.textContent =
        new Date(workout.date).toLocaleDateString("fi-FI");

} else {

    dateText.textContent = "Ei päivämäärää";

}

dateText.className = "workout-date";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Poista";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {

            deleteWorkout(i);

        });

        const details = document.createElement("div");

details.appendChild(info);
details.appendChild(dateText);

entry.appendChild(details);
entry.appendChild(deleteButton);

        history.appendChild(entry);

    }
}

function updateStats() {

    let volumeSum = 0;
    let repsSum = 0;

    for (const workout of workoutEntries) {

        volumeSum += workout.volume;
        repsSum += workout.reps;

    }

    document.getElementById("totalSets").textContent =
        workoutEntries.length;

    document.getElementById("totalVolume").textContent =
        volumeSum.toLocaleString("fi-FI") + " kg";

    document.getElementById("totalReps").textContent =
        repsSum;

const lastWorkout = document.getElementById("lastWorkout");

if (workoutEntries.length > 0) {

    const last = workoutEntries[workoutEntries.length - 1];

    lastWorkout.textContent = last.exercise + " – " +
        last.weight + " kg × " +
        last.reps + " toistoa";

} else {

    lastWorkout.textContent = "Ei harjoituksia";

}
document.getElementById("weeklyWorkouts").textContent =
    getWeeklyWorkouts();

renderPersonalRecords();

updateProgressOptions();
renderProgressChart();

}

function deleteWorkout(index) {

    workoutEntries.splice(index, 1);

    localStorage.setItem("forgeWorkouts",
        JSON.stringify(workoutEntries));
    
    renderWorkoutHistory();
    updateStats();
}

 function getWeeklyWorkouts() {

    const weekStart = new Date();

    weekStart.setHours(0, 0, 0, 0);

    const day = weekStart.getDay();

    weekStart.setDate(
        weekStart.getDate() - ((day + 6) % 7)
    );

    const weeklyEntries = workoutEntries.filter(function(workout) {

        return workout.date &&
            new Date(workout.date) >= weekStart;

    });

    const trainingDays = new Set();

    for (const workout of weeklyEntries) {

        const date = new Date(workout.date)
            .toLocaleDateString("fi-FI");

        trainingDays.add(date);

    }

    return trainingDays.size;

}     
      
const trainingPrograms =
    JSON.parse(localStorage.getItem("forgePrograms")) || [

    {
        name: "Ylävartalo",
        exercises: [
            { name: "Penkkipunnerrus", sets: 4, reps: 6 },
            { name: "Leuanveto", sets: 3, reps: 8 },
            { name: "Pystypunnerrus", sets: 3, reps: 10 }
        ]
    },

    {
        name: "Alavartalo",
        exercises: [
            { name: "Kyykky", sets: 4, reps: 6 },
            { name: "Romanialainen maastaveto", sets: 3, reps: 8 },
            { name: "Jalkaprässi", sets: 3, reps: 12 }
        ]
    }

];

const programSelect = document.getElementById("programSelect");

function updateProgramSelect() {

    programSelect.innerHTML =
        '<option value="">Valitse harjoitusohjelma</option>';

    document.getElementById("programDetails").innerHTML = "";

    for (let i = 0; i < trainingPrograms.length; i++) {

        const option = document.createElement("option");

        option.value = i;

        option.textContent = trainingPrograms[i].name;

        programSelect.appendChild(option);

    }

}

updateProgramSelect();


programSelect.addEventListener("change", function() {

    const details = document.getElementById("programDetails");

    details.innerHTML = "";

    if (programSelect.value === "") {
        return;
    }

    const selectedIndex = Number(programSelect.value);

    const program = trainingPrograms[selectedIndex];

    for (const exercise of program.exercises) {

        const entry = document.createElement("div");

        entry.className = "program-exercise";

        entry.textContent = exercise.name + " – " +
    exercise.sets + " × " +
    formatProgramReps(exercise);

        const selectButton = document.createElement("button");

        selectButton.textContent = "Valitse";
        selectButton.className = "exercise-button";

        selectButton.addEventListener("click", function() {

            document.getElementById("exerciseInput").value =
                exercise.name;

            document.getElementById("repsInput").value =
                exercise.reps;

            document.querySelector(
    '.nav-button[data-page="training"]'
).click();

            document.getElementById("weightInput").focus();
            updatePreviousPerformance();
            updateProgressFeedback();
            updateExerciseSetTracker();

        });

        entry.appendChild(selectButton);
        details.appendChild(entry);

    }

});


const exerciseLibrary = [

    // RINTA

    { name: "Penkkipunnerrus", muscle: "Rinta" },
    { name: "Penkkipunnerrus käsipainoilla", muscle: "Rinta" },
    { name: "Penkkipunnerrus Smith-laitteessa", muscle: "Rinta" },
    { name: "Vinopenkkipunnerrus", muscle: "Rinta" },
    { name: "Vinopenkkipunnerrus käsipainoilla", muscle: "Rinta" },
    { name: "Vinopenkkipunnerrus Smith-laitteessa", muscle: "Rinta" },
    { name: "Alaviistopenkkipunnerrus", muscle: "Rinta" },
    { name: "Rintapunnerrus laitteessa", muscle: "Rinta" },
    { name: "Pec deck", muscle: "Rinta" },
    { name: "Ristikkäistalja", muscle: "Rinta" },
    { name: "Ristikkäistalja alhaalta", muscle: "Rinta" },
    { name: "Vipunostot rinnalle käsipainoilla", muscle: "Rinta" },
    { name: "Punnerrus", muscle: "Rinta" },
    { name: "Dippi", muscle: "Rinta" },

    // SELKÄ

    { name: "Maastaveto", muscle: "Selkä" },
    { name: "Leuanveto", muscle: "Selkä" },
    { name: "Leuanveto vastaotteella", muscle: "Selkä" },
    { name: "Leuanveto lisäpainolla", muscle: "Selkä" },
    { name: "Avustettu leuanveto", muscle: "Selkä" },
    { name: "Ylätalja", muscle: "Selkä" },
    { name: "Ylätalja kapealla otteella", muscle: "Selkä" },
    { name: "Ylätalja vastaotteella", muscle: "Selkä" },
    { name: "Ylätalja yhdellä kädellä", muscle: "Selkä" },
    { name: "Kulmasoutu", muscle: "Selkä" },
    { name: "Kulmasoutu käsipainolla", muscle: "Selkä" },
    { name: "Kulmasoutu Smith-laitteessa", muscle: "Selkä" },
    { name: "Alatalja", muscle: "Selkä" },
    { name: "Alatalja yhdellä kädellä", muscle: "Selkä" },
    { name: "T-kulmasoutu", muscle: "Selkä" },
    { name: "Rintatuettu soutu", muscle: "Selkä" },
    { name: "Suorin käsin ylätalja", muscle: "Selkä" },
    { name: "Selänojennus", muscle: "Selkä" },

    // JALAT

    { name: "Kyykky", muscle: "Jalat" },
    { name: "Etukyykky", muscle: "Jalat" },
    { name: "Hack kyykky", muscle: "Jalat" },
    { name: "Kyykky Smith-laitteessa", muscle: "Jalat" },
    { name: "Goblet-kyykky", muscle: "Jalat" },
    { name: "Jalkaprässi", muscle: "Jalat" },
    { name: "Jalkaprässi yhdellä jalalla", muscle: "Jalat" },
    { name: "Bulgarialainen askelkyykky", muscle: "Jalat" },
    { name: "Askelkyykky", muscle: "Jalat" },
    { name: "Askelkyykky taakse", muscle: "Jalat" },
    { name: "Korokkeelle nousu", muscle: "Jalat" },
    { name: "Romanialainen maastaveto", muscle: "Jalat" },
    { name: "Yhden jalan romanialainen maastaveto", muscle: "Jalat" },
    { name: "Sumomaastaveto", muscle: "Jalat" },
    { name: "Reiden ojennus", muscle: "Jalat" },
    { name: "Reiden koukistus", muscle: "Jalat" },
    { name: "Reiden koukistus istuen", muscle: "Jalat" },
    { name: "Nordic hamstring curl", muscle: "Jalat" },
    { name: "Hip thrust", muscle: "Jalat" },
    { name: "Pakarasilta", muscle: "Jalat" },
    { name: "Lonkan loitonnus", muscle: "Jalat" },
    { name: "Lonkan lähennys", muscle: "Jalat" },
    { name: "Pohjenousu", muscle: "Jalat" },
    { name: "Pohjenousu istuen", muscle: "Jalat" },

    // OLKAPÄÄT

    { name: "Pystypunnerrus", muscle: "Olkapäät" },
    { name: "Pystypunnerrus käsipainoilla", muscle: "Olkapäät" },
    { name: "Pystypunnerrus Smith-laitteessa", muscle: "Olkapäät" },
    { name: "Pystypunnerrus laitteessa", muscle: "Olkapäät" },
    { name: "Arnold-punnerrus", muscle: "Olkapäät" },
    { name: "Vipunostot", muscle: "Olkapäät" },
    { name: "Vipunostot taljassa", muscle: "Olkapäät" },
    { name: "Vipunostot laitteessa", muscle: "Olkapäät" },
    { name: "Vipunostot eteen", muscle: "Olkapäät" },
    { name: "Vipunostot taakse", muscle: "Olkapäät" },
    { name: "Reverse pec deck", muscle: "Olkapäät" },
    { name: "Face pull", muscle: "Olkapäät" },
    { name: "Pystysoutu", muscle: "Olkapäät" },

    // KÄDET

    { name: "Hauiskääntö", muscle: "Kädet" },
    { name: "Hauiskääntö käsipainoilla", muscle: "Kädet" },
    { name: "Hauiskääntö EZ-tangolla", muscle: "Kädet" },
    { name: "Hauiskääntö taljassa", muscle: "Kädet" },
    { name: "Hauiskääntö vinopenkillä", muscle: "Kädet" },
    { name: "Hauiskääntö Scott-penkillä", muscle: "Kädet" },
    { name: "Hauiskääntö laitteessa", muscle: "Kädet" },
    { name: "Keskitetty hauiskääntö", muscle: "Kädet" },
    { name: "Hammer-kääntö", muscle: "Kädet" },
    { name: "Hammer-kääntö taljassa", muscle: "Kädet" },
    { name: "Ojentajapunnerrus", muscle: "Kädet" },
    { name: "Ojentajapunnerrus köydellä", muscle: "Kädet" },
    { name: "Ojentajapunnerrus yhdellä kädellä", muscle: "Kädet" },
    { name: "Ojentajapunnerrus pään yli taljassa", muscle: "Kädet" },
    { name: "Ojentajapunnerrus pään yli käsipainolla", muscle: "Kädet" },
    { name: "Ranskalainen punnerrus", muscle: "Kädet" },
    { name: "Kapea penkkipunnerrus", muscle: "Kädet" },
    { name: "Rannekääntö", muscle: "Kädet" },
    { name: "Käänteinen hauiskääntö", muscle: "Kädet" },

    // KESKIVARTALO

    { name: "Vatsarutistus", muscle: "Keskivartalo" },
    { name: "Vatsarutistus taljassa", muscle: "Keskivartalo" },
    { name: "Vatsarutistus laitteessa", muscle: "Keskivartalo" },
    { name: "Istumaannousu", muscle: "Keskivartalo" },
    { name: "Jalkojen nosto", muscle: "Keskivartalo" },
    { name: "Jalkojen nosto roikkuen", muscle: "Keskivartalo" },
    { name: "Polvien nosto roikkuen", muscle: "Keskivartalo" },
    { name: "Vatsarulla", muscle: "Keskivartalo" },
    { name: "Lankku", muscle: "Keskivartalo" },
    { name: "Sivulankku", muscle: "Keskivartalo" },
    { name: "Russian twist", muscle: "Keskivartalo" },
    { name: "Pallof press", muscle: "Keskivartalo" }

];

exerciseLibrary.sort(function(a, b) {

    return a.name.localeCompare(b.name, "fi");

});

function renderExerciseLibrary() {

    const search = document.getElementById("exerciseSearch")
        .value.toLowerCase();

    const muscle = document.getElementById("muscleFilter").value;

    const list = document.getElementById("exerciseList");

    list.innerHTML = "";

    const filteredExercises = exerciseLibrary.filter(function(exercise) {

        const searchableText =
    (exercise.name + " " + exercise.muscle)
        .toLowerCase();

const searchWords = search.trim().split(/\s+/);

const matchesSearch = searchWords.every(function(word) {

    return searchableText.includes(word);

});

        const matchesMuscle =
            muscle === "" || exercise.muscle === muscle;

        return matchesSearch && matchesMuscle;

    });

    for (const exercise of filteredExercises) {

        const entry = document.createElement("div");

        entry.className = "program-exercise";

        const exerciseInfo = document.createElement("div");
exerciseInfo.className = "exercise-info";

const exerciseName = document.createElement("span");
exerciseName.className = "exercise-name";
exerciseName.textContent = exercise.name;

const exerciseMuscle = document.createElement("span");
exerciseMuscle.className = "exercise-muscle";
exerciseMuscle.textContent = exercise.muscle;

exerciseInfo.appendChild(exerciseName);
exerciseInfo.appendChild(exerciseMuscle);

entry.appendChild(exerciseInfo);

        const selectButton = document.createElement("button");

        selectButton.textContent = "Valitse";
        selectButton.className = "exercise-button";

        selectButton.addEventListener("click", function() {

            document.getElementById("exerciseInput").value =
                exercise.name;

document.querySelector(
    '.nav-button[data-page="training"]'
).click();

            document.getElementById("weightInput").focus();
            updatePreviousPerformance();
            updateProgressFeedback();
            updateExerciseSetTracker();

        });

        // Kuvahakupainike

const imageButton = document.createElement("a");

imageButton.className = "exercise-image-button";

imageButton.href =
    "https://www.google.com/search?tbm=isch&q=" +
    encodeURIComponent(
        exercise.name + " kuntosali suoritustekniikka"
    );

imageButton.target = "_blank";
imageButton.rel = "noopener noreferrer";

imageButton.setAttribute(
    "aria-label",
    "Kuvahaku: " + exercise.name
);

imageButton.title = "Näytä kuvia liikkeestä";

imageButton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg"
        width="16" height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <path d="m21 15-5-5L5 21"/>
    </svg>
`;

// Painikkeiden yhteinen säiliö

const exerciseActions = document.createElement("div");

exerciseActions.className = "exercise-actions";

exerciseActions.appendChild(imageButton);
exerciseActions.appendChild(selectButton);

entry.appendChild(exerciseActions);
list.appendChild(entry);

    }

}
document.getElementById("exerciseSearch")
    .addEventListener("input", renderExerciseLibrary);

document.getElementById("muscleFilter")
    .addEventListener("change", renderExerciseLibrary);

renderExerciseLibrary();

function calculateOneRepMax(weight, reps) {

    if (reps === 1) {
        return weight;
    }

    return weight * (1 + reps / 30);

}


function renderPersonalRecords() {

    const container = document.getElementById("personalRecords");

    container.innerHTML = "";

    const records = new Map();

    for (const workout of workoutEntries) {

        const name = workout.exercise;

        const estimatedMax = calculateOneRepMax(
            workout.weight, workout.reps
        );

        if (!records.has(name)) {

            records.set(name, {
                maxWeight: 0,
                maxOneRep: 0
            });

        }

        const record = records.get(name);

        record.maxWeight = Math.max(
            record.maxWeight, workout.weight
        );

        record.maxOneRep = Math.max(
            record.maxOneRep, estimatedMax
        );

    }

    for (const [name, record] of records) {

        const entry = document.createElement("div");

        entry.className = "record-card";

        const heading = document.createElement("h3");
        heading.textContent = name;

        const weightText = document.createElement("p");
        weightText.textContent =
            "Suurin paino: " + record.maxWeight + " kg";

        const maxText = document.createElement("p");
        maxText.textContent =
            "Arvioitu 1RM: " + record.maxOneRep.toFixed(1) + " kg";

        entry.appendChild(heading);
        entry.appendChild(weightText);
        entry.appendChild(maxText);

        container.appendChild(entry);

    }

}

let progressChart = null;
function updateProgressOptions() {

    const select = document.getElementById("progressExercise");

    const previousSelection = select.value;

    select.innerHTML =
        '<option value="">Valitse liike</option>';

    const exercises = new Set();

    for (const workout of workoutEntries) {

        exercises.add(workout.exercise);

    }

    for (const exercise of exercises) {

        const option = document.createElement("option");

        option.value = exercise;
        option.textContent = exercise;

        select.appendChild(option);

    }

    if (exercises.has(previousSelection)) {

        select.value = previousSelection;

    }

}

function renderProgressChart() {

    const exercise = document
        .getElementById("progressExercise").value;

    if (progressChart) {

        progressChart.destroy();
        progressChart = null;

    }

    if (exercise === "") {
        return;
    }

    const entries = workoutEntries.filter(function(workout) {

        return workout.exercise === exercise;

    });

    const labels = entries.map(function(workout, index) {

        if (workout.date) {

            return new Date(workout.date)
                .toLocaleDateString("fi-FI");

        }

        return "Sarja " + (index + 1);

    });

    const weights = entries.map(function(workout) {

        return workout.weight;

    });

    const estimatedMaxes = entries.map(function(workout) {

        return calculateOneRepMax(
            workout.weight, workout.reps
        );

    });

    progressChart = new Chart(
        document.getElementById("progressChart"),
        {
            type: "line",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Paino (kg)",
                        data: weights,
                        borderColor: "#ef3338",
                        tension: 0.3
                    },
                    {
                        label: "Arvioitu 1RM (kg)",
                        data: estimatedMaxes,
                        borderColor: "#9298a5",
                        tension: 0.3
                    }
                ]
            },

            options: {
                responsive: true,

                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        }
    );

}

document.getElementById("progressExercise")
    .addEventListener("change", renderProgressChart);

updateProgressOptions();
renderProgressChart();

function showPage(pageId) {

    const pages = document.querySelectorAll(".page");

    for (const page of pages) {

        page.classList.remove("active");

    }

    const selectedPage = document.getElementById(pageId);

    selectedPage.classList.add("active");

}
const navButtons = document.querySelectorAll(".nav-button");

for (const navButton of navButtons) {

    navButton.addEventListener("click", function() {

        const pageId = navButton.dataset.page;

        showPage(pageId);

        for (const button of navButtons) {

            button.classList.remove("active");

        }

        navButton.classList.add("active");

    });

}
function startWorkoutTimer() {

    updateWorkoutTimer();

    workoutInterval = setInterval(updateWorkoutTimer, 1000);

}


function updateWorkoutTimer() {

    const elapsed = Math.floor(
        (Date.now() - workoutStartTime) / 1000
    );

    const minutes = Math.floor(elapsed / 60);

    const seconds = elapsed % 60;

    const time =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");

    document.getElementById(
        "workoutTimer"
    ).textContent = time;

    document.getElementById(
        "headerWorkoutTimer"
    ).textContent = time;

}


function finishWorkout() {

    if (!workoutActive) {
        return;
    }

    workoutActive = false;
    activeProgram = null;
    updateExerciseSetTracker();
    document.getElementById(
    "activeWorkoutIndicator"
).hidden = true;
    document.getElementById("finishWorkout").textContent =
    "+ Aloita uusi harjoitus";

    clearInterval(workoutInterval);

    workoutInterval = null;

    document.getElementById("workoutStatus").textContent =
        "Treeni päättynyt";

    clearInterval(restInterval);

    restInterval = null;

    showWorkoutSummary();

    saveWorkoutSession();

    renderWorkoutDiary();

    updatePreviousPerformance();

    updateProgressFeedback();

    updateWeeklyAnalytics();

    renderWeeklyVolumeChart();

    if (activeWorkoutEntries.length > 0) {

    showToast("Harjoitus tallennettu");

} else {

    showToast("Harjoitus päättynyt ilman sarjoja");

}

}

document.getElementById("finishWorkout")
    .addEventListener("click", function() {

        if (workoutActive) {

            finishWorkout();

        } else {

            startWorkout();

        }

    });


let restDuration = 120;

let restRemaining = 120;

let restInterval = null;

let restEndTime = null;

function updateRestDisplay() {

    const minutes = Math.floor(restRemaining / 60);

    const seconds = restRemaining % 60;

    document.getElementById("restTimer").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

}

function startRestTimer() {

    clearInterval(restInterval);

    restRemaining = restDuration;

    restEndTime = Date.now() + restDuration * 1000;

    updateRestDisplay();

    restInterval = setInterval(function() {

        restRemaining = Math.max(
            0,
            Math.ceil((restEndTime - Date.now()) / 1000)
        );

        updateRestDisplay();

        if (restRemaining === 0) {

            clearInterval(restInterval);

            restInterval = null;

            document.getElementById("restTimer").textContent =
                "Valmis!";

        }

    }, 1000);

}

const restButtons = document.querySelectorAll(".rest-controls .rest-button");

for (const restButton of restButtons) {

    restButton.addEventListener("click", function() {

        clearInterval(restInterval);

        restInterval = null;

        restDuration = Number(restButton.dataset.seconds);

        restRemaining = restDuration;

        updateRestDisplay();

        for (const button of restButtons) {

            button.classList.remove("active");

        }

        restButton.classList.add("active");

    });

}

document.getElementById("startRest")
    .addEventListener("click", startRestTimer);

document.getElementById("stopRest")
    .addEventListener("click", function() {

        clearInterval(restInterval);

        restInterval = null;

    });

    renderWorkoutHistory();
updateStats();

function updateActiveWorkoutStats() {

    let volume = 0;
    let reps = 0;

    for (const workout of activeWorkoutEntries) {

        volume += workout.volume;
        reps += workout.reps;

    }

    document.getElementById("activeSets").textContent =
        activeWorkoutEntries.length;

    document.getElementById("activeVolume").textContent =
        volume.toLocaleString("fi-FI") + " kg";

    document.getElementById("activeReps").textContent =
        reps;

}

function renderActiveWorkout() {

    const list = document.getElementById("activeWorkoutList");

    list.innerHTML = "";

    for (const workout of activeWorkoutEntries) {

        const entry = document.createElement("div");

        entry.className = "workout-entry";

        entry.textContent =
            workout.exercise + " – " +
            workout.weight + " kg × " +
            workout.reps + " toistoa";

        list.appendChild(entry);

    }

}

function showWorkoutSummary() {

    let volume = 0;
    let reps = 0;

    const exercises = new Set();

    for (const workout of activeWorkoutEntries) {

        volume += workout.volume;

        reps += workout.reps;

        exercises.add(workout.exercise);

    }

    document.getElementById("summarySets").textContent =
        "Suoritetut sarjat: " + activeWorkoutEntries.length;

    document.getElementById("summaryVolume").textContent =
        "Kokonaisvolyymi: " +
        volume.toLocaleString("fi-FI") + " kg";

    document.getElementById("summaryReps").textContent =
        "Toistot yhteensä: " + reps;

    document.getElementById("summaryExercises").textContent =
        "Eri liikkeet: " + exercises.size;

    document.getElementById("workoutSummary").hidden = false;

}

function saveWorkoutSession() {

    if (activeWorkoutEntries.length === 0) {
        return;
    }

    let volume = 0;
    let reps = 0;

    for (const workout of activeWorkoutEntries) {

        volume += workout.volume;
        reps += workout.reps;

    }
    const duration = Math.floor(
    (Date.now() - sessionStartTime) / 1000
);
    const session = {

        id: Date.now(),

        date: new Date().toISOString(),

        duration: duration,

        sets: activeWorkoutEntries.length,

        volume: volume,

        reps: reps,

        exercises: [...activeWorkoutEntries]

    };

    workoutSessions.push(session);

    localStorage.setItem(
        "forgeSessions",
        JSON.stringify(workoutSessions)
    );

}

function formatDuration(seconds) {

    const hours = Math.floor(seconds / 3600);

    const minutes = Math.floor(
        (seconds % 3600) / 60
    );

    const remainingSeconds = seconds % 60;

    if (hours > 0) {

        return hours + " h " + minutes + " min";

    }

    return minutes + " min " +
        remainingSeconds + " s";

}

function renderWorkoutDiary() {

    const diary =
        document.getElementById("workoutDiary");

    diary.innerHTML = "";

    if (workoutSessions.length === 0) {

        diary.textContent =
            "Ei vielä tallennettuja harjoituksia.";

        return;

    }

    for (
        let i = workoutSessions.length - 1;
        i >= 0;
        i--
    ) {

        const session = workoutSessions[i];

        const card = document.createElement("details");

        card.className = "session-card";

        const summary = document.createElement("summary");

        summary.innerHTML = `
            <div class="session-heading">

    <div class="session-date">
        ${new Date(session.date)
            .toLocaleDateString("fi-FI")}
    </div>

    <h3>Harjoitus ${i + 1}</h3>

</div>

            <div class="session-stats">

                <div>
                    <small>Kesto</small>
                    <strong>
                        ${formatDuration(session.duration || 0)}
                    </strong>
                </div>

                <div>
                    <small>Sarjat</small>
                    <strong>${session.sets}</strong>
                </div>

                <div>
                    <small>Volyymi</small>
                    <strong>
                        ${session.volume.toLocaleString("fi-FI")} kg
                    </strong>
                </div>

            </div>
        `;

        card.appendChild(summary);

        const exercises =
            document.createElement("div");

        exercises.className = "session-exercises";

        for (const workout of [...session.exercises].reverse()) {

            const entry = document.createElement("div");

            entry.className = "workout-entry";

            entry.textContent =
                workout.exercise + " – " +
                workout.weight + " kg × " +
                workout.reps + " toistoa";

            exercises.appendChild(entry);

        }

        card.appendChild(exercises);

        diary.appendChild(card);

    }

}

renderWorkoutDiary();

let editingProgramIndex = null;

const programEditor =
    document.getElementById("programEditor");

function openProgramEditor() {

    editingProgramIndex = null;

    document.getElementById("programName").value = "";

    document.getElementById("programDay").value = "";

    document.getElementById("programExerciseRows").innerHTML = "";

    programEditor.hidden = false;

    addProgramExerciseRow();

}

document.getElementById("newProgram")
    .addEventListener("click", openProgramEditor);

    function addProgramExerciseRow(exercise = null) {

    const row = document.createElement("div");

    row.className = "program-editor-row";

    row.innerHTML = `
    <select class="program-exercise-name"></select>

    <div class="program-number-fields">

        <label>
            Sarjat
            <input
                class="program-sets"
                type="number"
                min="1"
                value="3"
            >
        </label>

        <label>
            Toistot min.
            <input
                class="program-reps"
                type="number"
                min="1"
                value="8"
            >
        </label>

        <label>
            Toistot max.
            <input
                class="program-reps-max"
                type="number"
                min="1"
                value="12"
            >
        </label>

    </div>

    <button type="button" class="delete-button">
        Poista
    </button>
`;

    const select = row.querySelector(
        ".program-exercise-name"
    );

    for (const item of exerciseLibrary) {

        const option = document.createElement("option");

        option.value = item.name;
        option.textContent = item.name;

        select.appendChild(option);

    }

    if (exercise) {

        select.value = exercise.name;

        row.querySelector(".program-sets").value =
            exercise.sets;

        row.querySelector(".program-reps").value =
            exercise.reps;
        row.querySelector(".program-reps-max").value =
    exercise.repsMax ?? exercise.reps;

    }

    row.querySelector(".delete-button")
        .addEventListener("click", function() {

            row.remove();

        });

    document.getElementById("programExerciseRows")
        .appendChild(row);

}

document.getElementById("addProgramExercise")
    .addEventListener("click", function() {

        addProgramExerciseRow();

    });

    function saveProgram() {

    const name = document.getElementById(
        "programName"
    ).value.trim();

    const rows = document.querySelectorAll(
        ".program-editor-row"
    );

    const exercises = [];

    if (name === "" || rows.length === 0) {

        alert("Anna ohjelmalle nimi ja lisää vähintään yksi liike.");

        return;

    }

    for (const row of rows) {

        const exercise = {

            name: row.querySelector(
                ".program-exercise-name"
            ).value,

            sets: Number(
                row.querySelector(".program-sets").value
            ),

            reps: Number(
    row.querySelector(".program-reps").value
),

repsMax: Number(
    row.querySelector(".program-reps-max").value
)

        };

        if (
    !Number.isInteger(exercise.sets) ||
    !Number.isInteger(exercise.reps) ||
    !Number.isInteger(exercise.repsMax) ||
    exercise.sets < 1 ||
    exercise.reps < 1 ||
    exercise.repsMax < exercise.reps
) {

            alert("Tarkista sarja- ja toistomäärät.");

            return;

        }

        exercises.push(exercise);

    }

    const program = {

    name: name,

    day: document.getElementById("programDay").value,

    exercises: exercises

    };

    if (editingProgramIndex === null) {

        trainingPrograms.push(program);

    } else {

        trainingPrograms[editingProgramIndex] = program;

    }

    localStorage.setItem(
        "forgePrograms",
        JSON.stringify(trainingPrograms)
    );

    programEditor.hidden = true;

    renderCustomPrograms();

    updateProgramSelect();

    showToast("Harjoitusohjelma tallennettu");

}

document.getElementById("saveProgram")
    .addEventListener("click", saveProgram);

document.getElementById("cancelProgram")
    .addEventListener("click", function() {

        programEditor.hidden = true;

    });

    function renderCustomPrograms() {

        if (
    document.getElementById("weeklyCalendar") &&
    typeof selectedWeekday !== "undefined"
) {
    renderWeeklyCalendar();

    updateTodayWorkout();
}

    const list = document.getElementById(
        "customProgramList"
    );

    list.innerHTML = "";

    for (let i = 0; i < trainingPrograms.length; i++) {

        const program = trainingPrograms[i];

        const card = document.createElement("details");

        card.className = "custom-program-card";

        const summary = document.createElement("summary");

        let totalSets = 0;

        for (const exercise of program.exercises) {

            totalSets += exercise.sets;

        }

        const heading = document.createElement("h3");

        const weekdays = [
    "Sunnuntai",
    "Maanantai",
    "Tiistai",
    "Keskiviikko",
    "Torstai",
    "Perjantai",
    "Lauantai"
];

const dayName =
    program.day !== undefined && program.day !== ""
        ? weekdays[Number(program.day)]
        : "";

heading.textContent = dayName
    ? dayName + " – " + program.name
    : program.name;

        const info = document.createElement("small");

        info.textContent =
            program.exercises.length + " liikettä · " +
            totalSets + " sarjaa";

        summary.appendChild(heading);
        summary.appendChild(info);

        card.appendChild(summary);

        for (const exercise of program.exercises) {

            const row = document.createElement("div");

            row.className = "program-exercise";

            row.textContent =
    exercise.name + " – " +
    exercise.sets + " × " +
    formatProgramReps(exercise);

            card.appendChild(row);

        }

        const controls = document.createElement("div");

        controls.className = "program-actions";

        const editButton = document.createElement("button");

        editButton.className = "secondary-button";
        editButton.textContent = "Muokkaa";

        editButton.addEventListener("click", function() {

            editProgram(i);

        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";
        deleteButton.textContent = "Poista ohjelma";

        deleteButton.addEventListener("click", function() {

            deleteProgram(i);

        });

        controls.appendChild(editButton);
        controls.appendChild(deleteButton);

        card.appendChild(controls);

        list.appendChild(card);

    }

}

function editProgram(index) {

    editingProgramIndex = index;

    const program = trainingPrograms[index];

    document.getElementById("programDay").value =
    program.day ?? "";

    document.getElementById("programName").value =
        program.name;

    document.getElementById("programExerciseRows")
        .innerHTML = "";

    for (const exercise of program.exercises) {

        addProgramExerciseRow(exercise);

    }

    programEditor.hidden = false;

    programEditor.scrollIntoView({
        behavior: "smooth"
    });

}

function deleteProgram(index) {

    const confirmed = confirm(
        "Haluatko varmasti poistaa harjoitusohjelman?"
    );

    if (!confirmed) {

        return;

    }

    trainingPrograms.splice(index, 1);

    localStorage.setItem(
        "forgePrograms",
        JSON.stringify(trainingPrograms)
    );

    programEditor.hidden = true;

    editingProgramIndex = null;

    renderCustomPrograms();

    updateProgramSelect();

    showToast("Sarja poistettu");

    showToast("Harjoitusohjelma poistettu");

}

renderCustomPrograms();

function getPreviousExerciseSets(exerciseName) {

    const name = exerciseName.trim().toLowerCase();

    if (name === "") {
        return [];
    }

    const previousSession = [...workoutSessions]
        .reverse()
        .find(function(session) {

            return session.exercises.some(function(workout) {

                return workout.exercise.trim().toLowerCase() === name;

            });

        });

    if (!previousSession) {
        return [];
    }

    return previousSession.exercises.filter(function(workout) {

        return workout.exercise.trim().toLowerCase() === name;

    });

}

function getBestExerciseSet(sets) {

    if (sets.length === 0) {
        return null;
    }

    return sets.reduce(function(best, current) {

        const bestMax = calculateOneRepMax(
            best.weight,
            best.reps
        );

        const currentMax = calculateOneRepMax(
            current.weight,
            current.reps
        );

        return currentMax > bestMax ? current : best;

    });

}

function updatePreviousPerformance() {

    const exerciseName =
        document.getElementById("exerciseInput").value;

    const panel =
        document.getElementById("previousPerformance");

    const sets = getPreviousExerciseSets(exerciseName);

    const list =
        document.getElementById("previousExerciseSets");

    list.innerHTML = "";

    if (sets.length === 0) {

        panel.hidden = true;

        return;

    }

    panel.hidden = false;

    const best = getBestExerciseSet(sets);

    document.getElementById("previousWeight").textContent =
        best.weight + " kg";

    document.getElementById("previousReps").textContent =
        best.reps;

    document.getElementById("previousMax").textContent =
        calculateOneRepMax(best.weight, best.reps)
            .toFixed(1) + " kg";

    for (let i = 0; i < sets.length; i++) {

        const workout = sets[i];

        const row = document.createElement("div");

        row.className = "previous-set";

        row.textContent =
            "Sarja " + (i + 1) + " – " +
            workout.weight + " kg × " +
            workout.reps;

        list.appendChild(row);

    }

}
document.getElementById("exerciseInput")
    .addEventListener("input", updatePreviousPerformance);

    function updateProgressFeedback() {

    const exercise =
        document.getElementById("exerciseInput").value;

    const weight = Number(
        document.getElementById("weightInput").value
    );

    const reps = Number(
        document.getElementById("repsInput").value
    );

    const panel =
        document.getElementById("progressFeedback");

    const text =
        document.getElementById("progressFeedbackText");

    const previousSets = getPreviousExerciseSets(exercise);

    const best = getBestExerciseSet(previousSets);

    if (!best || weight <= 0 || reps <= 0 ||
        !Number.isInteger(reps)) {

        panel.hidden = true;

        return;

    }

    const previousMax = calculateOneRepMax(
        best.weight,
        best.reps
    );

    const currentMax = calculateOneRepMax(
        weight,
        reps
    );

    if (previousMax <= 0) {

        panel.hidden = true;

        return;

    }

    const change =
        (currentMax - previousMax) / previousMax * 100;

    panel.hidden = false;

    panel.classList.remove(
        "positive",
        "negative",
        "neutral"
    );

    if (change > 0.1) {

        text.textContent =
            "Arvioitu 1RM +" + change.toFixed(1) + " %";

        panel.classList.add("positive");

    } else if (change < -0.1) {

        text.textContent =
            "Arvioitu 1RM " + change.toFixed(1) + " %";

        panel.classList.add("negative");

    } else {

        text.textContent =
            "Sama arvioitu suorituskyky";

        panel.classList.add("neutral");

    }

}
document.getElementById("weightInput")
    .addEventListener("input", updateProgressFeedback);

document.getElementById("repsInput")
    .addEventListener("input", updateProgressFeedback);

document.getElementById("exerciseInput")
    .addEventListener("input", updateProgressFeedback);

updatePreviousPerformance();
updateProgressFeedback();

document.getElementById("finishWorkout").textContent =
    workoutActive ? "Lopeta harjoitus" : "Aloita harjoitus";

    let selectedWeekOffset = 0;

function getWeekRange(offset = 0) {

    const start = new Date();

    start.setHours(0, 0, 0, 0);

    const day = start.getDay();

    const daysSinceMonday = (day + 6) % 7;

    start.setDate(
        start.getDate() - daysSinceMonday + offset * 7
    );

    const end = new Date(start);

    end.setDate(end.getDate() + 7);

    return {
        start: start,
        end: end
    };

}
function getSessionsForWeek(offset = 0) {

    const range = getWeekRange(offset);

    return workoutSessions.filter(function(session) {

        const date = new Date(session.date);

        return date >= range.start && date < range.end;

    });

}

function updateWeeklyAnalytics() {

    const sessions = getSessionsForWeek(
        selectedWeekOffset
    );

    const range = getWeekRange(selectedWeekOffset);

    let totalSets = 0;
    let totalVolume = 0;
    let totalDuration = 0;

    for (const session of sessions) {

        totalSets += session.sets;
        totalVolume += session.volume;
        totalDuration += session.duration || 0;

    }

    document.getElementById("analyticsWorkouts")
        .textContent = sessions.length;

    document.getElementById("analyticsSets")
        .textContent = totalSets;

    document.getElementById("analyticsVolume")
        .textContent =
            totalVolume.toLocaleString("fi-FI") + " kg";

    document.getElementById("analyticsDuration")
        .textContent = formatDuration(totalDuration);

    const lastDay = new Date(range.end);

    lastDay.setDate(lastDay.getDate() - 1);

    document.getElementById("weekDateRange")
        .textContent =
            range.start.toLocaleDateString("fi-FI") +
            " – " +
            lastDay.toLocaleDateString("fi-FI");

    document.getElementById("weekTitle")
        .textContent =
            selectedWeekOffset === 0
                ? "Tämä viikko"
                : selectedWeekOffset === -1
                    ? "Edellinen viikko"
                    : Math.abs(selectedWeekOffset) +
                        " viikkoa sitten";

    document.getElementById("nextWeek").disabled =
        selectedWeekOffset === 0;

    renderMuscleAnalytics();

}

document.getElementById("previousWeek")
    .addEventListener("click", function() {

        selectedWeekOffset--;

        updateWeeklyAnalytics();

    });

document.getElementById("nextWeek")
    .addEventListener("click", function() {

        if (selectedWeekOffset < 0) {

            selectedWeekOffset++;

            updateWeeklyAnalytics();

        }

    });


function getExerciseMuscle(exerciseName) {

    const name = exerciseName.trim().toLowerCase();

    const exercise = exerciseLibrary.find(function(item) {

        return item.name.trim().toLowerCase() === name;

    });

    if (!exercise) {

        return "Muut";

    }

    return exercise.muscle || "Muut";

}

function getMuscleGroupStats(sessions) {

    const muscleStats = {

        "Rinta": 0,
        "Selkä": 0,
        "Jalat": 0,
        "Olkapäät": 0,
        "Kädet": 0,
        "Keskivartalo": 0,
        "Muut": 0

    };

    for (const session of sessions) {

        for (const workout of session.exercises) {

            const muscle = getExerciseMuscle(
                workout.exercise
            );

            if (muscleStats[muscle] === undefined) {

                muscleStats[muscle] = 0;

            }

            muscleStats[muscle]++;

        }

    }

    return muscleStats;

}
function renderMuscleAnalytics() {

    const container = document.getElementById(
        "muscleAnalytics"
    );

    const sessions = getSessionsForWeek(
        selectedWeekOffset
    );

    const stats = getMuscleGroupStats(sessions);

    container.innerHTML = "";

    const maxSets = Math.max(
        ...Object.values(stats),
        1
    );

    for (const [muscle, sets] of Object.entries(stats)) {

        if (muscle === "Muut" && sets === 0) {
            continue;
        }

        const percentage = sets / maxSets * 100;

        const row = document.createElement("div");

        row.className = "muscle-stat-row";

        row.innerHTML = `

            <div class="muscle-stat-header">

                <span>${muscle}</span>

                <strong>${sets} sarjaa</strong>

            </div>

            <div class="muscle-bar">

                <div
                    class="muscle-bar-fill"
                    style="width: ${percentage}%"
                ></div>

            </div>

        `;

        container.appendChild(row);

    }

}

let weeklyVolumeChart = null;

function getWeeklyVolumeData() {

    const labels = [];
    const volumes = [];

    for (let offset = -7; offset <= 0; offset++) {

        const sessions = getSessionsForWeek(offset);

        const range = getWeekRange(offset);

        let volume = 0;

        for (const session of sessions) {

            volume += session.volume;

        }

        labels.push(
            range.start.toLocaleDateString("fi-FI", {
                day: "numeric",
                month: "numeric"
            })
        );

        volumes.push(volume);

    }

    return {
        labels: labels,
        volumes: volumes
    };

}
function renderWeeklyVolumeChart() {

    const data = getWeeklyVolumeData();

    const canvas = document.getElementById(
        "weeklyVolumeChart"
    );

    if (weeklyVolumeChart) {

        weeklyVolumeChart.destroy();

    }

    weeklyVolumeChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: data.labels,

            datasets: [{

                label: "Harjoitusvolyymi (kg)",

                data: data.volumes,

                backgroundColor: data.volumes.map(
                    function(volume, index) {

                        return index === 7
                            ? "#ef4444"
                            : "#92383e";

                    }
                ),

                borderRadius: 5

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }

            },

            scales: {

                x: {

                    ticks: {
                        color: "#9298a5"
                    },

                    grid: {
                        display: false
                    }

                },

                y: {

                    beginAtZero: true,

                    ticks: {
                        color: "#9298a5"
                    },

                    grid: {
                        color: "#30343d"
                    }

                }

            }

        }

    });

}
updateWeeklyAnalytics();
renderWeeklyVolumeChart();

if (typeof lucide !== "undefined") {

    lucide.createIcons();

}
function showToast(message, type = "success") {

    const container = document.getElementById(
        "toastContainer"
    );

    const toast = document.createElement("div");

    toast.className = "toast " + type;

    const symbol = document.createElement("span");

    symbol.className = "toast-symbol";

    symbol.textContent =
        type === "success" ? "✓" : "!";

    const text = document.createElement("span");

    text.textContent = message;

    toast.appendChild(symbol);
    toast.appendChild(text);

    container.appendChild(toast);

    setTimeout(function() {

        toast.classList.add("toast-hide");

        setTimeout(function() {

            toast.remove();

        }, 250);

    }, 2500);

}

document.getElementById("activeWorkoutIndicator")
    .addEventListener("click", function() {

        document.querySelector(
            '.nav-button[data-page="training"]'
        ).click();

    });

    if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./sw.js")

            .then(function(registration) {

                console.log(
                    "PUNTTI Service Worker rekisteröity",
                    registration
                );

            })

            .catch(function(error) {

                console.error(
                    "Service Worker -virhe:",
                    error
                );

            });

    });

}
/* ETUSIVUN PÄIVÄMÄÄRÄ */

function updateDashboardDate() {

    const today = new Date();

    const formattedDate = today.toLocaleDateString(
        "fi-FI",
        {
            weekday: "long",
            day: "numeric",
            month: "long"
        }
    );

    document.getElementById("dashboardDate").textContent =
        formattedDate;

}

updateDashboardDate();

/* =================================
   PÄIVÄN MOTIVAATIO
================================= */

const motivationalQuotes = [
    "Jokainen harjoitus vie eteenpäin.",
    "Kehitys syntyy toistoista.",
    "Ole tänään parempi kuin eilen.",
    "Kuri kantaa, kun motivaatio katoaa.",
    "Pienet askeleet, suuret tulokset.",
    "Keskity siihen, mitä voit hallita.",
    "Johdonmukaisuus voittaa täydellisyyden.",
    "Vahvempi jokaisella toistolla.",
    "Tulokset ansaitaan, ei odoteta.",
    "Luota prosessiin.",
    "Tee työ, vaikka kukaan ei katso.",
    "Kehitys vaatii kärsivällisyyttä.",
    "Rakenna vahvempaa versiota itsestäsi.",
    "Tämän päivän työ on huomisen voima.",
    "Tavoitteet saavutetaan teoilla.",
    "Haasta itsesi, älä muita.",
    "Jokainen sarja merkitsee.",
    "Anna tekemisen puhua.",
    "Pitkäjänteisyys palkitaan.",
    "Voima rakentuu päivä kerrallaan."
];

function updateDailyQuote() {

    const today = new Date();

    const dayNumber = Math.floor(
        Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        ) / 86400000
    );

    const quoteIndex =
        dayNumber % motivationalQuotes.length;

    document.getElementById("dailyQuote").textContent =
        motivationalQuotes[quoteIndex];

}

updateDailyQuote();


function formatProgramReps(exercise) {

    const min = exercise.reps;
    const max = exercise.repsMax ?? min;

    return min === max
        ? String(min)
        : min + "–" + max;

}

/* =================================
   PUNTTI – VALMIS 5-JAKOINEN OHJELMA
================================= */

const presetFiveDayProgram = [

    {
        name: "Upper",
        day: "1",
        exercises: [
            { name: "Penkkipunnerrus", sets: 4, reps: 4, repsMax: 6 },
            { name: "Leuanveto", sets: 3, reps: 6, repsMax: 8 },
            { name: "Vinopenkki käsipainoilla", sets: 3, reps: 8, repsMax: 10 },
            { name: "Rintatuettu soutu", sets: 3, reps: 6, repsMax: 10 },
            { name: "Sivuvipunostot", sets: 3, reps: 12, repsMax: 15 },
            { name: "Hauiskääntö", sets: 2, reps: 10, repsMax: 12 },
            { name: "Ojentajapunnerrus", sets: 2, reps: 10, repsMax: 12 }
        ]
    },

    {
        name: "Lower A",
        day: "2",
        exercises: [
            { name: "Jalkaprässi", sets: 3, reps: 6, repsMax: 8 },
            { name: "Romanialainen maastaveto", sets: 3, reps: 6, repsMax: 8 },
            { name: "Reiden koukistus", sets: 3, reps: 8, repsMax: 12 },
            { name: "Reiden ojennus", sets: 2, reps: 10, repsMax: 12 },
            { name: "Pohjenousut", sets: 3, reps: 10, repsMax: 15 },
            { name: "Vatsarutistus taljassa", sets: 3, reps: 12, repsMax: 15 }
        ]
    },

    {
        name: "Push",
        day: "3",
        exercises: [
            { name: "Vinopenkki tangolla", sets: 3, reps: 8, repsMax: 10 },
            { name: "Rintaprässi", sets: 3, reps: 10, repsMax: 12 },
            { name: "Pystypunnerrus", sets: 3, reps: 8, repsMax: 10 },
            { name: "Sivuvipunostot taljassa", sets: 3, reps: 12, repsMax: 15 },
            { name: "Ojentajapunnerrus köydellä", sets: 3, reps: 10, repsMax: 15 },
            { name: "Ojentajapunnerrus pään yli", sets: 2, reps: 12, repsMax: 15 }
        ]
    },

    {
        name: "Pull",
        day: "5",
        exercises: [
            { name: "Ylätalja", sets: 3, reps: 8, repsMax: 12 },
            { name: "Alatalja", sets: 3, reps: 8, repsMax: 12 },
            { name: "Yhden käden soutu", sets: 2, reps: 10, repsMax: 12 },
            { name: "Takaolkapäälaite", sets: 3, reps: 12, repsMax: 15 },
            { name: "Hauiskääntö tangolla", sets: 3, reps: 8, repsMax: 12 },
            { name: "Hammer-kääntö", sets: 2, reps: 10, repsMax: 12 }
        ]
    },

    {
        name: "Lower B",
        day: "6",
        exercises: [
            { name: "Jalkaprässi", sets: 3, reps: 10, repsMax: 12 },
            { name: "Reiden koukistus", sets: 3, reps: 10, repsMax: 15 },
            { name: "Reiden ojennus", sets: 3, reps: 12, repsMax: 15 },
            { name: "Hip thrust", sets: 2, reps: 10, repsMax: 15 },
            { name: "Pohjenousut", sets: 3, reps: 12, repsMax: 15 },
            { name: "Vatsarutistus", sets: 3, reps: 12, repsMax: 15 }
        ]
    }
];
/* =================================
   PUNTTI – LIIKENIMIEN YHTEENSOPIVUUS
================================= */

const presetExerciseNameCorrections = {

    "Vinopenkki käsipainoilla":
        "Vinopenkkipunnerrus käsipainoilla",

    "Sivuvipunostot":
        "Vipunostot",

    "Pohjenousut":
        "Pohjenousu",

    "Vinopenkki tangolla":
        "Vinopenkkipunnerrus",

    "Rintaprässi":
        "Rintapunnerrus laitteessa",

    "Sivuvipunostot taljassa":
        "Vipunostot taljassa",

    "Ojentajapunnerrus pään yli":
        "Ojentajapunnerrus pään yli taljassa",

    "Yhden käden soutu":
        "Kulmasoutu käsipainolla",

    "Takaolkapäälaite":
        "Reverse pec deck",

    "Hauiskääntö tangolla":
        "Hauiskääntö EZ-tangolla"

};

function correctProgramExerciseNames(programs) {

    let corrected = 0;

    for (const program of programs) {

        for (const exercise of program.exercises) {

            const newName =
                presetExerciseNameCorrections[exercise.name];

            if (
                newName &&
                exerciseLibrary.some(item => item.name === newName)
            ) {

                exercise.name = newName;

                corrected++;

            }

        }

    }

    return corrected;

}

// Korjataan valmiin ohjelman lähdetiedot

correctProgramExerciseNames(presetFiveDayProgram);

// Korjataan jo tallennetut ohjelmat

const correctedProgramExercises =
    correctProgramExerciseNames(trainingPrograms);

if (correctedProgramExercises > 0) {

    localStorage.setItem(
        "forgePrograms",
        JSON.stringify(trainingPrograms)
    );

    renderCustomPrograms();

    updateProgramSelect();

}

console.log(
    "Korjattuja liikenimiä:",
    correctedProgramExercises
);

function importFiveDayProgram() {

    const alreadyImported = localStorage.getItem(
        "punttiFiveDayImported"
    );

    if (alreadyImported === "true") {

        showToast("Ohjelma on jo tuotu");

        return;

    }

    const confirmed = confirm(
        "Lisätäänkö kaikki viisi harjoitusohjelmaa?"
    );

    if (!confirmed) {
        return;
    }

    for (const program of presetFiveDayProgram) {

        trainingPrograms.push(
            JSON.parse(JSON.stringify(program))
        );

    }

    localStorage.setItem(
        "forgePrograms",
        JSON.stringify(trainingPrograms)
    );

    localStorage.setItem(
        "punttiFiveDayImported",
        "true"
    );

    renderCustomPrograms();

    updateProgramSelect();

    updatePresetProgramCard();

    showToast("Viisijakoinen ohjelma lisätty");

}

function updatePresetProgramCard() {

    const imported = localStorage.getItem(
        "punttiFiveDayImported"
    ) === "true";

    document.getElementById("presetProgramCard")
        .hidden = imported;

}

document.getElementById("importPresetProgram")
    .addEventListener("click", importFiveDayProgram);

updatePresetProgramCard();

//Väliaikainen testi

const missingPresetExercises = [
    ...new Set(
        presetFiveDayProgram
            .flatMap(program => program.exercises)
            .map(exercise => exercise.name)
            .filter(name =>
                !exerciseLibrary.some(
                    exercise => exercise.name === name
                )
            )
    )
];

console.log(
    "Liikepankista puuttuvat liikkeet:",
    missingPresetExercises
);
/* =================================
   PUNTTI – VIIKKOKALENTERI
================================= */



function renderWeeklyCalendar() {

    const weekdays = [
        { day: 1, short: "MA", name: "Maanantai" },
        { day: 2, short: "TI", name: "Tiistai" },
        { day: 3, short: "KE", name: "Keskiviikko" },
        { day: 4, short: "TO", name: "Torstai" },
        { day: 5, short: "PE", name: "Perjantai" },
        { day: 6, short: "LA", name: "Lauantai" },
        { day: 0, short: "SU", name: "Sunnuntai" }
    ];

    const container = document.getElementById(
        "weeklyCalendarDays"
    );

    const details = document.getElementById(
        "weeklyCalendarDetails"
    );

    const today = new Date();

    const monday = new Date(today);

    monday.setDate(
        today.getDate() - (today.getDay() + 6) % 7
    );

    container.innerHTML = "";
    details.innerHTML = "";

    let trainingDays = 0;

    for (const [index, weekday] of weekdays.entries()) {

        const programs = trainingPrograms.filter(
            program => String(program.day) === String(weekday.day)
        );

        const hasWorkout = programs.length > 0;

        if (hasWorkout) {
            trainingDays++;
        }

        const date = new Date(monday);

        date.setDate(monday.getDate() + index);

        const button = document.createElement("button");

        button.type = "button";
        button.className = "calendar-day";

        if (hasWorkout) {
            button.classList.add("has-workout");
        }

        if (weekday.day === today.getDay()) {
            button.classList.add("is-today");
        }

        if (weekday.day === selectedWeekday) {
            button.classList.add("is-selected");
        }

        button.setAttribute(
            "aria-label",
            weekday.name + ", " +
            (hasWorkout ? "Treenipäivä" : "Lepopäivä")
        );

        button.setAttribute(
            "aria-pressed",
            String(weekday.day === selectedWeekday)
        );

        button.innerHTML = `
            <span class="calendar-day-name">
                ${weekday.short}
            </span>

            <i data-lucide="${hasWorkout ? "dumbbell" : "minus"}"></i>

            <span class="calendar-day-date">
                ${date.getDate()}.
            </span>
        `;

        button.addEventListener("click", function() {

            selectedWeekday = weekday.day;

            renderWeeklyCalendar();

        });

        container.appendChild(button);

    }

    document.getElementById(
        "weeklyTrainingDays"
    ).textContent = trainingDays + " treenipäivää";

    const selectedDay = weekdays.find(
        weekday => weekday.day === selectedWeekday
    );

    const selectedPrograms = trainingPrograms.filter(
        program => String(program.day) === String(selectedWeekday)
    );

    const dayLabel = document.createElement("small");

    dayLabel.className = "calendar-detail-day";
    dayLabel.textContent = selectedDay.name;

    details.appendChild(dayLabel);

    if (selectedPrograms.length === 0) {

        const title = document.createElement("h4");

        title.textContent = "Lepopäivä";

        const info = document.createElement("p");

        info.textContent = "Ei suunniteltua harjoitusta";

        details.appendChild(title);
        details.appendChild(info);

    } else {

        for (const program of selectedPrograms) {

            const title = document.createElement("h4");

            title.textContent = program.name;

            const totalSets = program.exercises.reduce(
                (sum, exercise) => sum + Number(exercise.sets),
                0
            );

            const info = document.createElement("p");

            info.textContent =
                program.exercises.length + " liikettä · " +
                totalSets + " sarjaa";

            details.appendChild(title);
            details.appendChild(info);

        }

    }

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

}

renderWeeklyCalendar();

/* =================================
   PUNTTI – PÄIVÄN HARJOITUS
================================= */

function getTodayProgram() {

    const today = new Date().getDay();

    return trainingPrograms.find(program =>
        String(program.day) === String(today) &&
        program.exercises.length > 0
    );

}

function updateTodayWorkout() {

    const program = getTodayProgram();

    const title = document.getElementById(
        "todayWorkoutTitle"
    );

    const info = document.getElementById(
        "todayWorkoutInfo"
    );

    const label = document.getElementById(
        "startWorkoutLabel"
    );

    const freeButton = document.getElementById(
        "startFreeWorkout"
    );

    if (program) {

        const totalSets = program.exercises.reduce(
            (sum, exercise) => sum + Number(exercise.sets),
            0
        );

        title.textContent = program.name;

        info.textContent =
            program.exercises.length + " liikettä · " +
            totalSets + " sarjaa";

        label.textContent = "Aloita " + program.name;

        freeButton.hidden = false;

    } else {

        title.textContent = "Lepopäivä";

        info.textContent = "Ei suunniteltua harjoitusta";

        label.textContent = "Aloita vapaa treeni";

        freeButton.hidden = true;

    }

}

function startTodayWorkout() {

    if (workoutActive) {

        startWorkout();

        return;

    }

    const program = getTodayProgram();

    if (!program) {

        startFreeWorkout();

        return;

    }

    const programIndex = trainingPrograms.indexOf(program);

    programSelect.value = String(programIndex);

    programSelect.dispatchEvent(
        new Event("change")
    );

    const firstExercise = program.exercises[0];

    startWorkout();

    document.getElementById("exerciseInput").value =
        firstExercise.name;

    document.getElementById("repsInput").value =
        firstExercise.reps;

    document.getElementById("weightInput").value = "";

    updatePreviousPerformance();

    updateProgressFeedback();

    updateExerciseSetTracker();

}

function startFreeWorkout() {

    if (workoutActive) {

        startWorkout();

        return;

    }

    programSelect.value = "";

    programSelect.dispatchEvent(
        new Event("change")
    );

    startWorkout();

    document.getElementById("exerciseInput").value = "";

    document.getElementById("weightInput").value = "";

    document.getElementById("repsInput").value = "";

    updatePreviousPerformance();

    updateProgressFeedback();

    updateExerciseSetTracker();

}

document.getElementById("startFreeWorkout")
    .addEventListener("click", startFreeWorkout);

updateTodayWorkout();

/* =================================
   PUNTTI – AUTOMAATTINEN SARJASEURANTA
================================= */


function updateExerciseSetTracker() {

    handleExerciseChange();

    const tracker = document.getElementById(
        "exerciseSetTracker"
    );

    tracker.hidden = true;

    if (!workoutActive || !activeProgram) {
        return;
    }

    const program = activeProgram;

    const exerciseName = document.getElementById(
        "exerciseInput"
    ).value;

    function countSets(exercise) {

        return activeWorkoutEntries.filter(
            entry => entry.exercise === exercise.name
        ).length;

    }

    const nextExercise = program.exercises.find(
        exercise => countSets(exercise) < Number(exercise.sets)
    );

    const selectedExercise = program.exercises.find(
        exercise => exercise.name === exerciseName
    );

    const exercise =
        selectedExercise ||
        nextExercise ||
        program.exercises[program.exercises.length - 1];

    if (!exercise) {
        return;
    }

    const exerciseIndex = program.exercises.indexOf(exercise);

    const targetSets = Number(exercise.sets);

    const completedSets = countSets(exercise);

    const totalSets = program.exercises.reduce(
        (sum, item) => sum + Number(item.sets), 0
    );

    const completedTotal = program.exercises.reduce(
        (sum, item) => sum + Math.min(
            countSets(item), Number(item.sets)
        ), 0
    );

    tracker.hidden = false;

    document.getElementById(
        "trackerExercisePosition"
    ).textContent =
        program.name + " · " +
        completedTotal + "/" + totalSets + " sarjaa";

    document.getElementById(
        "trackerExerciseName"
    ).textContent = exercise.name;

    document.getElementById(
        "trackerExerciseTarget"
    ).textContent =
        "Liike " + (exerciseIndex + 1) +
        "/" + program.exercises.length +
        " · " + targetSets + " × " +
        formatProgramReps(exercise);

    const count = document.getElementById(
        "trackerSetCount"
    );

    count.textContent = completedSets + "/" + targetSets;

    count.classList.toggle(
        "completed",
        completedSets >= targetSets
    );

    const progress = document.getElementById(
        "trackerSetProgress"
    );

    progress.innerHTML = "";

    for (let i = 0; i < targetSets; i++) {

        const segment = document.createElement("span");

        segment.className = "set-progress-segment";

        if (i < completedSets) {
            segment.classList.add("completed");
        }

        progress.appendChild(segment);

    }

    const message = document.getElementById(
        "trackerSetMessage"
    );

    if (!nextExercise) {

        message.textContent = "Ohjelma suoritettu!";
        message.classList.add("completed");

    } else if (!selectedExercise) {

        message.textContent = "Ohjelman ulkopuolinen liike";
        message.classList.remove("completed");

    } else if (completedSets >= targetSets) {

        message.textContent = "Kaikki sarjat suoritettu";
        message.classList.add("completed");

    } else {

        message.textContent =
            "Seuraavaksi sarja " +
            (completedSets + 1) + "/" + targetSets;

        message.classList.remove("completed");

    }

    document.getElementById("resumeProgram").hidden =
        !nextExercise ||
        (
            selectedExercise === exercise &&
            completedSets < targetSets
        );

}


document.getElementById("exerciseInput")
    .addEventListener("input", updateExerciseSetTracker);

programSelect.addEventListener(
    "change",
    updateExerciseSetTracker
);

updateExerciseSetTracker();

/* =================================
   PUNTTI – AUTOMAATTINEN LIIKKEENVAIHTO
================================= */

function advanceToNextExercise() {

    if (!workoutActive || !activeProgram) {
    return;
}

const program = activeProgram;

    if (!program) {
        return;
    }

    const exerciseInput = document.getElementById(
        "exerciseInput"
    );

    const currentIndex = program.exercises.findIndex(
        exercise => exercise.name === exerciseInput.value
    );

    if (currentIndex === -1) {
        return;
    }

    const currentExercise = program.exercises[currentIndex];

    const completedSets = activeWorkoutEntries.filter(
        entry => entry.exercise === currentExercise.name
    ).length;

    if (completedSets !== Number(currentExercise.sets)) {
        return;
    }

    const allCompleted = program.exercises.every(
        exercise => activeWorkoutEntries.filter(
            entry => entry.exercise === exercise.name
        ).length >= Number(exercise.sets)
    );

    if (allCompleted) {

        showToast("Kaikki ohjelman sarjat suoritettu!");

        return;

    }

    const orderedExercises = [
        ...program.exercises.slice(currentIndex + 1),
        ...program.exercises.slice(0, currentIndex)
    ];

    const nextExercise = orderedExercises.find(
        exercise => activeWorkoutEntries.filter(
            entry => entry.exercise === exercise.name
        ).length < Number(exercise.sets)
    );

    if (!nextExercise) {
        return;
    }

    exerciseInput.value = nextExercise.name;

    document.getElementById("repsInput").value =
        nextExercise.reps;

    document.getElementById("weightInput").value = "";

    updatePreviousPerformance();

    updateProgressFeedback();

    updateExerciseSetTracker();

    showToast("Seuraava liike: " + nextExercise.name);

}

function handleExerciseChange() {

    const exercise = document.getElementById(
        "exerciseInput"
    ).value;

    if (exercise !== lastSelectedExercise) {

        document.getElementById("weightInput").value = "";

        lastSelectedExercise = exercise;

    }

}

document.getElementById("resumeProgram")
    .addEventListener("click", function() {

        if (!workoutActive || !activeProgram) {
            return;
        }

        const nextExercise = activeProgram.exercises.find(
            exercise => activeWorkoutEntries.filter(
                entry => entry.exercise === exercise.name
            ).length < Number(exercise.sets)
        );

        if (!nextExercise) {
            return;
        }

        document.getElementById("exerciseInput").value =
            nextExercise.name;

        document.getElementById("repsInput").value =
            nextExercise.reps;

        handleExerciseChange();

        updatePreviousPerformance();

        updateProgressFeedback();

        updateExerciseSetTracker();

    });