import { MovieFrame } from "../../../features/movies/MovieFrame";
import "../../../features/movies/movies.css";
import "../../../features/entertainment/live.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <MovieFrame entertainment>{children}</MovieFrame>;
}
