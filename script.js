let completionShown = false;
// Vanhojen tallennusten yhteensopivuus. Uusia tietoja ei ylikirjoiteta.
function migrateLegacyStorage() {
    for (const suffix of ["Sessions", "Workouts", "Programs"]) {
        const oldKey = "forge" + suffix;
        const newKey = "puntti" + suffix;
        const oldValue = localStorage.getItem(oldKey);
        if (localStorage.getItem(newKey) === null && oldValue !== null) {
            localStorage.setItem(newKey, oldValue);
        }
    }
}
migrateLegacyStorage();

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
    JSON.parse(localStorage.getItem("punttiSessions")) || [];

function startWorkout() {

    if (!workoutActive) {

        applyDefaultRest();

        workoutActive = true;
        completionShown = false;
        document.getElementById("activeWorkoutPanel").hidden = false;
        document.getElementById("trainingReady").hidden = true;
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

const workoutEntries = JSON.parse(localStorage.getItem("punttiWorkouts")) || [];

const workoutForm = document.getElementById("workoutForm");

workoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const exercise = document.getElementById("exerciseInput").value;

    const weight = Number(document.getElementById("weightInput").value);

    const reps = Number(document.getElementById("repsInput").value);

    const volume = weight * reps;

    const workout = {
    sessionId: workoutActive ? sessionStartTime : null,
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

    localStorage.setItem("punttiWorkouts", JSON.stringify(workoutEntries));

    renderWorkoutHistory();
    updateStats();


const result = document.getElementById("resultMessage");

result.textContent = exercise + ": " + weight + " kg × " + reps + " reps = " + volume + " kg";

advanceToNextExercise();
saveActiveWorkout();

});

function renderWorkoutHistory() {
    const history = document.getElementById("workoutHistory");

    // Muistetaan avoinna olevat liikkeet
    const openGroups = new Set(
        [...history.querySelectorAll(".history-group[open]")]
            .map(group => group.dataset.exercise)
    );

    history.innerHTML = "";

    const groups = new Map();

    // Ryhmitellään sarjat liikkeen mukaan
    for (let i = workoutEntries.length - 1; i >= 0; i--) {
        const workout = workoutEntries[i];

        if (!groups.has(workout.exercise)) {
            groups.set(workout.exercise, []);
        }

        groups.get(workout.exercise).push({
            workout: workout,
            index: i
        });
    }

    if (groups.size === 0) {
        history.textContent = "Ei tallennettuja sarjoja.";
        return;
    }

    // Järjestetään liikkeet aakkosjärjestykseen
    const sortedGroups = [...groups.entries()].sort(
        (a, b) => a[0].localeCompare(b[0], "fi")
    );

    for (const [exercise, entries] of sortedGroups) {
        const group = document.createElement("details");
        group.className = "history-group";
        group.dataset.exercise = exercise;
        group.open = openGroups.has(exercise);

        const summary = document.createElement("summary");

        const title = document.createElement("div");
        title.className = "history-group-title";

        const name = document.createElement("strong");
        name.textContent = exercise;

        const count = document.createElement("small");
        count.textContent = entries.length + " sarjaa";

        title.append(name, count);
        summary.append(title);
        group.append(summary);

        let previousDate = "";

        for (const item of entries) {
            const workout = item.workout;

            const date = workout.date
                ? new Date(workout.date).toLocaleDateString("fi-FI")
                : "Ei päivämäärää";

            if (date !== previousDate) {
                const dateHeading = document.createElement("div");
                dateHeading.className = "history-date-heading";
                dateHeading.textContent = date;

                group.append(dateHeading);
                previousDate = date;
            }

            const entry = document.createElement("div");
            entry.className = "history-set-row";

            const info = document.createElement("span");
            info.textContent =
                workout.weight + " kg × " +
                workout.reps + " toistoa";

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Poista";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", function() {
                deleteWorkout(item.index);
            });

            entry.append(info, deleteButton);
            group.append(entry);
        }

        history.append(group);
    }
}

function updateStats() {

    if (!document.getElementById("weeklyGoalSetting").value) {
    return;
}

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
updateWeeklyGoal();

renderPersonalRecords();

updateProgressOptions();
renderProgressChart();

}

function deleteWorkout(index) {

    workoutEntries.splice(index, 1);

    localStorage.setItem("punttiWorkouts",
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
    JSON.parse(localStorage.getItem("punttiPrograms")) || [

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

// Ohjelmakokonaisuudet: harjoitukset säilyvät alkuperäisessä taulukossa.
const programGroups = JSON.parse(localStorage.getItem("punttiProgramGroups")) || [];
let activeGroupId = localStorage.getItem("punttiActiveGroup") || "";
const openProgramGroups = new Set();
function saveProgramGroups() {
    localStorage.setItem("punttiProgramGroups", JSON.stringify(programGroups));
    localStorage.setItem("punttiActiveGroup", activeGroupId);
    localStorage.setItem("punttiPrograms", JSON.stringify(trainingPrograms));
}
function createProgramGroup(name) {
    const group = {id: Date.now().toString(36) + Math.random().toString(36).slice(2), name};
    programGroups.push(group);
    return group;
}
function scheduledPrograms() {
    return trainingPrograms.filter(p => (p.groupId || "") === activeGroupId);
}
function migrateProgramGroups() {
    if (localStorage.getItem("punttiProgramGroups") !== null) return;
    const expected = [["Upper",1],["Lower A",2],["Push",3],["Pull",5],["Lower B",6]];
    const matches = expected.map(([name,day]) => trainingPrograms.filter(p => p.name === name && String(p.day) === String(day)));
    if (matches.every(m => m.length === 1)) {
        const group = createProgramGroup("5-jakoinen – Voima ja massa");
        matches.forEach(m => m[0].groupId = group.id);
        activeGroupId = group.id;
        openProgramGroups.add(group.id);
    }
    saveProgramGroups();
}
migrateProgramGroups();
function fillGroupSelect(select, value) {
    select.replaceChildren(new Option("Erilliset harjoitukset", ""));
    for (const group of programGroups) select.add(new Option(group.name, group.id));
    select.value = value || "";
}
function renderGroupControls() {
    fillGroupSelect(document.getElementById("activeProgramGroup"), activeGroupId);
    const editor = document.getElementById("programGroup");
    fillGroupSelect(editor, editor.value);
}
function makeGroupCard(group) {
    const id = group.id;
    const card = document.createElement("details");
    card.className = "program-group-card";
    card.open = openProgramGroups.has(id);
    card.addEventListener("toggle", () => { if(card.open) openProgramGroups.add(id); else openProgramGroups.delete(id); });
    const summary = document.createElement("summary");
    const title = document.createElement("strong"); title.textContent = group.name;
    const members = trainingPrograms.filter(p => (p.groupId || "") === id);
    const info = document.createElement("small");
    info.textContent = members.length + " treeniä · " + members.reduce((n,p)=>n+p.exercises.reduce((a,e)=>a+Number(e.sets),0),0) + " sarjaa";
    summary.append(title, info); if(activeGroupId === id){const badge=document.createElement("small");badge.className="group-active";badge.textContent="● Aktiivinen ohjelma";summary.append(badge);} card.append(summary);
    if(id) {
        const actions = document.createElement("div"); actions.className = "program-actions";
        const rename = document.createElement("button"); rename.className = "secondary-button"; rename.textContent = "Muokkaa kokonaisuutta";
        rename.onclick = () => openGroupBuilder(group);
        const remove = document.createElement("button"); remove.className = "secondary-button"; remove.textContent = "Pura ryhmä";
        remove.onclick = () => { if(!confirm("Puretaanko ryhmä? Treenit säilyvät erillisinä.")) return; trainingPrograms.forEach(p=>{if(p.groupId===id) delete p.groupId;}); programGroups.splice(programGroups.indexOf(group),1); if(activeGroupId===id) activeGroupId=""; saveProgramGroups();renderCustomPrograms();updateProgramSelect(); };
        actions.append(rename,remove); card.append(actions);
    }
    return card;
}
document.getElementById("activeProgramGroup").addEventListener("change", function(){activeGroupId=this.value;openProgramGroups.add(activeGroupId);saveProgramGroups();renderCustomPrograms();});
document.getElementById("newProgramGroup").addEventListener("click", () => openGroupBuilder());

const programSelect = document.getElementById("programSelect");

function updateProgramSelect() {

    programSelect.innerHTML =
        '<option value="">Valitse harjoitusohjelma</option>';

    document.getElementById("programDetails").innerHTML = "";

    for (let i = 0; i < trainingPrograms.length; i++) {

        const option = document.createElement("option");

        option.value = i;

        option.textContent = trainingPrograms[i].name + (programGroups.find(g => g.id === trainingPrograms[i].groupId) ? " · " + programGroups.find(g => g.id === trainingPrograms[i].groupId).name : "");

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
        if(!name.toLowerCase().includes(document.getElementById("recordSearch").value.toLowerCase())) continue;
        const muscle=document.getElementById("recordMuscle").value;
        if(muscle && !exerciseLibrary.some(e=>e.name===name&&e.muscle===muscle))continue;
        entry.tabIndex=0; entry.setAttribute("role","button"); const open=()=>{document.getElementById("progressExercise").value=name;renderProgressChart();document.getElementById("progressChart").scrollIntoView({block:"center"});};entry.onclick=open;entry.onkeydown=e=>{if(e.key==="Enter")open();};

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

function renderProgressChart(){
 const name=document.getElementById("progressExercise").value, days=Number(document.getElementById("progressPeriod").value), metric=document.getElementById("progressMetric").value;
 if(progressChart){progressChart.destroy();progressChart=null;}
 const groups=new Map();
 for(const w of workoutEntries){if(w.exercise!==name||!w.date|| (days&&Date.parse(w.date)<Date.now()-days*86400000))continue; const key=w.sessionId||new Date(w.date).toLocaleDateString("fi-FI");const g=groups.get(key)||{date:w.date,weight:0,max:0,volume:0};g.weight=Math.max(g.weight,w.weight);g.max=Math.max(g.max,calculateOneRepMax(w.weight,w.reps));g.volume+=w.volume;groups.set(key,g);}
 const data=[...groups.values()].sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)); const values=data.map(x=>Math.round(x[metric]*10)/10);const delta=values.length>1?values.at(-1)-values[0]:0;
 document.getElementById("progressDelta").textContent=data.length?`${data.length} harjoituskertaa · muutos ${delta>=0?"+":""}${delta.toFixed(1)} kg${values[0]?" ("+(delta/values[0]*100).toFixed(1)+" %)":""}`:"Ei tuloksia valitulla aikavälillä";
 const cards=document.getElementById("progressCards");cards.replaceChildren();for(const [label,value] of [["Suurin paino",data.length?Math.max(...data.map(x=>x.weight))+" kg":"–"],["Arvioitu 1RM",data.length?Math.round(Math.max(...data.map(x=>x.max)))+" kg":"–"],["Harjoituskerrat",data.length],["Viimeisin volyymi",data.length?data.at(-1).volume+" kg":"–"]]){const card=document.createElement("div"),l=document.createElement("small"),v=document.createElement("strong");l.textContent=label;v.textContent=value;card.append(l,v);cards.append(card);}if(!data.length)return;progressChart=new Chart(document.getElementById("progressChart"),{type:"line",data:{labels:data.map(x=>new Date(x.date).toLocaleDateString("fi-FI")),datasets:[{label:{weight:"Paino (kg)",max:"1RM (kg)",volume:"Volyymi (kg)"}[metric],data:values,borderColor:"#e53935",backgroundColor:"rgba(229, 57, 53,.13)",fill:true,pointRadius:3,borderWidth:3,tension:0}]},options:{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:false}}}});
}
document.getElementById("progressExercise")
    .addEventListener("change", renderProgressChart);

updateProgressOptions();
renderProgressChart();

function showPage(pageId) {

    if (pageId === "dashboard") {
    updateTodayWorkout();
}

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

localStorage.removeItem("punttiActiveWorkout");

const completedProgram = activeProgram;
    const completedPlan = !!completedProgram && completedProgram.exercises.every(e => activeWorkoutEntries.filter(x=>x.exercise===e.name).length>=Number(e.sets));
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

    saveWorkoutSession(completedProgram, completedPlan);

updateTodayWorkout();
    refreshTrainingReady();
    renderWeeklyCalendar();
    renderActivityCalendar();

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


/* 56A – Käyttäjän asetukset */

function loadSettings() {

    const defaults = {
        defaultRest: 120,
        restSound: true,
        weeklyGoal: 5
    };

    try {
        const saved = JSON.parse(
            localStorage.getItem("punttiSettings")
        );

        return {
            defaultRest: [60, 90, 120, 180]
                .includes(saved?.defaultRest)
                ? saved.defaultRest
                : defaults.defaultRest,

            restSound: typeof saved?.restSound === "boolean"
                ? saved.restSound
                : defaults.restSound,

            weeklyGoal: Number.isInteger(saved?.weeklyGoal)
                && saved.weeklyGoal >= 1
                && saved.weeklyGoal <= 7
                ? saved.weeklyGoal
                : defaults.weeklyGoal
        };

    } catch {
        return defaults;
    }
}

const appSettings = loadSettings();

let restDuration = appSettings.defaultRest;

let restRemaining = restDuration;

let restInterval = null;

let restEndTime = null;

function updateRestDisplay() {
 const m=Math.floor(restRemaining/60), sec=restRemaining%60;
 document.getElementById("restTimer").textContent=String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0");
 document.getElementById("restTotal").textContent="/ "+String(Math.floor(restDuration/60)).padStart(2,"0")+":"+String(restDuration%60).padStart(2,"0");
 const ring=document.getElementById("restRing"); ring.style.setProperty("--fraction", Math.min(1,restRemaining/restDuration)*100+"%"); ring.style.setProperty("--ring",restRemaining<=15?"#f59e0b":"#22c55e");
 document.getElementById("startRest").textContent=restInterval?"Tauko":restRemaining>0&&restRemaining<restDuration?"Jatka":"Käynnistä";
}
function restTick() {

    if (!restInterval) return;

    restRemaining = Math.max(
        0,
        Math.ceil((restEndTime - Date.now()) / 1000)
    );

    if (!restRemaining) {

        clearInterval(restInterval);
        restInterval = null;

        showToast("Palautus valmis");

        if (appSettings.restSound) {

            try {

                const a = new (
                    window.AudioContext ||
                    window.webkitAudioContext
                )();

                const o = a.createOscillator();

                o.connect(a.destination);
                o.start();
                o.stop(a.currentTime + 0.18);

                o.onended = () => a.close();

            } catch (error) {
                console.warn("Palautusääni ei toimi", error);
            }
        }
    }

    updateRestDisplay();
}
function runRest(){clearInterval(restInterval);restEndTime=Date.now()+restRemaining*1000;restInterval=setInterval(restTick,250);updateRestDisplay();}
function startRestTimer(){restRemaining=restDuration;runRest();}
document.getElementById("restChoice").onchange=e=>{restDuration=Number(e.target.value);if(!restInterval){restRemaining=restDuration;updateRestDisplay();}};
document.getElementById("startRest").onclick=()=>{if(restInterval){restTick();clearInterval(restInterval);restInterval=null;updateRestDisplay();}else{if(!restRemaining)restRemaining=restDuration;runRest();}};
document.getElementById("stopRest").onclick=()=>{clearInterval(restInterval);restInterval=null;restRemaining=0;updateRestDisplay();};
document.getElementById("restExtra").onclick=()=>{restRemaining+=30;if(restInterval)runRest();else updateRestDisplay();};
document.addEventListener("visibilitychange",restTick);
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

function saveWorkoutSession(program, completedPlan) {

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
        programName: program?.name || null,
        programGroup: program?.groupId || "",
        completedPlan,
        date: new Date().toISOString(),

        duration: duration,

        sets: activeWorkoutEntries.length,

        volume: volume,

        reps: reps,

        exercises: [...activeWorkoutEntries]

    };

    workoutSessions.push(session);

    localStorage.setItem(
        "punttiSessions",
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

function deleteWorkoutSession(index) {

    if (workoutActive) {
        showToast("Lopeta ensin aktiivinen harjoitus");
        return;
    }

    const session = workoutSessions[index];

    if (!session) {
        return;
    }

    const confirmed = confirm(
        "Haluatko varmasti poistaa tämän harjoituksen " +
        "ja siihen kuuluvat sarjat? " +
        "Poistoa ei voi peruuttaa."
    );

    if (!confirmed) {
        return;
    }

    for (const exercise of session.exercises) {

        const entryIndex = workoutEntries.findIndex(function(entry) {
            return entry.date === exercise.date &&
                entry.exercise === exercise.exercise &&
                entry.weight === exercise.weight &&
                entry.reps === exercise.reps &&
                entry.sessionId === exercise.sessionId;
        });

        if (entryIndex !== -1) {
            workoutEntries.splice(entryIndex, 1);
        }
    }

    workoutSessions.splice(index, 1);

    localStorage.setItem(
        "punttiSessions",
        JSON.stringify(workoutSessions)
    );

    localStorage.setItem(
        "punttiWorkouts",
        JSON.stringify(workoutEntries)
    );

    renderWorkoutDiary();
    renderWorkoutHistory();

    updateStats();
    updateWeeklyAnalytics();
    renderWeeklyVolumeChart();

    renderWeeklyCalendar();
    renderActivityCalendar();

    updatePreviousPerformance();
    updateProgressFeedback();

    showToast("Harjoitus poistettu");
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
        const deleteSessionButton = document.createElement("button");

deleteSessionButton.type = "button";
deleteSessionButton.className = "delete-session-button";
deleteSessionButton.textContent = "Poista harjoitus";

deleteSessionButton.addEventListener("click", function() {
    deleteWorkoutSession(i);
});

card.appendChild(deleteSessionButton);

        diary.appendChild(card);

    }

}

renderWorkoutDiary();

let editingProgramIndex = null;

const programEditor =
    document.getElementById("programEditor");

function openProgramEditor() {

    editingProgramIndex = null;
    fillGroupSelect(document.getElementById("programGroup"), "");
    document.getElementById("groupBuilder").hidden = true;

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
    groupId: document.getElementById("programGroup").value,

    exercises: exercises

    };

    if (editingProgramIndex === null) {

        trainingPrograms.push(program);

    } else {

        trainingPrograms[editingProgramIndex] = program;

    }

    localStorage.setItem(
        "punttiPrograms",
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
    renderGroupControls();
    const cards = new Map();
    for (const group of [...programGroups, {id:"",name:"Erilliset harjoitukset"}]) {
        const card = makeGroupCard(group);
        cards.set(group.id, card);
        list.appendChild(card);
    }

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

heading.textContent = program.name;
        const dayBadge=document.createElement("span"); dayBadge.className="day-badge";dayBadge.textContent=dayName?dayName.slice(0,2).toUpperCase():"–";summary.append(dayBadge);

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

        (cards.get(program.groupId || "") || cards.get("")).appendChild(card);

    }

}

function editProgram(index) {
    document.getElementById("groupBuilder").hidden = true;

    editingProgramIndex = index;

    const program = trainingPrograms[index];
    fillGroupSelect(document.getElementById("programGroup"), program.groupId);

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
        "punttiPrograms",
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

    const sessions = periodSessions();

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
    renderStatsComparison(sessions);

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

    const sessions = periodSessions();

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

    const data = periodVolumeData();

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
                            ? "#e53935"
                            : "#923835";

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
                        color: "#999999"
                    },

                    grid: {
                        display: false
                    }

                },

                y: {

                    beginAtZero: true,

                    ticks: {
                        color: "#999999"
                    },

                    grid: {
                        color: "#303030"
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
        "punttiPrograms",
        JSON.stringify(trainingPrograms)
    );

    renderCustomPrograms();

    updateProgramSelect();

}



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

    const group = createProgramGroup("5-jakoinen – Voima ja massa");
    for (const program of presetFiveDayProgram) {
        trainingPrograms.push({...JSON.parse(JSON.stringify(program)), groupId:group.id});
    }
    activeGroupId = group.id;
    openProgramGroups.add(group.id);
    saveProgramGroups();

    localStorage.setItem(
        "punttiPrograms",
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

        const programs = scheduledPrograms().filter(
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
        if(workoutSessions.some(x=>x.completedPlan && new Date(x.date).toDateString()===date.toDateString() && programs.some(p=>p.name===x.programName&&(p.groupId||"")===x.programGroup)))button.classList.add("done-day");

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

    const selectedPrograms = scheduledPrograms().filter(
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

    return scheduledPrograms().find(program =>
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

document.getElementById("dashboardFinishWorkout").hidden =
    !workoutActive;

if (workoutActive) {

    title.textContent = activeProgram
        ? activeProgram.name
        : "Vapaa harjoitus";

    info.textContent = "Harjoitus käynnissä";

    label.textContent = "Jatka harjoitusta";

    freeButton.hidden = true;

    return;
}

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

    renderExerciseSwitchList();

    renderCurrentExerciseSets();

    renderProgressRecommendation();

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
    const whole = document.getElementById("wholeProgress"); whole.max = totalSets || 1; whole.value = completedTotal;
    document.getElementById("planName").textContent=program.name+" · "+completedTotal+"/"+totalSets+" sarjaa";document.getElementById("planPercent").textContent=Math.round(100*completedTotal/(totalSets||1))+" %";
    document.getElementById("nextExerciseHint").textContent = nextExercise ? "Seuraava keskeneräinen: " + nextExercise.name : "Lisäsarjat: " + Math.max(0, activeWorkoutEntries.length-completedTotal);

    document.getElementById(
    "trackerExercisePosition"
).textContent = "Nykyinen liike";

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

        if (!completionShown) { completionShown = true; document.getElementById("completeName").textContent=program.name;document.getElementById("completeSets").textContent=activeWorkoutEntries.length;document.getElementById("completeVolume").textContent=activeWorkoutEntries.reduce((a,e)=>a+e.volume,0).toLocaleString("fi-FI")+" kg";document.getElementById("completeTime").textContent=document.getElementById("workoutTimer").textContent;document.getElementById("completeDialog").showModal(); }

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
function refreshTrainingReady() {
    const ready = document.getElementById("trainingReady");
    const panel = document.getElementById("activeWorkoutPanel");

    ready.hidden = workoutActive;

    panel.hidden = !workoutActive &&
        document.getElementById("workoutSummary").hidden;

    const p = getTodayProgram();
    const preview = document.getElementById("trainingPreview");

    preview.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = p ? p.name : "Lepopäivä";

    preview.append(title);

    if (p) {
        const totalSets = p.exercises.reduce(function(sum, e) {
            return sum + Number(e.sets);
        }, 0);

        const info = document.createElement("div");
        info.className = "training-preview-info";

        info.textContent =
            p.exercises.length + " liikettä · " +
            totalSets + " sarjaa";

        preview.append(info);

        const list = document.createElement("div");
        list.className = "training-preview-list";

        for (const e of p.exercises) {
            const row = document.createElement("div");
            row.className = "training-preview-row";

            const name = document.createElement("span");
            name.textContent = e.name;

            const target = document.createElement("small");
            target.textContent =
                e.sets + " × " + formatProgramReps(e);

            row.append(name, target);
            list.append(row);
        }

        preview.append(list);
    }

    const choice = document.getElementById("trainingChoice");

    choice.replaceChildren();

    trainingPrograms.forEach(function(p, i) {
        choice.add(new Option(p.name, i));
    });

    document.getElementById("trainingStart").textContent =
        p ? "Aloita " + p.name : "Aloita vapaa treeni";
}
function periodSessions(){const days=Number(document.getElementById("statsPeriod").value);return workoutSessions.filter(x=>!days||Date.parse(x.date)>=Date.now()-days*86400000);}
function periodVolumeData(){const buckets=new Map();for(const x of periodSessions()){const d=new Date(x.date);const key=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");buckets.set(key,(buckets.get(key)||0)+x.volume);}const keys=[...buckets.keys()].sort();return {labels:keys,volumes:keys.map(k=>buckets.get(k))};}
function renderStatsComparison(sessions){const days=Number(document.getElementById("statsPeriod").value), now=Date.now();const previous=workoutSessions.filter(x=>Date.parse(x.date)<now-days*86400000&&Date.parse(x.date)>=now-2*days*86400000);document.getElementById("statsComparison").textContent=days?`Harjoituksia ${sessions.length} · edellisellä jaksolla ${previous.length} · keskimäärin ${sessions.length?Math.round(sessions.reduce((a,x)=>a+(x.duration||0),0)/sessions.length/60):0} min`:"Kaikki harjoitukset";}
let activityMonth=new Date();
function renderActivityCalendar() {

    const root = document.getElementById("activityCalendar");
    root.replaceChildren();

    const y = activityMonth.getFullYear();
    const m = activityMonth.getMonth();

    document.getElementById("monthLabel").textContent =
        activityMonth.toLocaleDateString("fi-FI", {
            month: "long",
            year: "numeric"
        });

    for (const d of ["MA", "TI", "KE", "TO", "PE", "LA", "SU"]) {
        const x = document.createElement("small");
        x.textContent = d;
        root.append(x);
    }

    for (let i = 0; i < (new Date(y, m, 1).getDay() + 6) % 7; i++) {
        root.append(document.createElement("span"));
    }

    let goal = 0;
    let done = 0;

    for (let i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) {

        const date = new Date(y, m, i);

        const sessions = workoutSessions.filter(
            x => new Date(x.date).toDateString() === date.toDateString()
        );

        const planned = scheduledPrograms().filter(
            p => Number(p.day) === date.getDay()
        );

        goal += planned.length;

        done += planned.filter(p =>
            sessions.some(x =>
                x.completedPlan &&
                x.programName === p.name &&
                x.programGroup === (p.groupId || "")
            )
        ).length;

        const b = document.createElement("button");

        b.textContent = i;
        b.className = sessions.length ? "activity-done" : "";

        b.onclick = () => {
            renderActivityDetails(date, sessions);
        };

        root.append(b);
    }

    document.getElementById("activityGoal").textContent =
        `Kuukauden treenitavoite · ${done} / ${goal} harjoitusta`;

    const pct = goal ? Math.round(done / goal * 100) : 0;

    document.getElementById("goalPercent").textContent =
        goal ? pct + " %" : "–";

    document.getElementById("goalRing").style.setProperty(
        "--goal", pct + "%"
    );
}document.getElementById("trainingStart").onclick=startTodayWorkout;document.getElementById("trainingFree").onclick=startFreeWorkout;document.getElementById("trainingOther").onclick=()=>{const i=document.getElementById("trainingChoice").value;if(i==="")return;programSelect.value=i;programSelect.dispatchEvent(new Event("change"));startWorkout();const e=trainingPrograms[Number(i)].exercises[0];if(e){document.getElementById("exerciseInput").value=e.name;document.getElementById("repsInput").value=e.reps;updateExerciseSetTracker();updatePreviousPerformance();updateProgressFeedback();}};
document.getElementById("completeContinue").onclick=()=>document.getElementById("completeDialog").close();document.getElementById("completeFinish").onclick=()=>{document.getElementById("completeDialog").close();finishWorkout();};
for(const id of ["progressPeriod","progressMetric"])document.getElementById(id).onchange=renderProgressChart;
for(const id of ["recordSearch","recordMuscle"])document.getElementById(id).addEventListener("input",renderPersonalRecords);
document.getElementById("statsPeriod").onchange=()=>{updateWeeklyAnalytics();renderWeeklyVolumeChart();};
document.getElementById("monthBack").onclick=()=>{activityMonth.setDate(1);activityMonth.setMonth(activityMonth.getMonth()-1);renderActivityCalendar();};document.getElementById("monthNext").onclick=()=>{activityMonth.setDate(1);activityMonth.setMonth(activityMonth.getMonth()+1);renderActivityCalendar();};
for(const b of navButtons)b.addEventListener("click",()=>{if(b.dataset.page==="training")refreshTrainingReady();if(b.dataset.page==="statistics")renderActivityCalendar();if(b.dataset.page==="progress")renderProgressChart();});
refreshTrainingReady();renderActivityCalendar();

// Kokonaisuuseditori: luonnos pysyy erillään tallennetuista ohjelmista.
let builderGroup = null;
const builder = document.getElementById("groupBuilder");
const builderDays = document.getElementById("builderDays");
function openGroupBuilder(group = null) {
    builderGroup = group;
    document.getElementById("programEditor").hidden = true;
    document.getElementById("builderTitle").textContent = group ? "Muokkaa ohjelmakokonaisuutta" : "Uusi ohjelmakokonaisuus";
    document.getElementById("builderName").value = group?.name || "";
    builderDays.replaceChildren();
    const members = group ? trainingPrograms.filter(p => p.groupId === group.id) : [];
    if (members.length) members.forEach(addBuilderDay); else addBuilderDay();
    builder.hidden = false;
    builder.scrollIntoView({block:"start"});
}
function addBuilderDay(program = null) {
    const card = document.createElement("details");
card.className = "builder-day";
card.open = !program;
    card.innerHTML = `<div class="builder-day-head"><input class="builder-day-name" required placeholder="Harjoituksen nimi"><select class="builder-weekday" aria-label="Viikonpäivä"><option value="">Ei päivää</option><option value="1">MA</option><option value="2">TI</option><option value="3">KE</option><option value="4">TO</option><option value="5">PE</option><option value="6">LA</option><option value="0">SU</option></select><button type="button" class="builder-remove-day" aria-label="Poista harjoituspäivä">×</button></div><div class="builder-exercises"></div><button type="button" class="secondary-button builder-add-exercise">+ Lisää liike</button>`;
    card.querySelector(".builder-day-name").value = program?.name || "";
    card.querySelector(".builder-weekday").value = program?.day ?? "";
    const summary = document.createElement("summary");
summary.className = "builder-day-summary";

function updateDaySummary() {
    const name = card.querySelector(".builder-day-name").value;
    const weekday = card.querySelector(".builder-weekday");
    const day = weekday.options[weekday.selectedIndex].text;
    const count = card.querySelectorAll(".builder-exercise").length;

    summary.textContent =
        day + " · " +
        (name || "Uusi harjoitus") +
        " · " + count + " liikettä";
}

card.prepend(summary);

card.addEventListener("input", updateDaySummary);
card.addEventListener("change", updateDaySummary);

const observer = new MutationObserver(updateDaySummary);

observer.observe(
    card.querySelector(".builder-exercises"),
    { childList: true }
);

updateDaySummary();
    const rows = card.querySelector(".builder-exercises");
    card.querySelector(".builder-remove-day").onclick = () => card.remove();
    card.querySelector(".builder-add-exercise").onclick = () => addBuilderExercise(rows);
    builderDays.append(card);
    if(program?.exercises.length) program.exercises.forEach(e=>addBuilderExercise(rows,e)); else addBuilderExercise(rows);
}
function addBuilderExercise(rows, exercise = null) {
    const row = document.createElement("div");
    row.className = "builder-exercise";

    row.innerHTML = `
        <div class="builder-exercise-head">
            <select hidden>
                <option value="">Valitse liike</option>
            </select>

            <button type="button" class="exercise-picker-button">
                Valitse liike
            </button>

            <button type="button" class="remove-builder-exercise">
                ×
            </button>
        </div>

        <div class="exercise-picker-panel" hidden>
            <input type="search"
                   placeholder="Hae liikettä tai lihasryhmää..."
                   class="exercise-picker-search">

            <div class="exercise-picker-results"></div>
        </div>

        <div class="builder-numbers">
            <label>Sarjat
                <input type="number" min="1" required value="3">
            </label>

            <label>Toistot min
                <input type="number" min="1" required value="8">
            </label>

            <label>Toistot max
                <input type="number" min="1" required value="12">
            </label>
        </div>
    `;

    const select = row.querySelector("select");
    const pickerButton = row.querySelector(".exercise-picker-button");
    const panel = row.querySelector(".exercise-picker-panel");
    const searchInput = row.querySelector(".exercise-picker-search");
    const results = row.querySelector(".exercise-picker-results");

    exerciseLibrary.forEach(function(e) {
        select.add(new Option(e.name, e.name));
    });

    function renderSearchResults() {
        const search = searchInput.value.toLowerCase().trim();

        results.innerHTML = "";

        const matches = exerciseLibrary.filter(function(e) {
            const text = (e.name + " " + e.muscle).toLowerCase();

            return search.split(/\s+/).every(function(word) {
                return text.includes(word);
            });
        });

        matches.forEach(function(e) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "exercise-picker-result";

            const name = document.createElement("span");
            name.textContent = e.name;

            const muscle = document.createElement("small");
            muscle.textContent = e.muscle;

            button.append(name, muscle);

            button.addEventListener("click", function() {
                select.value = e.name;
                pickerButton.textContent = e.name;

                panel.hidden = true;
                searchInput.value = "";
            });

            results.appendChild(button);
        });

        if (matches.length === 0) {
            results.textContent = "Liikkeitä ei löytynyt.";
        }
    }

    pickerButton.addEventListener("click", function() {
        panel.hidden = !panel.hidden;

        if (!panel.hidden) {
            searchInput.value = "";
            renderSearchResults();
            searchInput.focus();
        }
    });

    searchInput.addEventListener("input", renderSearchResults);

    if (exercise) {
        if (![...select.options].some(o => o.value === exercise.name)) {
            select.add(new Option(exercise.name, exercise.name));
        }

        select.value = exercise.name;
        pickerButton.textContent = exercise.name;

        const inputs = row.querySelectorAll('input[type="number"]');

        inputs[0].value = exercise.sets;
        inputs[1].value = exercise.reps;
        inputs[2].value = exercise.repsMax ?? exercise.reps;
    }

    row.querySelector(".remove-builder-exercise")
        .addEventListener("click", function() {
            row.remove();
        });

    rows.append(row);
}
document.getElementById("builderAddDay").onclick=()=>addBuilderDay();
document.getElementById("builderCancel").onclick=()=>{builder.hidden=true;builderDays.replaceChildren();};
builder.addEventListener("submit", event=>{
    event.preventDefault();
    if(workoutActive){alert("Lopeta aktiivinen harjoitus ennen ohjelman tallentamista.");return;}
    const name=document.getElementById("builderName").value.trim();
    const drafts=[...builderDays.children].map(card=>({name:card.querySelector(".builder-day-name").value.trim(),day:card.querySelector(".builder-weekday").value,exercises:[...card.querySelectorAll(".builder-exercise")].map(row=>{const [sets,reps,repsMax]=[...row.querySelectorAll('input[type="number"]')].map(i=>Number(i.value));return {name:row.querySelector("select").value,sets,reps,repsMax};})}));
    if(!name||!drafts.length||drafts.some(p=>!p.name||!p.exercises.length||p.exercises.some(e=>!e.name||![e.sets,e.reps,e.repsMax].every(n=>Number.isInteger(n)&&n>0)||e.repsMax<e.reps))){alert("Anna nimet, lisää liikkeet ja tarkista sarjat sekä toistoalueet.");return;}
    if(new Set(drafts.map(p=>p.name.toLowerCase())).size!==drafts.length){alert("Anna harjoituksille eri nimet.");return;}
    const group=builderGroup||createProgramGroup(name);group.name=name;
    if(builderGroup){for(let i=trainingPrograms.length-1;i>=0;i--)if(trainingPrograms[i].groupId===group.id)trainingPrograms.splice(i,1);}
    trainingPrograms.push(...drafts.map(p=>({...p,groupId:group.id})));
    openProgramGroups.add(group.id);saveProgramGroups();builder.hidden=true;builderDays.replaceChildren();renderCustomPrograms();updateProgramSelect();renderActivityCalendar();showToast("Ohjelmakokonaisuus tallennettu");
});

/* Harjoituksen liikkeiden vapaa valinta */

function renderExerciseSwitchList() {

    const list = document.getElementById(
        "exerciseSwitchList"
    );

    const menu = document.getElementById(
        "exerciseSwitchMenu"
    );

    list.replaceChildren();

    menu.hidden = !workoutActive || !activeProgram;

    if (!workoutActive || !activeProgram) {
        return;
    }

    const currentExercise = document.getElementById(
        "exerciseInput"
    ).value;

    for (const exercise of activeProgram.exercises) {

        const completedSets = activeWorkoutEntries.filter(
            entry => entry.exercise === exercise.name
        ).length;

        const targetSets = Number(exercise.sets);

        const button = document.createElement("button");

        button.type = "button";
        button.className = "exercise-switch-option";

        button.classList.toggle(
            "selected",
            exercise.name === currentExercise
        );

        button.classList.toggle(
            "completed",
            completedSets >= targetSets
        );

        const name = document.createElement("span");
        name.textContent = exercise.name;

        const count = document.createElement("small");
        count.textContent = completedSets + "/" + targetSets;

        button.append(name, count);

        button.addEventListener("click", function() {

            selectWorkoutExercise(exercise);

        });

        list.append(button);
    }
}
function selectWorkoutExercise(exercise) {

    if (!workoutActive || !activeProgram) {
        return;
    }

    document.getElementById("exerciseInput").value =
        exercise.name;

    document.getElementById("repsInput").value =
        exercise.reps;

    handleExerciseChange();

    updatePreviousPerformance();

    updateProgressFeedback();

    updateExerciseSetTracker();

    document.getElementById(
        "exerciseSwitchMenu"
    ).open = false;

    showToast("Valittu liike: " + exercise.name);
}
/* 53 – Aktiivisen harjoituksen sarjat */

function renderCurrentExerciseSets() {

    const exercise = document.getElementById(
        "exerciseInput"
    ).value;

    const list = document.getElementById(
        "currentExerciseSetsList"
    );

    const sets = activeWorkoutEntries.filter(
        entry => entry.exercise === exercise
    );

    list.replaceChildren();

    document.getElementById(
        "currentExerciseSetsTitle"
    ).textContent =
        "Suoritetut sarjat (" + sets.length + ")";

    if (sets.length === 0) {
        list.textContent = "Ei vielä suoritettuja sarjoja.";
        return;
    }

    sets.forEach(function(workout, index) {

        const row = document.createElement("div");
        row.className = "editable-set-row";

        const info = document.createElement("span");

        info.textContent =
            (index + 1) + ".  " +
            workout.weight + " kg × " + workout.reps;

        const edit = document.createElement("button");

        edit.type = "button";
        edit.innerHTML = '<i data-lucide="pencil"></i>';
edit.className = "edit-active-set";
edit.setAttribute("aria-label", "Muokkaa sarjaa");
edit.title = "Muokkaa sarjaa";

        edit.addEventListener("click", function() {
            editActiveSet(workout);
        });

        const remove = document.createElement("button");

        remove.type = "button";
        remove.innerHTML = '<i data-lucide="trash-2"></i>';
remove.setAttribute("aria-label", "Poista sarja");
remove.title = "Poista sarja";
        remove.className = "remove-active-set";

        remove.addEventListener("click", function() {
            removeActiveSet(workout);
        });

        row.append(info, edit, remove);
                list.append(row);
    });

    lucide.createIcons();
}

function editActiveSet(workout) {

    if (!workoutActive ||
        !activeWorkoutEntries.includes(workout) ||
        !workoutEntries.includes(workout)) {
        return;
    }

    const existing = document.getElementById("activeSetEditor");

    if (existing) {
        existing.remove();
    }

    const editor = document.createElement("div");
    editor.id = "activeSetEditor";
    editor.className = "active-set-editor";

    editor.innerHTML = `
        <h3>Muokkaa sarjaa</h3>

        <div class="set-inputs">

            <div class="input-group">
                <label for="editSetWeight">Paino (kg)</label>
                <input id="editSetWeight"
                       type="number"
                       min="0"
                       step="any">
            </div>

            <div class="input-group">
                <label for="editSetReps">Toistot</label>
                <input id="editSetReps"
                       type="number"
                       min="1"
                       step="1">
            </div>

        </div>

        <div class="active-set-editor-actions">
            <button type="button" id="cancelSetEdit">
                Peruuta
            </button>

            <button type="button" id="saveSetEdit">
                Tallenna
            </button>
        </div>
    `;

    document.getElementById(
        "currentExerciseSetsList"
    ).append(editor);

    const weightInput = editor.querySelector("#editSetWeight");
    const repsInput = editor.querySelector("#editSetReps");

    weightInput.value = workout.weight;
    repsInput.value = workout.reps;

    editor.querySelector("#cancelSetEdit")
        .addEventListener("click", function() {
            editor.remove();
        });

    editor.querySelector("#saveSetEdit")
        .addEventListener("click", function() {

            const weight = Number(weightInput.value);
            const reps = Number(repsInput.value);

            if (
                weightInput.value.trim() === "" ||
                !Number.isFinite(weight) ||
                weight < 0 ||
                !Number.isInteger(reps) ||
                reps < 1
            ) {
                showToast("Tarkista paino ja toistomäärä");
                return;
            }

            if (!workoutActive ||
                !activeWorkoutEntries.includes(workout) ||
                !workoutEntries.includes(workout)) {
                editor.remove();
                return;
            }

            workout.weight = weight;
            workout.reps = reps;
            workout.volume = weight * reps;

            editor.remove();

            refreshEditedWorkout();

            showToast("Sarja päivitetty");
        });

    weightInput.focus();
}


function removeActiveSet(workout) {

    if (!workoutActive ||
        !activeWorkoutEntries.includes(workout) ||
        !workoutEntries.includes(workout)) {
        return;
    }

    if (!confirm("Haluatko poistaa tämän sarjan?")) {
        return;
    }

    for (const entries of [
        activeWorkoutEntries,
        workoutEntries,
        sessionEntries
    ]) {

        const index = entries.indexOf(workout);

        if (index !== -1) {
            entries.splice(index, 1);
        }
    }

    refreshEditedWorkout();

    showToast("Sarja poistettu");
}
function refreshEditedWorkout() {

    localStorage.setItem(
        "punttiWorkouts",
        JSON.stringify(workoutEntries)
    );

    document.getElementById("sessionSets").textContent =
        sessionEntries.length;

    updateActiveWorkoutStats();
    renderActiveWorkout();
    renderWorkoutHistory();

    updateStats();
    updateExerciseSetTracker();
    updatePreviousPerformance();
    updateProgressFeedback();

    renderCurrentExerciseSets();
    saveActiveWorkout();
}

/* =================================
   54 – AKTIIVISEN TREENIN TALLENNUS
================================= */

function saveActiveWorkout() {

    if (!workoutActive) {
        if (localStorage.getItem("punttiActiveWorkout") !== null) {
            localStorage.removeItem("punttiActiveWorkout");
        }
        return;
    }

    const draft = {

        program: activeProgram,

        startTime: workoutStartTime,

        sessionStartTime: sessionStartTime,

        exercise: document.getElementById(
            "exerciseInput"
        ).value,

        weight: document.getElementById(
            "weightInput"
        ).value,

        reps: document.getElementById(
            "repsInput"
        ).value,

        restDuration: restDuration,

        restRemaining: restRemaining,

        restEndTime: restEndTime,

        restRunning: restInterval !== null,

        completionShown: completionShown

    };

    const serialized = JSON.stringify(draft);
    if (localStorage.getItem("punttiActiveWorkout") !== serialized) {
        localStorage.setItem("punttiActiveWorkout", serialized);
    }
}

function restoreActiveWorkout() {

    const saved = localStorage.getItem(
        "punttiActiveWorkout"
    );

    if (!saved) return;

    let draft;

    try {
        draft = JSON.parse(saved);
    } catch (error) {
        console.error("Harjoituksen palautus epäonnistui", error);
        return;
    }

    if (!draft || !Number.isFinite(draft.sessionStartTime)
    || !Number.isFinite(draft.startTime)) {
    return;
}

// Tarkistetaan, onko harjoitus jo tallennettu.
const alreadyCompleted = workoutSessions.some(session =>
    session.exercises.some(entry =>
        entry.sessionId === draft.sessionStartTime
    )
);

if (alreadyCompleted) {
    localStorage.removeItem("punttiActiveWorkout");
    return;
}

    workoutActive = true;

    activeProgram = draft.program;

    workoutStartTime = draft.startTime;

    sessionStartTime = draft.sessionStartTime;

    completionShown = draft.completionShown || false;

    const savedEntries = workoutEntries.filter(
        entry => entry.sessionId === sessionStartTime
    );

    activeWorkoutEntries.length = 0;

    activeWorkoutEntries.push(...savedEntries);

    sessionEntries = [...savedEntries];

    document.getElementById(
        "activeWorkoutPanel"
    ).hidden = false;

    document.getElementById(
        "trainingReady"
    ).hidden = true;

    document.getElementById(
        "activeWorkoutIndicator"
    ).hidden = false;

    document.getElementById(
        "finishWorkout"
    ).textContent = "Lopeta harjoitus";

    document.getElementById(
        "workoutStatus"
    ).textContent = "Treeni käynnissä";

    document.getElementById(
        "workoutSummary"
    ).hidden = true;

    document.getElementById(
        "exerciseInput"
    ).value = draft.exercise || "";

    lastSelectedExercise = draft.exercise || "";

    document.getElementById(
        "weightInput"
    ).value = draft.weight ?? "";

    document.getElementById(
        "repsInput"
    ).value = draft.reps ?? "";

    document.getElementById(
        "sessionSets"
    ).textContent = sessionEntries.length;

    updateActiveWorkoutStats();

    renderActiveWorkout();

    updateExerciseSetTracker();

    updatePreviousPerformance();

    updateProgressFeedback();

    startWorkoutTimer();

    restoreRestTimer(draft);

    document.querySelector(
        '.nav-button[data-page="training"]'
    ).click();

    showToast("Keskeneräinen harjoitus palautettu");
}

function restoreRestTimer(draft) {

    clearInterval(restInterval);

    restInterval = null;

    restDuration = draft.restDuration || 120;

    restRemaining = draft.restRemaining ?? restDuration;

    restEndTime = draft.restEndTime;

    document.getElementById(
        "restChoice"
    ).value = String(restDuration);

    if (draft.restRunning) {

        restRemaining = Math.max(
            0,
            Math.ceil(
                (restEndTime - Date.now()) / 1000
            )
        );

        if (restRemaining > 0) {

            restInterval = setInterval(
                restTick,
                250
            );
        }
    }

    updateRestDisplay();
}
setInterval(saveActiveWorkout, 1000);

window.addEventListener(
    "pagehide",
    saveActiveWorkout
);

document.addEventListener(
    "visibilitychange",
    function() {

        if (document.hidden) {
            saveActiveWorkout();
        }
    }
);

restoreActiveWorkout();

/* =================================
   55 – VARMUUSKOPIOINTI
================================= */

function createBackupPanel() {

    const panel = document.createElement("section");

    panel.className = "recent";
    panel.id = "backupPanel";

    panel.innerHTML = `
        <h2>Varmuuskopiointi</h2>

        <p>Tallenna harjoitustietosi tai siirrä ne toiselle laitteelle.</p>

        <button id="exportBackup" type="button">
            <i data-lucide="download"></i>
            Lataa varmuuskopio
        </button>

        <button id="importBackup" type="button">
            <i data-lucide="upload"></i>
            Palauta varmuuskopio
        </button>

        <input type="file"
               id="backupFile"
               accept=".json,application/json"
               hidden>

        <small id="lastBackupDate"></small>
    `;

    document.getElementById("settings").append(panel);

    document.getElementById("exportBackup")
        .addEventListener("click", exportBackup);

    document.getElementById("importBackup")
        .addEventListener("click", function() {

            if (workoutActive) {
                showToast("Lopeta ensin aktiivinen harjoitus");
                return;
            }

            document.getElementById("backupFile").click();
        });

    document.getElementById("backupFile")
        .addEventListener("change", importBackup);

    updateBackupDate();

    lucide.createIcons();
}

function exportBackup() {

    if (workoutActive) {
        showToast("Lopeta ensin aktiivinen harjoitus");
        return;
    }

    const backup = {

        app: "Puntti",

        version: 1,

        createdAt: new Date().toISOString(),

        data: {

            workouts: workoutEntries,

            sessions: workoutSessions,

            programs: trainingPrograms,
            programGroups: programGroups,
            activeGroupId: activeGroupId,
            settings: appSettings

        }
    };

    const json = JSON.stringify(backup, null, 2);

    const blob = new Blob(
        [json],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "Puntti-varmuuskopio-" +
        new Date().toISOString().slice(0, 10) +
        ".json";

    document.body.append(link);

    link.click();

    link.remove();

    setTimeout(function() {
        URL.revokeObjectURL(url);
    }, 1000);

    localStorage.setItem(
        "punttiLastBackup",
        new Date().toISOString()
    );

    updateBackupDate();

    showToast("Varmuuskopio luotu");
}

function validateBackup(backup) {

    if (
        !backup ||
        backup.app !== "Puntti" ||
        backup.version !== 1 ||
        !backup.data
    ) {
        return false;
    }

    const { workouts, sessions, programs } = backup.data;
    const { programGroups, activeGroupId } = backup.data;

if (programGroups !== undefined) {

    if (!Array.isArray(programGroups)) {
        return false;
    }

    if (!programGroups.every(group =>
        group &&
        typeof group.id === "string" &&
        typeof group.name === "string"
    )) {
        return false;
    }

    const groupIds = new Set(
        programGroups.map(group => group.id)
    );

    if (groupIds.size !== programGroups.length) {
        return false;
    }

    if (
        typeof activeGroupId !== "string" ||
        (activeGroupId !== "" && !groupIds.has(activeGroupId))
    ) {
        return false;
    }
}

    if (
        !Array.isArray(workouts) ||
        !Array.isArray(sessions) ||
        !Array.isArray(programs)
    ) {
        return false;
    }

    function validSet(set) {

        return set &&
            typeof set.exercise === "string" &&
            Number.isFinite(set.weight) &&
            set.weight >= 0 &&
            Number.isInteger(set.reps) &&
            set.reps > 0 &&
            Number.isFinite(set.volume);
    }

    return (

        workouts.every(validSet) &&

        sessions.every(session =>
            session &&
            typeof session.date === "string" &&
            Array.isArray(session.exercises) &&
            session.exercises.every(validSet) &&
            Number.isFinite(session.duration) &&
            Number.isFinite(session.sets) &&
            Number.isFinite(session.volume) &&
            Number.isFinite(session.reps)
        ) &&

        programs.every(program =>
            program &&
            typeof program.name === "string" &&
            Array.isArray(program.exercises) &&
            program.exercises.every(exercise =>
                exercise &&
                typeof exercise.name === "string" &&
                Number.isInteger(Number(exercise.sets)) &&
                Number(exercise.sets) > 0
            )
        )
    );
}

async function importBackup(event) {

    const file = event.target.files[0];

    event.target.value = "";

    if (!file) return;

    if (workoutActive) {
        showToast("Lopeta ensin aktiivinen harjoitus");
        return;
    }

    let backup;

    try {

        const text = await file.text();

        backup = JSON.parse(text);

        if (!validateBackup(backup)) {
            showToast("Virheellinen varmuuskopio");
            return;
        }

    } catch (error) {

        showToast("Tiedostoa ei voitu lukea");

        return;
    }

    if (workoutActive) return;

    const accepted = confirm(

        "Varmuuskopio sisältää:\n\n" +

        backup.data.workouts.length + " sarjaa\n" +

        backup.data.sessions.length + " harjoitusta\n" +

        backup.data.programs.length + " ohjelmaa\n" +

        (backup.data.programGroups?.length ?? 0) +
        " ohjelmakokonaisuutta\n\n" +

        "Nykyiset tiedot korvataan. Jatketaanko?"
    );

    if (!accepted) return;

    const previous = {

        punttiWorkouts:
            localStorage.getItem("punttiWorkouts"),

        punttiSessions:
            localStorage.getItem("punttiSessions"),

        punttiPrograms:
            localStorage.getItem("punttiPrograms"),

        punttiSettings:
            localStorage.getItem("punttiSettings"),

        punttiProgramGroups:
            localStorage.getItem("punttiProgramGroups"),

        punttiActiveGroup:
            localStorage.getItem("punttiActiveGroup")

    };

    try {

        localStorage.setItem(
            "punttiWorkouts",
            JSON.stringify(backup.data.workouts)
        );

        localStorage.setItem(
            "punttiSessions",
            JSON.stringify(backup.data.sessions)
        );

        localStorage.setItem(
            "punttiPrograms",
            JSON.stringify(backup.data.programs)
        );

if (Array.isArray(backup.data.programGroups)) {

    localStorage.setItem(
        "punttiProgramGroups",
        JSON.stringify(backup.data.programGroups)
    );

    localStorage.setItem(
        "punttiActiveGroup",
        backup.data.activeGroupId
    );

} else {

    localStorage.removeItem("punttiProgramGroups");
    localStorage.removeItem("punttiActiveGroup");

}

        if (backup.data.settings) {

    localStorage.setItem(
        "punttiSettings",
        JSON.stringify(backup.data.settings)
    );
}

    } catch (error) {

        for (const [key, value] of Object.entries(previous)) {

            if (value === null) {
                localStorage.removeItem(key);
            } else {
                localStorage.setItem(key, value);
            }
        }

        showToast("Palauttaminen epäonnistui");

        return;
    }

    localStorage.removeItem("punttiActiveWorkout");

    alert("Varmuuskopio palautettu onnistuneesti.");

    location.reload();
}
function updateBackupDate() {

    const date = localStorage.getItem(
        "punttiLastBackup"
    );

    document.getElementById(
        "lastBackupDate"
    ).textContent = date

        ? "Viimeisin varmuuskopio: " +
          new Date(date).toLocaleString("fi-FI")

        : "Ei vielä varmuuskopioita";
}

createBackupPanel();
/* 55B – Harjoituksen lopettaminen päävalikosta */

document.getElementById("dashboardFinishWorkout")
    .addEventListener("click", function() {

        if (!workoutActive) return;

        if (confirm("Haluatko lopettaa harjoituksen?")) {

            document.getElementById("finishWorkout").click();

        }
    });

    function saveSettings() {
    localStorage.setItem(
        "punttiSettings",
        JSON.stringify(appSettings)
    );
}

function applyDefaultRest() {

    clearInterval(restInterval);
    restInterval = null;
    restEndTime = null;

    restDuration = appSettings.defaultRest;
    restRemaining = restDuration;

    document.getElementById("restChoice").value =
        String(restDuration);

    updateRestDisplay();
}

function initializeSettings() {

    const restSetting =
        document.getElementById("defaultRestSetting");

    const soundSetting =
        document.getElementById("restSoundSetting");

    restSetting.value = String(appSettings.defaultRest);
    soundSetting.checked = appSettings.restSound;

    restSetting.addEventListener("change", function() {

        appSettings.defaultRest = Number(this.value);

        saveSettings();

        if (!workoutActive) {
            applyDefaultRest();
        }

        showToast("Asetus tallennettu");
    });

    soundSetting.addEventListener("change", function() {

        appSettings.restSound = this.checked;

        saveSettings();

        showToast("Asetus tallennettu");
    });

    if (!workoutActive) {
        applyDefaultRest();
    }
}

initializeSettings();

const weeklyGoalSetting =
    document.getElementById("weeklyGoalSetting");

weeklyGoalSetting.value = String(appSettings.weeklyGoal);

function updateWeeklyGoal() {

    document.getElementById("weeklyWorkouts").textContent =
        getWeeklyWorkouts() + " / " + appSettings.weeklyGoal;
}

weeklyGoalSetting.addEventListener("change", function() {

    appSettings.weeklyGoal = Number(this.value);

    saveSettings();
    updateWeeklyGoal();

    showToast("Viikkotavoite tallennettu");
});

updateWeeklyGoal();

const settingsExtra = document.createElement("section");

settingsExtra.className = "recent settings-card";

settingsExtra.innerHTML = `
    <h3>
        <i data-lucide="settings"></i>
        Sovellus
    </h3>

    <button id="resetSettings"
            class="secondary-button"
            type="button">
        Palauta oletusasetukset
    </button>

    <div class="setting-row">
        <span>Versio</span>
        <small id="settingsVersion"></small>
    </div>

    <div class="setting-row">
        <span>Tallennus</span>
        <small>Paikallinen · Offline</small>
    </div>
`;

document.getElementById("settings").append(settingsExtra);

document.getElementById("settingsVersion").textContent =
    document.querySelector(".app-version").textContent;

document.getElementById("resetSettings")
    .addEventListener("click", function() {

        if (!confirm("Palautetaanko oletusasetukset?")) {
            return;
        }

        appSettings.defaultRest = 120;
        appSettings.restSound = true;
        appSettings.weeklyGoal = 5;

        saveSettings();

        document.getElementById("defaultRestSetting").value = "120";
        document.getElementById("restSoundSetting").checked = true;
        weeklyGoalSetting.value = "5";

        if (!workoutActive) {
            applyDefaultRest();
        }

        updateWeeklyGoal();

        showToast("Oletusasetukset palautettu");
    });

lucide.createIcons();

/* =================================
   PUNTTI – PROGRESSIOSUOSITUKSET
================================= */

function getProgressRecommendation() {

    if (!workoutActive || !activeProgram) {
        return null;
    }

    const name = document.getElementById("exerciseInput").value;

    const exercise = activeProgram.exercises.find(
        item => item.name === name
    );

    if (!exercise) {
        return null;
    }

    const previousSets = getPreviousExerciseSets(name);

    const minReps = Number(exercise.reps);
    const maxReps = Number(exercise.repsMax ?? exercise.reps);
    const targetSets = Number(exercise.sets);

    if (previousSets.length < targetSets || targetSets < 1) {
        return null;
    }

    const sets = previousSets.slice(0, targetSets);
    const weight = sets[0].weight;

    if (!Number.isFinite(weight) || weight <= 0) {
        return null;
    }

    const sameWeight = sets.every(
        set => set.weight === weight
    );

    if (!sameWeight) {
        return {
            title: "Vaihteleva sarjapaino",
            reason: "Valitse sopiva paino edellisten sarjojen perusteella.",
            weight: null
        };
    }

    const allAtMaximum = sets.every(
        set => set.reps >= maxReps
    );

    const belowMinimum = sets.some(
        set => set.reps < minReps
    );

    const increment = getProgressIncrement(name);

    if (allAtMaximum) {

        return {
            title: "Nosta painoa",
            reason: "Kaikki tavoitesarjat saavuttivat ylärajan.",
            weight: weight + increment,
            reps: minReps
        };

    }

    if (belowMinimum) {

        return {
            title: "Pidä paino tai kevennä",
            reason: "Osa sarjoista jäi tavoitealueen alle.",
            weight: null
        };

    }

    return {
        title: "Lisää toistoja",
        reason: "Pyri saavuttamaan toistoalueen yläraja.",
        weight: weight,
        reps: Math.min(maxReps, Math.min(
            ...sets.map(set => set.reps)
        ) + 1)
    };

}
function getProgressIncrement(name) {

    const exercise = name.toLowerCase();

    if (
        exercise.includes("käsipaino") ||
        exercise.includes("hauis") ||
        exercise.includes("vipunosto")
    ) {
        return 1;
    }

    if (
        exercise.includes("jalkaprässi") ||
        exercise.includes("maastaveto")
    ) {
        return 5;
    }

    return 2.5;

}
function renderProgressRecommendation() {

    const panel = document.getElementById(
        "progressRecommendation"
    );

    const title = document.getElementById(
        "recommendationTitle"
    );

    const reason = document.getElementById(
        "recommendationReason"
    );

    const button = document.getElementById(
        "applyRecommendation"
    );

    const recommendation = getProgressRecommendation();

    panel.hidden = !recommendation;

    if (!recommendation) {
        return;
    }

    title.textContent = recommendation.title;

    if (recommendation.weight !== null) {

        title.textContent += " · " +
            recommendation.weight.toLocaleString("fi-FI") +
            " kg";

    }

    reason.textContent = recommendation.reason;

    button.hidden = recommendation.weight === null;

}
document.getElementById("applyRecommendation")
    .addEventListener("click", function() {

        const recommendation = getProgressRecommendation();

        if (!recommendation || recommendation.weight === null) {
            return;
        }

        document.getElementById("weightInput").value =
            recommendation.weight;

        document.getElementById("repsInput").value =
            recommendation.reps;

        updateProgressFeedback();

        saveActiveWorkout();

        showToast("Suositus otettu käyttöön");

    });

renderProgressRecommendation();

function renderActivityDetails(date, sessions) {
    const root = document.getElementById("activityDetails");
    root.replaceChildren();

    const heading = document.createElement("h4");
    heading.textContent = date.toLocaleDateString("fi-FI", {
        weekday: "long",
        day: "numeric",
        month: "numeric",
        year: "numeric"
    });
    root.append(heading);

    if (!sessions.length) {
        const empty = document.createElement("small");
        empty.textContent = "Ei harjoituksia";
        root.append(empty);
        return;
    }

    for (const session of sessions) {
        const card = document.createElement("details");
        card.className = "activity-session";

        const summary = document.createElement("summary");
        summary.textContent =
            (session.programName || "Vapaa treeni") +
            " · " + session.sets + " sarjaa";

        card.append(summary);

        for (const exercise of session.exercises || []) {
            const row = document.createElement("div");
            row.className = "activity-exercise";

            const name = document.createElement("span");
            name.textContent = exercise.exercise;

            const result = document.createElement("strong");
            result.textContent =
                exercise.weight + " kg × " + exercise.reps;

            row.append(name, result);
            card.append(row);
        }

        root.append(card);
    }
}