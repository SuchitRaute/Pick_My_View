import { MovieFrame } from "../../../features/movies/MovieFrame";
import "../../../features/movies/movies.css";
import "../../../features/railways/rail.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <MovieFrame railways>{children}</MovieFrame>;
}
