"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // في الإنتاج اربط هنا خدمة مراقبة أخطاء (Sentry/Logtail/CloudWatch).
    console.error("App error", error);
  }, [error]);

  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div className="max-w-md">
        <p className="font-mono text-5xl text-wasla-violet-2">٥٠٠</p>
        <h1 className="mt-4 text-2xl font-black">حدث خطأ غير متوقع</h1>
        <p className="mt-2 text-sm text-t3">
          نعتذر عن الإزعاج. يمكنك إعادة المحاولة، وإن تكرر الخطأ تواصل معنا.
        </p>
        <button onClick={reset} className="btn-primary mt-6 px-6 py-2.5">
          إعادة المحاولة
        </button>
      </div>
    </div>
  );
}
