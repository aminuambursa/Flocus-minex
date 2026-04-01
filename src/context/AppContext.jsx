import React, {
  createContext,
  useContext,
  useReducer,
  useState,
  useRef,
  useEffect,
} from 'react';
import { getTheme } from '../data/themes';

const AppContext = createContext(null);

// ─── Persistence ────────────────────────────────────────────────────────────

function loadPersisted() {
  try {
    const raw = localStorage.getItem('flocus_v1');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persist(state) {
  try {
    const { showSettings, showTodo, showStats, showSoundMixer, showThemes, ...rest } = state;
    localStorage.setItem('flocus_v1', JSON.stringify(rest));
  } catch {}
}

// ─── Pure reducer (no timer) ─────────────────────────────────────────────────

const defaultState = {
  mode: 'home',
  themeId: 'midnight',
  userName: '',
  todos: [],
  sessions: [],
  activeSounds: {},       // { [soundId]: volume 0-1 }
  focusDuration: 25,      // minutes
  shortBreakDuration: 5,
  longBreakDuration: 15,
  countdownDuration: 25,
  notificationSound: true,
  autoStartBreak: false,
  clearMode: false,
  // Panel visibility (not persisted)
  showSettings: false,
  showTodo: false,
  showStats: false,
  showSoundMixer: false,
  showThemes: false,
};

function reducer(state, action) {
  let next;
  switch (action.type) {
    case 'SET_MODE':
      next = { ...state, mode: action.payload };
      break;
    case 'SET_THEME':
      next = { ...state, themeId: action.payload };
      break;
    case 'SET_USERNAME':
      next = { ...state, userName: action.payload };
      break;
    case 'ADD_TODO':
      next = {
        ...state,
        todos: [
          { id: Date.now(), text: action.payload, completed: false },
          ...state.todos,
        ],
      };
      break;
    case 'EDIT_TODO':
      next = {
        ...state,
        todos: state.todos.map(t =>
          t.id === action.payload.id ? { ...t, text: action.payload.text } : t
        ),
      };
      break;
    case 'TOGGLE_TODO':
      next = {
        ...state,
        todos: state.todos.map(t =>
          t.id === action.payload ? { ...t, completed: !t.completed } : t
        ),
      };
      break;
    case 'DELETE_TODO':
      next = { ...state, todos: state.todos.filter(t => t.id !== action.payload) };
      break;
    case 'REORDER_TODOS':
      next = { ...state, todos: action.payload };
      break;
    case 'ADD_SESSION':
      next = { ...state, sessions: [...state.sessions, action.payload] };
      break;
    case 'SET_SOUND':
      const sounds = { ...state.activeSounds };
      if (action.payload.volume <= 0) {
        delete sounds[action.payload.id];
      } else {
        sounds[action.payload.id] = action.payload.volume;
      }
      next = { ...state, activeSounds: sounds };
      break;
    case 'UPDATE_SETTINGS':
      next = { ...state, ...action.payload };
      break;
    case 'TOGGLE_PANEL': {
      const key = `show${action.payload}`;
      const wasOpen = state[key];
      next = {
        ...state,
        showSettings: false,
        showTodo: false,
        showStats: false,
        showSoundMixer: false,
        showThemes: false,
        [key]: !wasOpen,
      };
      break;
    }
    case 'CLOSE_PANELS':
      next = {
        ...state,
        showSettings: false,
        showTodo: false,
        showStats: false,
        showSoundMixer: false,
        showThemes: false,
      };
      break;
    default:
      return state;
  }
  persist(next);
  return next;
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AppProvider({ children }) {
  const saved = loadPersisted();
  const [state, dispatch] = useReducer(reducer, {
    ...defaultState,
    ...(saved || {}),
  });

  // ── Timer state ──────────────────────────────────────────────────────────
  const [timerType, _setTimerType] = useState('pomodoro');
  const [timerStatus, setTimerStatus] = useState('idle');
  const [pomodoroPhase, setPomodoroPhase] = useState('focus');
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [remaining, setRemaining] = useState(
    (saved?.focusDuration ?? 25) * 60 * 1000
  ); // ms
  const [elapsed, setElapsed] = useState(0); // ms (stopwatch)

  // ── Refs (stable refs for use inside intervals) ──────────────────────────
  const intervalRef = useRef(null);
  const startTimeRef = useRef(0);
  const initRemainingRef = useRef(0);
  const initElapsedRef = useRef(0);

  // Always-fresh refs so interval callbacks never go stale
  const timerTypeRef = useRef(timerType);
  timerTypeRef.current = timerType;
  const pomodoroPhaseRef = useRef(pomodoroPhase);
  pomodoroPhaseRef.current = pomodoroPhase;
  const pomodoroCountRef = useRef(pomodoroCount);
  pomodoroCountRef.current = pomodoroCount;
  const stateRef = useRef(state);
  stateRef.current = state;
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;

  // Ref-based complete handler (re-assigned each render → always fresh)
  const completeRef = useRef(null);

  // ── Helpers ──────────────────────────────────────────────────────────────

  function stopInterval() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  function playDone() {
    if (!stateRef.current.notificationSound) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.18;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.25, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.start(t);
        osc.stop(t + 0.35);
      });
    } catch {}
  }

  function phaseDuration(type, phase, s) {
    if (type === 'stopwatch') return Infinity;
    if (type === 'countdown') return s.countdownDuration * 60000;
    if (phase === 'shortBreak') return s.shortBreakDuration * 60000;
    if (phase === 'longBreak') return s.longBreakDuration * 60000;
    return s.focusDuration * 60000;
  }

  // ── Complete handler (always re-assigned via ref) ─────────────────────────
  completeRef.current = function handleComplete() {
    stopInterval();
    const type = timerTypeRef.current;
    const phase = pomodoroPhaseRef.current;
    const count = pomodoroCountRef.current;
    const s = stateRef.current;

    playDone();

    // Record session (only focus sessions / non-pomodoro)
    if (type !== 'pomodoro' || phase === 'focus') {
      dispatch({
        type: 'ADD_SESSION',
        payload: {
          id: Date.now(),
          date: new Date().toISOString().split('T')[0],
          duration:
            type === 'stopwatch'
              ? Math.max(1, Math.round(elapsedRef.current / 60000))
              : type === 'countdown'
              ? s.countdownDuration
              : s.focusDuration,
          timerType: type,
          phase,
          completed: true,
        },
      });
    }

    if (type === 'pomodoro') {
      let nextPhase;
      let nextCount = count;
      if (phase === 'focus') {
        nextCount = count + 1;
        nextPhase = nextCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        setPomodoroCount(nextCount);
      } else {
        nextPhase = 'focus';
      }
      const dur = phaseDuration('pomodoro', nextPhase, s);
      setPomodoroPhase(nextPhase);
      setRemaining(dur);
      setTimerStatus('idle');

      if (s.autoStartBreak && nextPhase !== 'focus') {
        // Auto-start break after a short delay
        setTimeout(() => {
          initRemainingRef.current = dur;
          startTimeRef.current = Date.now();
          setTimerStatus('running');
          intervalRef.current = setInterval(tick, 100);
        }, 600);
      }
    } else if (type === 'countdown') {
      setRemaining(s.countdownDuration * 60000);
      setTimerStatus('idle');
    } else {
      setTimerStatus('idle');
    }
  };

  function tick() {
    const wall = Date.now() - startTimeRef.current;
    if (timerTypeRef.current === 'stopwatch') {
      setElapsed(initElapsedRef.current + wall);
    } else {
      const newRem = Math.max(0, initRemainingRef.current - wall);
      setRemaining(newRem);
      if (newRem <= 0) {
        completeRef.current();
      }
    }
  }

  function startInterval(rem, elap) {
    stopInterval();
    startTimeRef.current = Date.now();
    initRemainingRef.current = rem;
    initElapsedRef.current = elap;
    intervalRef.current = setInterval(tick, 100);
  }

  // ── Timer controls ────────────────────────────────────────────────────────

  const startTimer = () => {
    setTimerStatus('running');
    startInterval(remaining, elapsed);
  };

  const pauseTimer = () => {
    stopInterval();
    setTimerStatus('paused');
  };

  const resumeTimer = () => {
    setTimerStatus('running');
    startInterval(remaining, elapsed);
  };

  const resetTimer = () => {
    stopInterval();
    setTimerStatus('idle');
    if (timerType === 'stopwatch') {
      setElapsed(0);
    } else {
      setRemaining(phaseDuration(timerType, pomodoroPhase, state));
    }
  };

  const skipPhase = () => {
    completeRef.current();
  };

  const setTimerType = type => {
    stopInterval();
    setTimerStatus('idle');
    _setTimerType(type);
    setPomodoroPhase('focus');
    setPomodoroCount(0);
    setElapsed(0);
    setRemaining(phaseDuration(type, 'focus', state));
  };

  // Update remaining when settings change and timer is idle
  useEffect(() => {
    if (timerStatus === 'idle' && timerType !== 'stopwatch') {
      setRemaining(phaseDuration(timerType, pomodoroPhase, state));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.focusDuration,
    state.shortBreakDuration,
    state.longBreakDuration,
    state.countdownDuration,
  ]);

  // Cleanup on unmount
  useEffect(() => () => stopInterval(), []);

  // ── Derived ───────────────────────────────────────────────────────────────

  const theme = getTheme(state.themeId);

  const value = {
    // State
    ...state,
    dispatch,
    theme,
    // Timer
    timerType,
    timerStatus,
    pomodoroPhase,
    pomodoroCount,
    remaining,
    elapsed,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipPhase,
    setTimerType,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
