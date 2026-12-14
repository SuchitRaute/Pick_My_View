import {
  PlatformHeader,
  PlatformFooter,
} from "../../features/platform/Explore";
import "../../features/platform/platform.css";
export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="platform">
      <PlatformHeader />
      {children}
      <PlatformFooter />
    </div>
  );
}
