import { HallRoomPage, hallMetadata } from "../_salle/hall-room-page";

/** Salle — IA (intelligence artificielle): its room in 3D, and its accessible text version below. */
export async function generateMetadata() {
  return hallMetadata("ai");
}

export default function IaHallPage() {
  return <HallRoomPage id="ai" />;
}
