import { HallRoomPage, hallMetadata } from "../_salle/hall-room-page";

/** Salle — Espace et découvertes: its room in 3D, and its accessible text version below. */
export async function generateMetadata() {
  return hallMetadata("space");
}

export default function EspaceHallPage() {
  return <HallRoomPage id="space" />;
}
