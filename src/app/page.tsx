import { RadarKMApp } from "@/components/RadarKMApp";
import { getInitialState } from "@/lib/store";

export default function HomePage() {
  const initialState = getInitialState();
  return <RadarKMApp initialState={initialState} />;
}
