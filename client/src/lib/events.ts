export const ServerEvents = {
  Connect: 'connect',
  RoomCreated: 'room:created',
  RoomState: 'room:state',
  ShipPlaced: 'ship:placed',
  ShipInvalid: 'ship:invalid',
  RoomError: 'room:error',
  ShotResult: 'shot:result',
} as const;

export const ClientEvents = {
  RoomCreate: 'room:create',
  RoomPlayAI: 'room:play-ai',
  RoomJoin: 'room:join',
  ShipPlace: 'ship:place',
  PlacementReady: 'placement:ready',
  ShotFire: 'shot:fire',
  GameRestart: 'game:restart',
} as const;
