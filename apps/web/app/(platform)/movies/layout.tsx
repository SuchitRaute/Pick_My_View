import { MovieFrame } from "../../../features/movies/MovieFrame";
import "../../../features/movies/movies.css";
export const metadata = { title: "Movies · PickMyView" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <MovieFrame>{children}</MovieFrame>;
}
