import type { RoomId } from '../../data/street';
import { edukeyRoom } from './edukey';
import { famsRoom } from './fams';
import { kamiRoom } from './kami';
import { mynnanbirRoom } from './mynnanbir';
import { shaqyruRoom } from './shaqyru';
import type { Room, RoomContext } from './shell';
import { zerdeRoom } from './zerde';

export type { Room } from './shell';
export const createRoom: Record<RoomId, (ctx: RoomContext) => Room> = {
  kami: kamiRoom, zerde: zerdeRoom, fams: famsRoom, mynnanbir: mynnanbirRoom, shaqyru: shaqyruRoom, edu: edukeyRoom,
};
