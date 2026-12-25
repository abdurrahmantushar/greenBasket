import Image from "next/image";

export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7FAF5] px-4">
      <div className="flex flex-col items-center text-center">
        <div className="relative flex size-32 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-green-200/40" />

          <div className="relative flex size-28 items-center justify-center rounded-full bg-white shadow-lg shadow-green-900/10">
            <Image
              src="/images/logo/GreenBasketLogo.png"
              alt="GreenBasket"
              width={90}
              height={90}
              priority
              className="size-24 animate-pulse object-contain"
            />
          </div>
        </div>

        <h2 className="mt-6 text-xl font-extrabold tracking-tight text-[#16852B]">
          GreenBasket
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Preparing your fresh grocery experience...
        </p>

        <div className="mt-6 flex items-center gap-2">
          <span className="size-2 animate-bounce rounded-full bg-[#16852B]" />
          <span className="size-2 animate-bounce rounded-full bg-[#16852B] [animation-delay:150ms]" />
          <span className="size-2 animate-bounce rounded-full bg-[#16852B] [animation-delay:300ms]" />
        </div>
      </div>
    </main>
  );
}