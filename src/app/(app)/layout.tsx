import { Suspense } from "react";
import Navigation from "@/components/Navigation";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh md:pl-56">
      <main className="mx-auto w-full max-w-2xl px-5 pb-28 pt-8 md:pb-10">{children}</main>
      <Suspense fallback={null}>
        <Navigation />
      </Suspense>
    </div>
  );
}
