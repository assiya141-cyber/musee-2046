import { HallRoomPage, hallMetadata } from "../_salle/hall-room-page";

/** Salle — Humanité et société: its room in 3D, and its accessible text version below. */
export async function generateMetadata() {
  return hallMetadata("humanity");
}

export default function HumaniteHallPage() {
  return <HallRoomPage id="humanity" />;
}
