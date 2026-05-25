import React from 'react';
import { useGame, Screen } from './hooks/useGame';
import LobbyScreen from './components/screens/LobbyScreen';
import WaitingScreen from './components/screens/WaitingScreen';
import PlacementScreen from './components/screens/PlacementScreen';
import BattleScreen from './components/screens/BattleScreen';
import GameOverScreen from './components/screens/GameOverScreen';

export default function App() {
  const game = useGame();

  const screens: Record<Screen, () => React.ReactElement | null> = {
    [Screen.Lobby]: () => (
      <LobbyScreen
        name={game.name}
        joinCode={game.joinCode}
        error={game.error}
        setName={game.setName}
        setJoinCode={game.setJoinCode}
        createRoom={game.createRoom}
        joinRoom={game.joinRoom}
        playAI={game.playAI}
      />
    ),
    [Screen.Waiting]: () => (
      <WaitingScreen roomId={game.roomId} />
    ),
    [Screen.Placement]: () =>
      game.roomState ? (
        <PlacementScreen
          roomState={game.roomState}
          localGrid={game.localGrid}
          placedShips={game.placedShips}
          selectedShip={game.selectedShip}
          horizontal={game.horizontal}
          hoverCells={game.hoverCells}
          hoverValid={game.hoverValid}
          selectShip={game.selectShip}
          hoverCell={game.hoverCell}
          clearHover={game.clearHover}
          toggleOrientation={game.toggleOrientation}
          placeShip={game.placeShip}
          markReady={game.markReady}
        />
      ) : null,
    [Screen.Battle]: () =>
      game.roomState ? (
        <BattleScreen
          myId={game.myId}
          roomState={game.roomState}
          log={game.log}
          lastShot={game.lastShot}
          fireShot={game.fireShot}
          goToMenu={game.goToMenu}
        />
      ) : null,
    [Screen.Done]: () =>
      game.roomState ? (
        <GameOverScreen
          myId={game.myId}
          roomState={game.roomState}
          restart={game.restart}
          goToMenu={game.goToMenu}
        />
      ) : null,
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {screens[game.screen]()}
    </div>
  );
}
