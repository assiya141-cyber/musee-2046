import { HallRoomPage, hallMetadata } from "../_salle/hall-room-page";

/** Salle — Médecine et technologie: its room in 3D, and its accessible text version below. */
export async function generateMetadata() {
  return hallMetadata("medicine");
}

export default function MedecineHallPage() {
  return <HallRoomPage id="medicine" />;
}
