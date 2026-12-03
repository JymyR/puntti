const activeWorkoutEntries = [];

let workoutActive = false;

let workoutStartTime = null;

let sessionEntries = [];

let workoutInterval = null;

let sessionStartTime = null;

const workoutSessions =
    JSON.parse(localStorage.getItem("forgeSessions")) || [];

function startWorkout() {

    if (!workoutActive) {

        workoutActive = true;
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

button.addEventListener("click", startWorkout);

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
            exercise.sets + " × " + exercise.reps;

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

        });

        entry.appendChild(selectButton);
        details.appendChild(entry);

    }

});


const exerciseLibrary = [
    { name: "Penkkipunnerrus", muscle: "Rinta" },
    { name: "Vinopenkkipunnerrus", muscle: "Rinta" },
    { name: "Ristikkäistalja", muscle: "Rinta" },

    { name: "Leuanveto", muscle: "Selkä" },
    { name: "Ylätalja", muscle: "Selkä" },
    { name: "Kulmasoutu", muscle: "Selkä" },
    { name: "Alatalja", muscle: "Selkä" },

    { name: "Kyykky", muscle: "Jalat" },
    { name: "Hack kyykky", muscle: "Jalat" },
    { name: "Jalkaprässi", muscle: "Jalat" },
    { name: "Romanialainen maastaveto", muscle: "Jalat" },
    { name: "Reiden ojennus", muscle: "Jalat" },
    { name: "Reiden koukistus", muscle: "Jalat" },
    { name: "Pohjenousu", muscle: "Jalat" },

    { name: "Pystypunnerrus", muscle: "Olkapäät" },
    { name: "Vipunostot", muscle: "Olkapäät" },
    { name: "Face pull", muscle: "Olkapäät" },

    { name: "Hauiskääntö", muscle: "Kädet" },
    { name: "Hammer-kääntö", muscle: "Kädet" },
    { name: "Ojentajapunnerrus", muscle: "Kädet" },

    { name: "Vatsarutistus", muscle: "Keskivartalo" },
    { name: "Lankku", muscle: "Keskivartalo" }
];


function renderExerciseLibrary() {

    const search = document.getElementById("exerciseSearch")
        .value.toLowerCase();

    const muscle = document.getElementById("muscleFilter").value;

    const list = document.getElementById("exerciseList");

    list.innerHTML = "";

    const filteredExercises = exerciseLibrary.filter(function(exercise) {

        const matchesSearch = exercise.name
            .toLowerCase().includes(search);

        const matchesMuscle =
            muscle === "" || exercise.muscle === muscle;

        return matchesSearch && matchesMuscle;

    });

    for (const exercise of filteredExercises) {

        const entry = document.createElement("div");

        entry.className = "program-exercise";

        entry.textContent = exercise.name + " – " + exercise.muscle;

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

        });

        entry.appendChild(selectButton);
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


let restDuration = 90;

let restRemaining = 90;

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

        <input
            class="program-sets"
            type="number"
            min="1"
            value="3"
        >

        <input
            class="program-reps"
            type="number"
            min="1"
            value="10"
        >

        <button class="delete-button">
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
            )

        };

        if (
            !Number.isInteger(exercise.sets) ||
            !Number.isInteger(exercise.reps) ||
            exercise.sets < 1 ||
            exercise.reps < 1
        ) {

            alert("Tarkista sarja- ja toistomäärät.");

            return;

        }

        exercises.push(exercise);

    }

    const program = {

        name: name,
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

        heading.textContent = program.name;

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
                exercise.reps;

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