import { MovieFrame } from "../../../features/movies/MovieFrame";
import "../../../features/movies/movies.css";
import "../../../features/buses/buses.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MovieFrame buses>
      <div className="bus">{children}</div>
    </MovieFrame>
  );
}
