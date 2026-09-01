"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <div className="grid min-h-screen place-items-center bg-[#08061a] px-6 text-center text-t1">
          <div className="max-w-md">
            <p className="font-mono text-5xl text-wasla-violet-2">٥٠٠</p>
            <h1 className="mt-4 text-2xl font-black">تعذر عرض التطبيق</h1>
            <p className="mt-2 text-sm text-t3">حدثت مشكلة حرجة. أعد تشغيل الصفحة أو تواصل معنا.</p>
            <button onClick={reset} className="mt-6 rounded-r2 bg-[#7c3aed] px-6 py-2.5 font-bold text-white">
              إعادة المحاولة
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
