import { Suspense } from "react";
import { TrackClient } from "./TrackClient";
export default function TrackPage(){
  return <Suspense fallback={<div className="p-10 text-center text-white/60">Loading...</div>}><TrackClient/></Suspense>;
}
