import { HallRoomPage, hallMetadata } from "../_salle/hall-room-page";

/** Salle — Inventions du futur: its room in 3D, and its accessible text version below. */
export async function generateMetadata() {
  return hallMetadata("future-inventions");
}

export default function InventionsHallPage() {
  return <HallRoomPage id="future-inventions" />;
}
