import { Suspense } from "react";
import { CuratorStudio } from "@/components/CuratorStudio";
import { StateNotice } from "@/components/SiteChrome";

export default function CuratorPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <StateNotice
            kind="loading"
            title="Membuka Ruang Kurator"
            description="Menyiapkan antarmuka unggah dan pengelolaan ruang pameran."
          />
        </div>
      }
    >
      <CuratorStudio />
    </Suspense>
  );
}
