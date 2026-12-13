export function BotanicalPattern() {
  const cells = Array.from({ length: 16 });
  return (
    <div
      aria-hidden="true"
      className="mt-4 overflow-hidden rounded-[26px] border border-white/10 bg-[#FAF6EE] p-3"
    >
      <div className="grid grid-cols-8 gap-0">
        {cells.map((_, idx) => {
          const flip = idx % 2 === 1;
          return (
            <svg
              key={idx}
              viewBox="0 0 48 48"
              className={`h-11 w-full text-[#063B2F]/25 ${flip ? 'rotate-180' : ''}`}
              fill="none"
            >
              <rect x="0.5" y="0.5" width="47" height="47" stroke="currentColor" strokeOpacity="0.45" />
              <path
                d="M0 48C0 21.4903 21.4903 0 48 0"
                stroke="currentColor"
                strokeWidth="1.25"
              />
            </svg>
          );
        })}
      </div>
    </div>
  );
}
