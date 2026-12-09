/** Fixed atmospheric layer: violet glows, a fading grid and film grain. */
export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 right-[-10%] size-[46rem] rounded-full bg-[radial-gradient(circle,oklch(0.5_0.2_282/0.35),transparent_65%)] blur-2xl" />
      <div className="absolute bottom-[-20%] left-[-15%] size-[40rem] rounded-full bg-[radial-gradient(circle,oklch(0.55_0.14_220/0.18),transparent_65%)] blur-2xl" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0/0.035)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/0.035)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)] bg-[size:64px_64px]" />
    </div>
  );
}
