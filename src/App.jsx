import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  BarChart3,
  Settings,
  Bell,
  Plus,
  Clock,
  Target,
  CheckCircle2,
  ArrowLeft,
  X,
  Trash2,
  BookMarked,
  Search,
  GraduationCap,
  BookOpenCheck,
  ListTodo,
  CalendarCheck,
  Timer,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";

// DEFAULT SUBJECTS
const DEFAULT_SUBJECTS = [
  {
    id: 1,
    name: "DBMS",
    color: "blue",
    chapters: [
      { id: 1, name: "Introduction to DBMS", completed: true },
      { id: 2, name: "ER Model", completed: true },
      { id: 3, name: "Normalization", completed: false },
    ],
  },
  {
    id: 2,
    name: "JAVA",
    color: "purple",
    chapters: [
      { id: 4, name: "Introduction to Java", completed: true },
      { id: 5, name: "Arrays", completed: false },
      { id: 6, name: "OOP Concepts", completed: false },
    ],
  },
  {
    id: 3,
    name: "DAA",
    color: "green",
    chapters: [
      { id: 7, name: "Introduction to Algorithms", completed: true },
      { id: 8, name: "Greedy Algorithms", completed: false },
      { id: 9, name: "Dynamic Programming", completed: false },
    ],
  },
];

// GET TODAY'S DATE
function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// FORMAT TIMER
function formatTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);

  const hours = String(
    Math.floor(totalSeconds / 3600)
  ).padStart(2, "0");

  const minutes = String(
    Math.floor((totalSeconds % 3600) / 60)
  ).padStart(2, "0");

  const seconds = String(
    totalSeconds % 60
  ).padStart(2, "0");

  return { hours, minutes, seconds };
}

function App() {
  // SUBJECTS
  const [subjects, setSubjects] = useState(() => {
    try {
      const saved = localStorage.getItem("studyflow_subjects");
      return saved ? JSON.parse(saved) : DEFAULT_SUBJECTS;
    } catch {
      return DEFAULT_SUBJECTS;
    }
  });

  // STUDY TASKS
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("studyflow_tasks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // STUDY SETTINGS
  const [dailyGoal, setDailyGoal] = useState(() => {
    return Number(localStorage.getItem("studyflow_goal")) || 3;
  });

  const [availableHours, setAvailableHours] = useState(() => {
    return Number(localStorage.getItem("studyflow_available")) || 4;
  });

  // STUDY TIMER
  const [timerState, setTimerState] = useState(() => {
    try {
      const saved = localStorage.getItem("studyflow_timer");

      return saved
        ? JSON.parse(saved)
        : {
            subjectId: "",
            elapsedMs: 0,
            startedAt: null,
          };
    } catch {
      return {
        subjectId: "",
        elapsedMs: 0,
        startedAt: null,
      };
    }
  });

  const [clockNow, setClockNow] = useState(Date.now());

  // PAGE AND MODALS
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  // INPUTS
  const [subjectName, setSubjectName] = useState("");
  const [chapterName, setChapterName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [taskName, setTaskName] = useState("");
  const [taskSubject, setTaskSubject] = useState("");
  const [taskDate, setTaskDate] = useState(getToday());
  const [taskDuration, setTaskDuration] = useState("1");

  // SAVE DATA
  useEffect(() => {
    localStorage.setItem(
      "studyflow_subjects",
      JSON.stringify(subjects)
    );
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(
      "studyflow_tasks",
      JSON.stringify(tasks)
    );
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("studyflow_goal", dailyGoal);
  }, [dailyGoal]);

  useEffect(() => {
    localStorage.setItem("studyflow_available", availableHours);
  }, [availableHours]);

  // SAVE TIMER
  useEffect(() => {
    localStorage.setItem(
      "studyflow_timer",
      JSON.stringify(timerState)
    );
  }, [timerState]);

  // LIVE TIMER UPDATE
  useEffect(() => {
    if (!timerState.startedAt) return;

    const interval = setInterval(() => {
      setClockNow(Date.now());
    }, 250);

    return () => clearInterval(interval);
  }, [timerState.startedAt]);

  // SELECTED SUBJECT
  const selectedSubject =
    subjects.find(
      (subject) => subject.id === selectedSubjectId
    ) || null;

  // TIMER CALCULATIONS
  const currentElapsed =
    timerState.elapsedMs +
    (timerState.startedAt
      ? clockNow - timerState.startedAt
      : 0);

  const { hours, minutes, seconds } =
    formatTime(currentElapsed);

  // TIMER FUNCTIONS
  function startTimer() {
    if (!timerState.subjectId) {
      alert("Please select a subject first.");
      return;
    }

    if (timerState.startedAt) return;

    const now = Date.now();

    setClockNow(now);

    setTimerState((previous) => ({
      ...previous,
      startedAt: now,
    }));
  }

  function pauseTimer() {
    if (!timerState.startedAt) return;

    const now = Date.now();

    setTimerState((previous) => ({
      ...previous,
      elapsedMs:
        previous.elapsedMs +
        (now - previous.startedAt),
      startedAt: null,
    }));

    setClockNow(now);
  }

  function resetTimer() {
    const confirmed = window.confirm(
      "Are you sure you want to reset this study session?"
    );

    if (!confirmed) return;

    setTimerState((previous) => ({
      ...previous,
      elapsedMs: 0,
      startedAt: null,
    }));

    setClockNow(Date.now());
  }

  // CHAPTER STATISTICS
  const totalChapters = subjects.reduce(
    (total, subject) =>
      total + subject.chapters.length,
    0
  );

  const completedChapters = subjects.reduce(
    (total, subject) =>
      total +
      subject.chapters.filter(
        (chapter) => chapter.completed
      ).length,
    0
  );

  const pendingChapters =
    totalChapters - completedChapters;

  const overallProgress =
    totalChapters === 0
      ? 0
      : Math.round(
          (completedChapters / totalChapters) * 100
        );

  // TASK STATISTICS
  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks =
    tasks.length - completedTasks;

  const today = getToday();

  const todayTasks = tasks.filter(
    (task) => task.date === today
  );

  const todayCompleted = todayTasks.filter(
    (task) => task.completed
  ).length;

  const todayPending = todayTasks.filter(
    (task) => !task.completed
  ).length;

  const todayStudyHours = todayTasks
    .filter((task) => !task.completed)
    .reduce(
      (total, task) =>
        total + Number(task.duration),
      0
    );

  const todayProgress =
    todayTasks.length === 0
      ? 0
      : Math.round(
          (todayCompleted / todayTasks.length) * 100
        );

  // SUBJECT PROGRESS
  function getProgress(subject) {
    if (!subject.chapters.length) return 0;

    const completed = subject.chapters.filter(
      (chapter) => chapter.completed
    ).length;

    return Math.round(
      (completed / subject.chapters.length) * 100
    );
  }

  // COLORS
  function getColor(color) {
    const colors = {
      blue: "bg-blue-500",
      purple: "bg-purple-500",
      green: "bg-green-500",
      orange: "bg-orange-500",
      pink: "bg-pink-500",
    };

    return colors[color] || "bg-blue-500";
  }

  // ADD SUBJECT
  function addSubject() {
    if (!subjectName.trim()) return;

    const newSubject = {
      id: Date.now(),
      name: subjectName.trim(),
      color: [
        "blue",
        "purple",
        "green",
        "orange",
        "pink",
      ][subjects.length % 5],
      chapters: [],
    };

    setSubjects((previous) => [
      ...previous,
      newSubject,
    ]);

    setSubjectName("");
    setShowSubjectModal(false);
  }

  // DELETE SUBJECT
  function deleteSubject(subjectId) {
    const confirmed = window.confirm(
      "Delete this subject and all its chapters?"
    );

    if (!confirmed) return;

    setSubjects((previous) =>
      previous.filter(
        (subject) => subject.id !== subjectId
      )
    );

    setTasks((previous) =>
      previous.filter(
        (task) => task.subjectId !== subjectId
      )
    );

    if (selectedSubjectId === subjectId) {
      setSelectedSubjectId(null);
    }

    if (
      String(timerState.subjectId) ===
      String(subjectId)
    ) {
      setTimerState({
        subjectId: "",
        elapsedMs: 0,
        startedAt: null,
      });
    }
  }

  // ADD CHAPTER
  function addChapter() {
    if (!chapterName.trim() || !selectedSubject) return;

    const newChapter = {
      id: Date.now(),
      name: chapterName.trim(),
      completed: false,
    };

    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === selectedSubjectId
          ? {
              ...subject,
              chapters: [
                ...subject.chapters,
                newChapter,
              ],
            }
          : subject
      )
    );

    setChapterName("");
    setShowChapterModal(false);
  }

  // COMPLETE CHAPTER
  function toggleChapter(chapterId) {
    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === selectedSubjectId
          ? {
              ...subject,
              chapters: subject.chapters.map(
                (chapter) =>
                  chapter.id === chapterId
                    ? {
                        ...chapter,
                        completed: !chapter.completed,
                      }
                    : chapter
              ),
            }
          : subject
      )
    );
  }

  // DELETE CHAPTER
  function deleteChapter(chapterId) {
    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === selectedSubjectId
          ? {
              ...subject,
              chapters: subject.chapters.filter(
                (chapter) =>
                  chapter.id !== chapterId
              ),
            }
          : subject
      )
    );
  }

  // ADD STUDY TASK
  function addTask() {
    if (
      !taskName.trim() ||
      !taskSubject ||
      !taskDate
    ) {
      return;
    }

    const duration = Number(taskDuration);

    if (
      !Number.isFinite(duration) ||
      duration <= 0 ||
      duration > 24
    ) {
      alert(
        "Enter a study duration greater than 0 and up to 24 hours."
      );
      return;
    }

    const newTask = {
      id: Date.now(),
      name: taskName.trim(),
      subjectId: Number(taskSubject),
      date: taskDate,
      duration,
      completed: false,
    };

    setTasks((previous) => [
      ...previous,
      newTask,
    ]);

    setTaskName("");
    setTaskSubject("");
    setTaskDate(getToday());
    setTaskDuration("1");

    setShowTaskModal(false);
  }

  // COMPLETE TASK
  function toggleTask(taskId) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
            }
          : task
      )
    );
  }

  // DELETE TASK
  function deleteTask(taskId) {
    setTasks((previous) =>
      previous.filter(
        (task) => task.id !== taskId
      )
    );
  }

  // GET SUBJECT NAME
  function getSubjectName(subjectId) {
    const subject = subjects.find(
      (item) => item.id === subjectId
    );

    return subject
      ? subject.name
      : "Unknown Subject";
  }

  // SORT TASKS
  const sortedTasks = [...tasks].sort(
    (a, b) => a.date.localeCompare(b.date)
  );

  const upcomingTasks = sortedTasks.filter(
    (task) =>
      !task.completed && task.date >= today
  );

  const filteredSubjects = subjects.filter(
    (subject) =>
      subject.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  // PAGE TITLE
  function getPageTitle() {
    if (selectedSubject) {
      return `${selectedSubject.name} Chapters`;
    }

    const titles = {
      dashboard: "Welcome to StudyFlow!",
      subjects: "My Subjects",
      planner: "Study Planner",
      timer: "Study Timer",
      analytics: "Analytics",
      settings: "Settings",
    };

    return titles[activePage] || "StudyFlow";
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">

      {/* SIDEBAR */}
      <aside className="w-full bg-slate-900 p-6 text-white md:min-h-screen md:w-64 md:flex-shrink-0">

        <div className="mb-10 flex items-center gap-3">

          <div className="rounded-xl bg-blue-500 p-2">
            <GraduationCap size={25} />
          </div>

          <h1 className="text-2xl font-bold">
            StudyFlow
          </h1>

        </div>

        <nav className="space-y-3">

          <SidebarButton
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
            active={
              activePage === "dashboard" &&
              !selectedSubject
            }
            onClick={() => {
              setSelectedSubjectId(null);
              setActivePage("dashboard");
            }}
          />

          <SidebarButton
            icon={<BookOpen size={20} />}
            label="My Subjects"
            active={
              activePage === "subjects" &&
              !selectedSubject
            }
            onClick={() => {
              setSelectedSubjectId(null);
              setActivePage("subjects");
            }}
          />

          <SidebarButton
            icon={<CalendarDays size={20} />}
            label="Study Planner"
            active={activePage === "planner"}
            onClick={() => {
              setSelectedSubjectId(null);
              setActivePage("planner");
            }}
          />

          <SidebarButton
            icon={<Timer size={20} />}
            label="Study Timer"
            active={activePage === "timer"}
            onClick={() => {
              setSelectedSubjectId(null);
              setActivePage("timer");
            }}
          />

          <SidebarButton
            icon={<BarChart3 size={20} />}
            label="Analytics"
            active={activePage === "analytics"}
            onClick={() => {
              setSelectedSubjectId(null);
              setActivePage("analytics");
            }}
          />

          <SidebarButton
            icon={<Settings size={20} />}
            label="Settings"
            active={activePage === "settings"}
            onClick={() => {
              setSelectedSubjectId(null);
              setActivePage("settings");
            }}
          />

        </nav>

        {/* OVERALL PROGRESS */}
        <div className="mt-10 rounded-xl bg-slate-800 p-4">

          <p className="mb-2 text-sm text-slate-400">
            Your study progress
          </p>

          <p className="text-2xl font-bold">
            {overallProgress}%
          </p>

          <div className="mt-3 h-2 rounded-full bg-slate-700">

            <div
              className="h-2 rounded-full bg-blue-500 transition-all"
              style={{
                width: `${overallProgress}%`,
              }}
            />

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-6 md:p-10">

        {/* HEADER */}
        <header className="mb-8 flex items-center justify-between">

          <div>

            <h2 className="text-2xl font-bold md:text-3xl">
              {getPageTitle()}
            </h2>

            <p className="mt-2 text-slate-500">
              Organize your learning and achieve your goals.
            </p>

          </div>

          <div className="rounded-full bg-white p-3 shadow-sm">
            <Bell size={20} />
          </div>

        </header>

        {/* DASHBOARD AND SUBJECTS */}
        {!selectedSubject &&
          (activePage === "dashboard" ||
            activePage === "subjects") && (
            <>

              {/* STATISTICS */}
              <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                  title="Total Subjects"
                  value={subjects.length}
                  icon={<BookOpen size={22} />}
                  color="bg-blue-100 text-blue-600"
                />

                <StatCard
                  title="Total Chapters"
                  value={totalChapters}
                  icon={<BookMarked size={22} />}
                  color="bg-purple-100 text-purple-600"
                />

                <StatCard
                  title="Completed Chapters"
                  value={completedChapters}
                  icon={<CheckCircle2 size={22} />}
                  color="bg-green-100 text-green-600"
                />

                <StatCard
                  title="Pending Chapters"
                  value={pendingChapters}
                  icon={<Clock size={22} />}
                  color="bg-orange-100 text-orange-600"
                />

              </section>

              {/* SUBJECTS */}
              <section className="mb-10">

                <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

                  <div>

                    <h3 className="text-xl font-bold">
                      My Subjects
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Select a subject to manage its chapters.
                    </p>

                  </div>

                  <button
                    onClick={() =>
                      setShowSubjectModal(true)
                    }
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Plus size={18} />
                    Add Subject
                  </button>

                </div>

                {/* SEARCH */}
                <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">

                  <Search
                    size={19}
                    className="text-slate-400"
                  />

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) =>
                      setSearchTerm(event.target.value)
                    }
                    placeholder="Search subjects..."
                    className="w-full bg-transparent outline-none"
                  />

                </div>

                {/* SUBJECT CARDS */}
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                  {filteredSubjects.map((subject) => {
                    const progress =
                      getProgress(subject);

                    return (
                      <div
                        key={subject.id}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                      >

                        <div className="mb-5 flex items-center justify-between">

                          <div
                            className={`rounded-xl p-3 text-white ${getColor(
                              subject.color
                            )}`}
                          >
                            <BookOpen size={24} />
                          </div>

                          <button
                            onClick={() =>
                              deleteSubject(subject.id)
                            }
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                            title="Delete subject"
                          >
                            <Trash2 size={18} />
                          </button>

                        </div>

                        <button
                          onClick={() =>
                            setSelectedSubjectId(subject.id)
                          }
                          className="w-full text-left"
                        >

                          <h4 className="mb-2 text-xl font-bold">
                            {subject.name}
                          </h4>

                          <p className="mb-4 text-sm text-slate-500">
                            {subject.chapters.length} Chapters
                          </p>

                          <div className="mb-2 flex justify-between text-sm">

                            <span className="text-slate-500">
                              Progress
                            </span>

                            <span className="font-semibold">
                              {progress}%
                            </span>

                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                            <div
                              className={`h-full rounded-full ${getColor(
                                subject.color
                              )}`}
                              style={{
                                width: `${progress}%`,
                              }}
                            />

                          </div>

                          <p className="mt-4 text-sm text-blue-600">
                            View Chapters →
                          </p>

                        </button>

                      </div>
                    );
                  })}

                </div>

                {filteredSubjects.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">

                    <BookOpen
                      size={35}
                      className="mx-auto mb-3 text-slate-400"
                    />

                    <p className="font-semibold">
                      No subjects found.
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Try another search or add a new subject.
                    </p>

                  </div>
                )}

              </section>

              {/* TODAY'S FOCUS */}
              {activePage === "dashboard" && (
                <section className="grid gap-5 lg:grid-cols-2">

                  <div className="rounded-2xl border border-slate-200 bg-white p-6">

                    <h3 className="mb-5 text-xl font-bold">
                      Today's Focus
                    </h3>

                    <div className="flex items-start gap-4">

                      <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                        <Target size={23} />
                      </div>

                      <div>

                        <h4 className="font-semibold">
                          Keep learning every day!
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          You have {pendingChapters} chapters left to complete.
                        </p>

                      </div>

                    </div>

                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6">

                    <h3 className="mb-5 text-xl font-bold">
                      Today's Study Tasks
                    </h3>

                    <div className="flex items-center gap-4">

                      <div className="rounded-xl bg-green-100 p-3 text-green-600">
                        <CalendarCheck size={23} />
                      </div>

                      <div>

                        <p className="text-2xl font-bold">
                          {todayCompleted}/{todayTasks.length}
                        </p>

                        <p className="text-sm text-slate-500">
                          Tasks completed today
                        </p>

                      </div>

                    </div>

                    <button
                      onClick={() =>
                        setActivePage("planner")
                      }
                      className="mt-5 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      Open Study Planner →
                    </button>

                  </div>

                </section>
              )}

            </>
          )}

        {/* CHAPTER MANAGEMENT */}
        {selectedSubject && (
          <section>

            <button
              onClick={() =>
                setSelectedSubjectId(null)
              }
              className="mb-6 flex items-center gap-2 rounded-lg px-3 py-2 text-blue-600 hover:bg-blue-50"
            >
              <ArrowLeft size={18} />
              Back to Subjects
            </button>

            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                  <h3 className="text-xl font-bold">
                    {selectedSubject.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedSubject.chapters.filter(
                      (chapter) => chapter.completed
                    ).length}{" "}
                    of {selectedSubject.chapters.length} chapters completed
                  </p>

                </div>

                <button
                  onClick={() =>
                    setShowChapterModal(true)
                  }
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Plus size={18} />
                  Add Chapter
                </button>

              </div>

              <div className="mt-5 flex justify-between text-sm">

                <span className="text-slate-500">
                  Subject Progress
                </span>

                <span className="font-bold">
                  {getProgress(selectedSubject)}%
                </span>

              </div>

              <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full bg-blue-500 transition-all"
                  style={{
                    width: `${getProgress(selectedSubject)}%`,
                  }}
                />

              </div>

            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <h3 className="mb-5 text-lg font-bold">
                Chapter List
              </h3>

              {selectedSubject.chapters.length === 0 && (
                <div className="py-10 text-center">

                  <BookMarked
                    size={40}
                    className="mx-auto mb-3 text-slate-300"
                  />

                  <p className="font-semibold text-slate-600">
                    No chapters added yet.
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Add your first chapter to get started.
                  </p>

                </div>
              )}

              <div className="space-y-3">

                {selectedSubject.chapters.map(
                  (chapter, index) => (
                    <div
                      key={chapter.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50"
                    >

                      <div className="flex min-w-0 items-center gap-3">

                        <input
                          type="checkbox"
                          checked={chapter.completed}
                          onChange={() =>
                            toggleChapter(chapter.id)
                          }
                          className="h-5 w-5 cursor-pointer accent-blue-600"
                        />

                        <div className="min-w-0">

                          <p
                            className={`font-semibold ${
                              chapter.completed
                                ? "text-slate-400 line-through"
                                : "text-slate-800"
                            }`}
                          >
                            {index + 1}. {chapter.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {chapter.completed
                              ? "Completed"
                              : "Not completed"}
                          </p>

                        </div>

                      </div>

                      <button
                        onClick={() =>
                          deleteChapter(chapter.id)
                        }
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title="Delete chapter"
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>
                  )
                )}

              </div>

            </div>

          </section>
        )}

        {/* STUDY PLANNER */}
        {!selectedSubject &&
          activePage === "planner" && (
            <section>

              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                <div>

                  <h3 className="text-xl font-bold">
                    Plan Your Studies
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Create tasks and organize your study schedule.
                  </p>

                </div>

                <button
                  onClick={() =>
                    setShowTaskModal(true)
                  }
                  disabled={subjects.length === 0}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={19} />
                  Add Study Task
                </button>

              </div>

              {/* DAILY GOALS */}
              <div className="mb-8 grid gap-5 md:grid-cols-2">

                <div className="rounded-2xl border border-slate-200 bg-white p-6">

                  <div className="mb-4 flex items-center gap-3">

                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                      <Target size={23} />
                    </div>

                    <div>

                      <h4 className="font-bold">
                        Daily Study Goal
                      </h4>

                      <p className="text-sm text-slate-500">
                        Set your daily target.
                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={dailyGoal}
                      onChange={(event) => {
                        const value = Number(
                          event.target.value
                        );

                        if (
                          Number.isInteger(value) &&
                          value >= 1 &&
                          value <= 24
                        ) {
                          setDailyGoal(value);
                        }
                      }}
                      className="w-24 rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                    />

                    <span className="font-medium text-slate-500">
                      Hours per day
                    </span>

                  </div>

                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">

                  <div className="mb-4 flex items-center gap-3">

                    <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                      <Clock size={23} />
                    </div>

                    <div>

                      <h4 className="font-bold">
                        Available Study Time
                      </h4>

                      <p className="text-sm text-slate-500">
                        Your daily available hours.
                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={availableHours}
                      onChange={(event) => {
                        const value = Number(
                          event.target.value
                        );

                        if (
                          Number.isInteger(value) &&
                          value >= 1 &&
                          value <= 24
                        ) {
                          setAvailableHours(value);
                        }
                      }}
                      className="w-24 rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                    />

                    <span className="font-medium text-slate-500">
                      Hours available
                    </span>

                  </div>

                </div>

              </div>

              {/* TODAY'S PROGRESS */}
              <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">

                <div className="mb-5 flex items-center justify-between">

                  <div>

                    <h3 className="text-lg font-bold">
                      Today's Progress
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {today}
                    </p>

                  </div>

                  <div className="rounded-xl bg-green-100 p-3 text-green-600">
                    <CheckCircle2 size={23} />
                  </div>

                </div>

                <div className="mb-4 grid gap-4 sm:grid-cols-3">

                  <div className="rounded-xl bg-slate-50 p-4">

                    <p className="text-sm text-slate-500">
                      Total Tasks
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {todayTasks.length}
                    </p>

                  </div>

                  <div className="rounded-xl bg-green-50 p-4">

                    <p className="text-sm text-green-700">
                      Completed
                    </p>

                    <p className="mt-2 text-2xl font-bold text-green-700">
                      {todayCompleted}
                    </p>

                  </div>

                  <div className="rounded-xl bg-orange-50 p-4">

                    <p className="text-sm text-orange-700">
                      Remaining
                    </p>

                    <p className="mt-2 text-2xl font-bold text-orange-700">
                      {todayPending}
                    </p>

                  </div>

                </div>

                <div className="mb-2 flex justify-between text-sm">

                  <span className="text-slate-500">
                    Task Completion
                  </span>

                  <span className="font-bold">
                    {todayProgress}%
                  </span>

                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{
                      width: `${todayProgress}%`,
                    }}
                  />

                </div>

                <p className="mt-4 text-sm text-slate-500">
                  Daily goal: {dailyGoal} hours | Available time:{" "}
                  {availableHours} hours
                </p>

                {todayStudyHours > availableHours && (
                  <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
                    Your pending tasks require{" "}
                    {todayStudyHours} hours, which is more
                    than your available study time.
                  </p>
                )}

                {todayStudyHours > dailyGoal && (
                  <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                    Your pending tasks exceed your daily study goal.
                  </p>
                )}

              </div>

              {/* TODAY'S SCHEDULE */}
              <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">

                <div className="mb-5 flex items-center justify-between">

                  <h3 className="text-lg font-bold">
                    Today's Schedule
                  </h3>

                  <CalendarDays
                    size={22}
                    className="text-blue-600"
                  />

                </div>

                {todayTasks.length === 0 ? (
                  <div className="py-8 text-center">

                    <CalendarCheck
                      size={40}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-semibold text-slate-600">
                      No tasks scheduled for today.
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Add a study task to create your schedule.
                    </p>

                  </div>
                ) : (
                  <div className="space-y-3">

                    {todayTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        subjectName={getSubjectName(
                          task.subjectId
                        )}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                      />
                    ))}

                  </div>
                )}

              </div>

              {/* UPCOMING TASKS */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">

                <div className="mb-5 flex items-center justify-between">

                  <h3 className="text-lg font-bold">
                    Upcoming Tasks
                  </h3>

                  <ListTodo
                    size={22}
                    className="text-purple-600"
                  />

                </div>

                {upcomingTasks.filter(
                  (task) => task.date > today
                ).length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    No upcoming tasks. You're all caught up!
                  </p>
                ) : (
                  <div className="space-y-3">

                    {upcomingTasks
                      .filter(
                        (task) => task.date > today
                      )
                      .map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          subjectName={getSubjectName(
                            task.subjectId
                          )}
                          onToggle={toggleTask}
                          onDelete={deleteTask}
                        />
                      ))}

                  </div>
                )}

              </div>

              {/* ALL TASKS */}
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">

                <h3 className="mb-5 text-lg font-bold">
                  All Study Tasks
                </h3>

                <div className="mb-5 grid gap-4 sm:grid-cols-3">

                  <StatCard
                    title="Total Tasks"
                    value={tasks.length}
                    icon={<ListTodo size={22} />}
                    color="bg-blue-100 text-blue-600"
                  />

                  <StatCard
                    title="Completed"
                    value={completedTasks}
                    icon={<CheckCircle2 size={22} />}
                    color="bg-green-100 text-green-600"
                  />

                  <StatCard
                    title="Pending"
                    value={pendingTasks}
                    icon={<Clock size={22} />}
                    color="bg-orange-100 text-orange-600"
                  />

                </div>

                {sortedTasks.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    You haven't created any study tasks yet.
                  </p>
                ) : (
                  <div className="space-y-3">

                    {sortedTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        subjectName={getSubjectName(
                          task.subjectId
                        )}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                      />
                    ))}

                  </div>
                )}

              </div>

            </section>
          )}

        {/* STUDY TIMER */}
        {!selectedSubject &&
          activePage === "timer" && (
            <section className="mx-auto max-w-3xl">

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">

                {/* TIMER HEADER */}
                <div className="mb-8 text-center">

                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                    <Timer size={32} />
                  </div>

                  <h3 className="text-2xl font-bold">
                    Focus Session
                  </h3>

                  <p className="mt-2 text-slate-500">
                    Stay focused and track your study time.
                  </p>

                </div>

                {/* SUBJECT SELECTION */}
                <div className="mx-auto mb-10 max-w-md">

                  <label className="mb-2 block text-sm font-semibold">
                    What are you studying?
                  </label>

                  <select
                    value={timerState.subjectId}
                    disabled={Boolean(
                      timerState.startedAt
                    )}
                    onChange={(event) =>
                      setTimerState((previous) => ({
                        ...previous,
                        subjectId: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100"
                  >

                    <option value="">
                      Select a subject
                    </option>

                    {subjects.map((subject) => (
                      <option
                        key={subject.id}
                        value={subject.id}
                      >
                        {subject.name}
                      </option>
                    ))}

                  </select>

                </div>

                {/* TIMER DISPLAY */}
                <div className="mb-10 rounded-3xl bg-slate-900 px-4 py-10 text-center text-white">

                  <p className="mb-5 text-sm font-medium uppercase tracking-widest text-slate-400">
                    {timerState.startedAt
                      ? "Study session running"
                      : currentElapsed > 0
                      ? "Session paused"
                      : "Ready to focus"}
                  </p>

                  <div className="flex items-center justify-center gap-2 font-mono text-5xl font-bold tracking-wider sm:text-7xl">

                    <span>{hours}</span>

                    <span className="text-blue-400">
                      :
                    </span>

                    <span>{minutes}</span>

                    <span className="text-blue-400">
                      :
                    </span>

                    <span>{seconds}</span>

                  </div>

                  <p className="mt-5 text-sm text-slate-400">
                    Hours : Minutes : Seconds
                  </p>

                  {timerState.startedAt && (
                    <div className="mt-5 flex items-center justify-center gap-2 text-sm text-green-400">

                      <span className="h-2 w-2 animate-pulse rounded-full bg-green-400"></span>

                      Timer is running

                    </div>
                  )}

                </div>

                {/* TIMER CONTROLS */}
                <div className="flex flex-wrap justify-center gap-4">

                  {!timerState.startedAt ? (
                    <button
                      onClick={startTimer}
                      disabled={!timerState.subjectId}
                      className="flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Play size={19} />

                      {currentElapsed > 0
                        ? "Resume"
                        : "Start"}
                    </button>
                  ) : (
                    <button
                      onClick={pauseTimer}
                      className="flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white hover:bg-orange-600"
                    >
                      <Pause size={19} />
                      Pause
                    </button>
                  )}

                  <button
                    onClick={resetTimer}
                    disabled={currentElapsed === 0}
                    className="flex items-center gap-2 rounded-xl border border-slate-300 px-7 py-3 font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <RotateCcw size={19} />
                    Reset
                  </button>

                </div>

                {/* SESSION INFORMATION */}
                <div className="mt-10 rounded-xl bg-blue-50 p-5">

                  <h4 className="mb-2 font-bold text-blue-900">
                    Current Study Session
                  </h4>

                  <p className="text-sm text-blue-800">
                    Subject:{" "}
                    <strong>
                      {getSubjectName(
                        Number(timerState.subjectId)
                      ) === "Unknown Subject"
                        ? "Not selected"
                        : getSubjectName(
                            Number(timerState.subjectId)
                          )}
                    </strong>
                  </p>

                  <p className="mt-2 text-sm text-blue-800">
                    Time studied:{" "}
                    <strong>
                      {hours}h {minutes}m {seconds}s
                    </strong>
                  </p>

                </div>

              </div>

            </section>
          )}

        {/* ANALYTICS */}
        {!selectedSubject &&
          activePage === "analytics" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">

              <h3 className="mb-6 text-xl font-bold">
                Study Analytics
              </h3>

              <div className="mb-6 text-center">

                <p className="text-sm text-slate-500">
                  Overall Chapter Completion
                </p>

                <p className="mt-2 text-5xl font-bold text-blue-600">
                  {overallProgress}%
                </p>

              </div>

              <div className="mb-8 h-4 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full bg-blue-500 transition-all"
                  style={{
                    width: `${overallProgress}%`,
                  }}
                />

              </div>

              <div className="grid gap-4 sm:grid-cols-3">

                <StatCard
                  title="Subjects"
                  value={subjects.length}
                  icon={<BookOpen size={22} />}
                  color="bg-blue-100 text-blue-600"
                />

                <StatCard
                  title="Completed Chapters"
                  value={completedChapters}
                  icon={<BookOpenCheck size={22} />}
                  color="bg-green-100 text-green-600"
                />

                <StatCard
                  title="Remaining Chapters"
                  value={pendingChapters}
                  icon={<Clock size={22} />}
                  color="bg-orange-100 text-orange-600"
                />

              </div>

              <h4 className="mb-4 mt-8 font-bold">
                Subject-wise Progress
              </h4>

              <div className="space-y-5">

                {subjects.map((subject) => (
                  <div key={subject.id}>

                    <div className="mb-2 flex justify-between text-sm">

                      <span className="font-medium">
                        {subject.name}
                      </span>

                      <span>
                        {getProgress(subject)}%
                      </span>

                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">

                      <div
                        className={`h-full rounded-full ${getColor(
                          subject.color
                        )}`}
                        style={{
                          width: `${getProgress(subject)}%`,
                        }}
                      />

                    </div>

                  </div>
                ))}

              </div>

              <h4 className="mb-4 mt-10 font-bold">
                Study Task Analytics
              </h4>

              <div className="grid gap-4 sm:grid-cols-3">

                <StatCard
                  title="Total Tasks"
                  value={tasks.length}
                  icon={<ListTodo size={22} />}
                  color="bg-blue-100 text-blue-600"
                />

                <StatCard
                  title="Completed Tasks"
                  value={completedTasks}
                  icon={<CheckCircle2 size={22} />}
                  color="bg-green-100 text-green-600"
                />

                <StatCard
                  title="Pending Tasks"
                  value={pendingTasks}
                  icon={<Clock size={22} />}
                  color="bg-orange-100 text-orange-600"
                />

              </div>

            </section>
          )}

        {/* SETTINGS */}
        {!selectedSubject &&
          activePage === "settings" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">

              <h3 className="mb-6 text-xl font-bold">
                Settings
              </h3>

              <div className="mb-5 rounded-xl bg-slate-50 p-4">

                <h4 className="font-semibold">
                  Local Storage
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  Your subjects, chapters, study tasks, and timer are automatically saved in this browser.
                </p>

                <p className="mt-3 text-sm font-medium text-green-600">
                  Automatic saving is enabled.
                </p>

              </div>

              <div className="mb-5 rounded-xl bg-slate-50 p-4">

                <h4 className="font-semibold">
                  StudyFlow Data
                </h4>

                <p className="mt-2 text-sm text-slate-500">
                  Subjects: {subjects.length}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Chapters: {totalChapters}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Study Tasks: {tasks.length}
                </p>

              </div>

              <div className="mb-5 rounded-xl bg-slate-50 p-4">

                <h4 className="font-semibold">
                  Study Goals
                </h4>

                <p className="mt-2 text-sm text-slate-500">
                  Daily Goal: {dailyGoal} hours
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Available Time: {availableHours} hours
                </p>

                <button
                  onClick={() =>
                    setActivePage("planner")
                  }
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Edit Study Goals
                </button>

              </div>

              <div className="rounded-xl bg-slate-50 p-4">

                <h4 className="font-semibold">
                  Current Timer
                </h4>

                <p className="mt-2 text-sm text-slate-500">
                  {timerState.startedAt
                    ? "A study session is currently running."
                    : currentElapsed > 0
                    ? "You have a paused study session."
                    : "No active study session."}
                </p>

                <button
                  onClick={() =>
                    setActivePage("timer")
                  }
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Open Study Timer
                </button>

              </div>

            </section>
          )}

      </main>

      {/* ADD SUBJECT MODAL */}
      {showSubjectModal && (
        <Modal
          title="Add New Subject"
          onClose={() =>
            setShowSubjectModal(false)
          }
        >

          <label className="mb-2 block text-sm font-medium">
            Subject Name
          </label>

          <input
            type="text"
            value={subjectName}
            onChange={(event) =>
              setSubjectName(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                addSubject();
              }
            }}
            placeholder="Enter subject name"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <div className="mt-6 flex justify-end gap-3">

            <button
              onClick={() =>
                setShowSubjectModal(false)
              }
              className="rounded-xl border border-slate-300 px-4 py-2"
            >
              Cancel
            </button>

            <button
              onClick={addSubject}
              className="rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Add Subject
            </button>

          </div>

        </Modal>
      )}

      {/* ADD CHAPTER MODAL */}
      {showChapterModal && (
        <Modal
          title="Add New Chapter"
          onClose={() =>
            setShowChapterModal(false)
          }
        >

          <label className="mb-2 block text-sm font-medium">
            Chapter Name
          </label>

          <input
            type="text"
            value={chapterName}
            onChange={(event) =>
              setChapterName(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                addChapter();
              }
            }}
            placeholder="Enter chapter name"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <div className="mt-6 flex justify-end gap-3">

            <button
              onClick={() =>
                setShowChapterModal(false)
              }
              className="rounded-xl border border-slate-300 px-4 py-2"
            >
              Cancel
            </button>

            <button
              onClick={addChapter}
              className="rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Add Chapter
            </button>

          </div>

        </Modal>
      )}

      {/* ADD STUDY TASK MODAL */}
      {showTaskModal && (
        <Modal
          title="Create Study Task"
          onClose={() =>
            setShowTaskModal(false)
          }
        >

          <div className="space-y-4">

            <div>

              <label className="mb-2 block text-sm font-medium">
                Task Name
              </label>

              <input
                type="text"
                value={taskName}
                onChange={(event) =>
                  setTaskName(event.target.value)
                }
                placeholder="Example: Complete Normalization"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Select Subject
              </label>

              <select
                value={taskSubject}
                onChange={(event) =>
                  setTaskSubject(event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              >

                <option value="">
                  Choose a subject
                </option>

                {subjects.map((subject) => (
                  <option
                    key={subject.id}
                    value={subject.id}
                  >
                    {subject.name}
                  </option>
                ))}

              </select>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Deadline
              </label>

              <input
                type="date"
                min={today}
                value={taskDate}
                onChange={(event) =>
                  setTaskDate(event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Estimated Study Duration (Hours)
              </label>

              <input
                type="number"
                min="0.25"
                max="24"
                step="0.25"
                value={taskDuration}
                onChange={(event) =>
                  setTaskDuration(event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />

            </div>

          </div>

          <div className="mt-6 flex justify-end gap-3">

            <button
              onClick={() =>
                setShowTaskModal(false)
              }
              className="rounded-xl border border-slate-300 px-4 py-2"
            >
              Cancel
            </button>

            <button
              onClick={addTask}
              className="rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Create Task
            </button>

          </div>

        </Modal>
      )}

    </div>
  );
}

// SIDEBAR BUTTON
function SidebarButton({
  icon,
  label,
  active,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left ${
        active
          ? "bg-blue-600"
          : "text-slate-300 hover:bg-slate-800"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// STATISTICS CARD
function StatCard({
  title,
  value,
  icon,
  color,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold">
            {value}
          </h3>

        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          {icon}
        </div>

      </div>

    </div>
  );
}

// TASK CARD
function TaskCard({
  task,
  subjectName,
  onToggle,
  onDelete,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">

      <div className="flex min-w-0 items-center gap-3">

        <input
          type="checkbox"
          checked={task.completed}
          onChange={() =>
            onToggle(task.id)
          }
          className="h-5 w-5 cursor-pointer accent-blue-600"
        />

        <div className="min-w-0">

          <p
            className={`font-semibold ${
              task.completed
                ? "text-slate-400 line-through"
                : "text-slate-800"
            }`}
          >
            {task.name}
          </p>

          <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">

            <span className="flex items-center gap-1">
              <BookOpen size={13} />
              {subjectName}
            </span>

            <span className="flex items-center gap-1">
              <CalendarDays size={13} />
              {task.date}
            </span>

            <span className="flex items-center gap-1">
              <Timer size={13} />
              {task.duration} hours
            </span>

          </div>

          <p className="mt-2 text-xs font-medium text-green-600">
            {task.completed
              ? "Completed"
              : "Pending"}
          </p>

        </div>

      </div>

      <button
        onClick={() =>
          onDelete(task.id)
        }
        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
        title="Delete task"
      >
        <Trash2 size={18} />
      </button>

    </div>
  );
}

// REUSABLE MODAL
function Modal({
  title,
  children,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

        <div className="mb-5 flex items-center justify-between">

          <h3 className="text-xl font-bold">
            {title}
          </h3>

          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>

        </div>

        {children}

      </div>

    </div>
  );
}

export default App;