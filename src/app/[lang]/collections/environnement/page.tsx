import { HallRoomPage, hallMetadata } from "../_salle/hall-room-page";

/** Salle — Environnement et énergie: its room in 3D, and its accessible text version below. */
export async function generateMetadata() {
  return hallMetadata("environment");
}

export default function EnvironnementHallPage() {
  return <HallRoomPage id="environment" />;
}
