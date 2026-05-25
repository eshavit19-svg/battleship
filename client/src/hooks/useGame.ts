import { useEffect, useReducer, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import type { Grid, LogEntry, RoomState, ShipType, ShotResult } from '../types';
import { ServerEvents, ClientEvents } from '../lib/events';
import { emptyGrid, getShipCells } from '../lib/gameUtils';

export const Screen = {
  Lobby: 'lobby',
  Waiting: 'waiting',
  Placement: 'placement',
  Battle: 'battle',
  Done: 'done',
} as const;
export type Screen = typeof Screen[keyof typeof Screen];

interface GameState {
  screen: Screen;
  myId: string;
  name: string;
  joinCode: string;
  error: string;
  roomId: string;
  roomState: RoomState | null;
  localGrid: Grid;
  placedShips: string[];
  selectedShip: ShipType | null;
  horizontal: boolean;
  hoverCells: [number, number][];
  hoverValid: boolean;
  log: LogEntry[];
  lastShot: { row: number; col: number } | null;
}

type Action =
  | { type: 'CONNECTED'; myId: string }
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_JOIN_CODE'; code: string }
  | { type: 'SET_ERROR'; message: string }
  | { type: 'ROOM_CREATED'; roomId: string }
  | { type: 'ROOM_STATE'; roomState: RoomState }
  | { type: 'SHIP_PLACED'; grid: Grid; placed: string[] }
  | { type: 'SHOT_RESULT'; shot: ShotResult; entry: LogEntry }
  | { type: 'SELECT_SHIP'; ship: ShipType | null }
  | { type: 'HOVER_CELL'; cells: [number, number][]; valid: boolean }
  | { type: 'CLEAR_HOVER' }
  | { type: 'TOGGLE_ORIENTATION' }
  | { type: 'RESTART' }
  | { type: 'GO_TO_MENU' };

const initialState: GameState = {
  screen: Screen.Lobby,
  myId: '',
  name: '',
  joinCode: '',
  error: '',
  roomId: '',
  roomState: null,
  localGrid: emptyGrid(),
  placedShips: [],
  selectedShip: null,
  horizontal: true,
  hoverCells: [],
  hoverValid: false,
  log: [],
  lastShot: null,
};

function phaseToScreen(phase: string): Screen {
  switch (phase) {
    case 'waiting':
      return Screen.Waiting;
    case 'placement':
      return Screen.Placement;
    case 'battle':
      return Screen.Battle;
    case 'done':
      return Screen.Done;
    default:
      return Screen.Lobby;
  }
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'CONNECTED':
      return { ...state, myId: action.myId };

    case 'SET_NAME':
      return { ...state, name: action.name };

    case 'SET_JOIN_CODE':
      return { ...state, joinCode: action.code };

    case 'SET_ERROR':
      return { ...state, error: action.message };

    case 'ROOM_CREATED':
      return { ...state, roomId: action.roomId, error: '' };

    case 'ROOM_STATE': {
      const screen = phaseToScreen(action.roomState.phase);
      const localGrid =
        screen === Screen.Placement && state.screen !== Screen.Placement
          ? emptyGrid()
          : state.localGrid;
      return {
        ...state,
        screen,
        roomState: action.roomState,
        localGrid,
        error: '',
      };
    }

    case 'SHIP_PLACED':
      return {
        ...state,
        localGrid: action.grid,
        placedShips: action.placed,
        selectedShip: null,
        hoverCells: [],
      };

    case 'SHOT_RESULT': {
      const log = [action.entry, ...state.log].slice(0, 40);
      return {
        ...state,
        log,
        lastShot: { row: action.shot.row, col: action.shot.col },
      };
    }

    case 'SELECT_SHIP':
      return { ...state, selectedShip: action.ship, hoverCells: [], hoverValid: false };

    case 'HOVER_CELL':
      return { ...state, hoverCells: action.cells, hoverValid: action.valid };

    case 'CLEAR_HOVER':
      return { ...state, hoverCells: [], hoverValid: false };

    case 'TOGGLE_ORIENTATION':
      return { ...state, horizontal: !state.horizontal, hoverCells: [], hoverValid: false };

    case 'RESTART':
      return {
        ...initialState,
        myId: state.myId,
        name: state.name,
        screen: Screen.Lobby,
      };

    case 'GO_TO_MENU':
      return {
        ...initialState,
        myId: state.myId,
        name: state.name,
        screen: Screen.Lobby,
      };

    default:
      return state;
  }
}

const COL_LETTERS = 'ABCDEFGHIJ';

function buildLogEntry(shot: ShotResult, myId: string): LogEntry {
  const col = COL_LETTERS[shot.col] ?? String(shot.col);
  const rowLabel = shot.row + 1;
  const isMe = shot.shooterId === myId;

  if (shot.result === 'sunk') {
    return {
      text: isMe
        ? `You sank their ${shot.shipId}!`
        : `Computer sank your ${shot.shipId}!`,
      type: 'sunk',
    };
  }

  if (shot.result === 'hit') {
    return { text: `Hit at ${col}${rowLabel}`, type: 'hit' };
  }

  return { text: `Miss at ${col}${rowLabel}`, type: 'miss' };
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Keep a stable ref to myId so socket callbacks don't capture stale closures
  const myIdRef = useRef(state.myId);
  myIdRef.current = state.myId;

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io({ autoConnect: true });
    socketRef.current = socket;

    socket.on(ServerEvents.Connect, () => {
      dispatch({ type: 'CONNECTED', myId: socket.id ?? '' });
    });

    socket.on(ServerEvents.RoomCreated, ({ roomId }: { roomId: string }) => {
      dispatch({ type: 'ROOM_CREATED', roomId });
    });

    socket.on(ServerEvents.RoomState, (roomState: RoomState) => {
      dispatch({ type: 'ROOM_STATE', roomState });
    });

    socket.on(ServerEvents.ShipPlaced, ({ grid, placed }: { grid: Grid; placed: string[] }) => {
      dispatch({ type: 'SHIP_PLACED', grid, placed });
    });

    socket.on(ServerEvents.RoomError, ({ message }: { message: string }) => {
      dispatch({ type: 'SET_ERROR', message });
    });

    socket.on(ServerEvents.ShotResult, (shot: ShotResult) => {
      const entry = buildLogEntry(shot, myIdRef.current);
      dispatch({ type: 'SHOT_RESULT', shot, entry });
    });

    return () => {
      socket.off(ServerEvents.Connect);
      socket.off(ServerEvents.RoomCreated);
      socket.off(ServerEvents.RoomState);
      socket.off(ServerEvents.ShipPlaced);
      socket.off(ServerEvents.RoomError);
      socket.off(ServerEvents.ShotResult);
    };
  }, []);

  const setName = (name: string) => dispatch({ type: 'SET_NAME', name });

  const setJoinCode = (code: string) => dispatch({ type: 'SET_JOIN_CODE', code });

  const createRoom = () => {
    socketRef.current?.emit(ClientEvents.RoomCreate, { name: state.name });
  };

  const joinRoom = () => {
    socketRef.current?.emit(ClientEvents.RoomJoin, {
      roomId: state.joinCode,
      name: state.name,
    });
  };

  const playAI = () => {
    socketRef.current?.emit(ClientEvents.RoomPlayAI, { name: state.name });
  };

  const selectShip = (ship: ShipType | null) => dispatch({ type: 'SELECT_SHIP', ship });

  const hoverCell = (row: number, col: number) => {
    if (!state.selectedShip) return;
    const cells = getShipCells(state.selectedShip, row, col, state.horizontal);
    const valid = cells.every(([r, c]) => r >= 0 && r < 10 && c >= 0 && c < 10);
    dispatch({ type: 'HOVER_CELL', cells, valid });
  };

  const clearHover = () => dispatch({ type: 'CLEAR_HOVER' });

  const toggleOrientation = () => dispatch({ type: 'TOGGLE_ORIENTATION' });

  const placeShip = (row: number, col: number) => {
    if (!state.selectedShip) return;
    socketRef.current?.emit(ClientEvents.ShipPlace, {
      shipId: state.selectedShip.id,
      row,
      col,
      horizontal: state.horizontal,
    });
  };

  const markReady = () => {
    socketRef.current?.emit(ClientEvents.PlacementReady);
  };

  const fireShot = (row: number, col: number) => {
    if (!state.roomState?.isMyTurn) return;
    socketRef.current?.emit(ClientEvents.ShotFire, { row, col });
  };

  const restart = () => {
    socketRef.current?.emit(ClientEvents.GameRestart);
    dispatch({ type: 'RESTART' });
  };

  const goToMenu = () => dispatch({ type: 'GO_TO_MENU' });

  return {
    ...state,
    setName,
    setJoinCode,
    createRoom,
    joinRoom,
    playAI,
    selectShip,
    hoverCell,
    clearHover,
    toggleOrientation,
    placeShip,
    markReady,
    fireShot,
    restart,
    goToMenu,
  };
}
