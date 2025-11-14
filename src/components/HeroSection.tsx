



export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-100">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center px-4 sm:px-6 lg:px-20 pt-16 pb-12 md:pb-20 relative z-10">
        {/* Left: Text Content */}
        <div className="w-full md:w-1/2">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4 leading-tight">
            Agentic AI for <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
              Data-to-Deployment
            </span>
          </h1>
          <p className="text-lg text-slate-700 mb-8 max-w-xl">
            Built for organizations that want to transform raw, siloed data into
            actionable insights and deploy them as interactive, shareable
            platforms—autonomously and efficiently.
          </p>
          
        </div>

        {/* Right: Placeholder (kept empty for minimal look) */}
        <div className="w-full md:w-1/2 mt-12 md:mt-0 flex justify-center relative" />
      </div>
    </section>
  );
}