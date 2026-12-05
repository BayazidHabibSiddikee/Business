import Link from "next/link";
import { ArrowUpRight, Compass, Shield, Swords, Terminal, Wrench } from "lucide-react";

const products = [
  {
    name: "SwordCLI",
    category: "AI · Developer Tools",
    description: "A local-first AI command center. Configure providers, tools, knowledge and MCP integrations in the Workbench, then do the work from your terminal.",
    href: "/products/sword-cli",
    icon: Terminal,
    status: "Available · Linux preview",
  },
];

export default function SwordHallHome() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080b10] text-zinc-100">
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-amber-300/30 bg-amber-200/5 text-amber-200"><Swords size={20}/></span>
          <span className="font-semibold tracking-[0.2em]">SWORD HALL</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
          <a href="#purpose" className="hover:text-white">Our purpose</a>
          <a href="#products" className="hover:text-white">Products</a>
          <a href="#story" className="hover:text-white">The path</a>
          <a href="https://github.com/BayazidHabibSiddikee" target="_blank" rel="noreferrer" className="hover:text-white">GitHub ↗</a>
        </nav>
        <Link href="/products/sword-cli" className="rounded-full border border-amber-200/40 px-4 py-2 text-sm text-amber-100 transition hover:bg-amber-200 hover:text-zinc-950">Explore SwordCLI <ArrowUpRight className="ml-1 inline" size={14}/></Link>
      </header>

      <section className="relative isolate mx-auto flex min-h-[690px] max-w-7xl items-center px-6 py-24">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(55,82,112,.28),transparent_52%),linear-gradient(110deg,#080b10_8%,rgba(8,11,16,.72)_55%,#080b10_100%)]"/>
          <div className="absolute bottom-0 left-0 right-0 h-56 bg-gradient-to-t from-[#080b10] to-transparent"/>
          <div className="absolute right-[8%] top-[12%] h-[420px] w-[420px] rounded-full border border-amber-100/10 shadow-[0_0_120px_rgba(196,153,77,.08)]"/>
          <div className="absolute right-[15%] top-[20%] h-[300px] w-[300px] rounded-full border border-sky-100/10"/>
          <div className="absolute bottom-20 right-[13%] hidden h-64 w-px rotate-[38deg] bg-gradient-to-b from-transparent via-amber-100/50 to-transparent lg:block"/>
          <div className="absolute bottom-12 right-[27%] hidden h-72 w-px -rotate-[51deg] bg-gradient-to-b from-transparent via-sky-100/40 to-transparent lg:block"/>
        </div>
        <div className="max-w-3xl">
          <p className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[.32em] text-amber-200/80"><span className="h-px w-10 bg-amber-200/60"/> A hall for builders</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-tight sm:text-7xl">When the fighting ends,<br/><span className="text-amber-100">the swords remain.</span></h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-zinc-300">A place for tools, ideas, and people determined to make things better. We build with curiosity, act with responsibility, and work toward a world where capability serves peace.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a href="#purpose" className="rounded-full bg-amber-200 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-100">Discover the purpose <ArrowUpRight className="ml-2 inline" size={15}/></a>
            <a href="#products" className="rounded-full border border-white/15 px-6 py-3 text-sm text-zinc-200 transition hover:border-amber-100/50 hover:text-amber-100">Enter the hall</a>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-0 right-6 hidden w-[38%] lg:block" aria-hidden="true">
          <div className="relative h-80">
            <div className="absolute bottom-10 left-1/2 h-52 w-2 -rotate-[28deg] rounded-full bg-gradient-to-b from-amber-100 via-zinc-300 to-zinc-700 shadow-[0_0_35px_rgba(240,210,150,.2)]"/>
            <div className="absolute bottom-20 left-[34%] h-2 w-52 -rotate-[28deg] rounded-full bg-amber-200/80"/>
            <div className="absolute bottom-5 left-[14%] h-24 w-48 rotate-[-9deg] rounded-[50%] border border-zinc-500/25 bg-zinc-700/10"/>
            <div className="absolute bottom-4 right-[4%] h-28 w-44 rotate-[12deg] rounded-[50%] border border-zinc-500/25 bg-zinc-700/10"/>
            <div className="absolute bottom-16 left-[7%] h-36 w-1.5 rotate-[48deg] rounded-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-700 opacity-70"/>
            <div className="absolute bottom-12 right-[8%] h-40 w-1.5 -rotate-[62deg] rounded-full bg-gradient-to-b from-amber-100 via-zinc-400 to-zinc-700 opacity-70"/>
            <div className="absolute bottom-28 right-[31%] h-28 w-1 rotate-[72deg] rounded-full bg-gradient-to-b from-zinc-200 via-zinc-500 to-zinc-800 opacity-60"/>
            <div className="absolute bottom-3 left-[27%] h-10 w-24 -rotate-[24deg] rounded-full border border-zinc-400/20 bg-zinc-600/10"/>
            <div className="absolute bottom-1 right-[30%] h-12 w-28 rotate-[18deg] rounded-full border border-zinc-400/20 bg-zinc-600/10"/>
            <p className="absolute bottom-0 left-1/3 font-mono text-[9px] uppercase tracking-[.3em] text-zinc-500">The field grows quiet</p>
          </div>
        </div>
      </section>

      <section id="purpose" className="mx-auto grid max-w-7xl gap-12 border-t border-white/10 px-6 py-24 md:grid-cols-[.8fr_1.2fr]">
        <div><p className="font-mono text-xs uppercase tracking-[.3em] text-amber-200/70">01 / The purpose</p><h2 className="mt-5 text-4xl font-semibold leading-tight">Strength is not the end.<br/>Peace is.</h2></div>
        <div className="max-w-2xl space-y-5 text-lg leading-8 text-zinc-400">
          <p>Sword Hall takes its name from the place where weapons are laid down. The swords scattered across the field are reminders of conflicts that should not have been necessary—and of the responsibility that comes with having power.</p>
          <p>Our purpose is to bring peace back into the world by making useful knowledge and capable tools accessible. We believe technology should help people create, understand, protect, repair, and solve—not dominate.</p>
        </div>
      </section>

      <section id="products" className="border-y border-white/10 bg-[#0d121a]">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="flex flex-wrap items-end justify-between gap-6"><div><p className="font-mono text-xs uppercase tracking-[.3em] text-amber-200/70">02 / The forge</p><h2 className="mt-4 text-4xl font-semibold">Things we build.</h2><p className="mt-3 max-w-xl text-zinc-400">A growing collection of independent tools and products. SwordCLI is the first one through the hall.</p></div><span className="font-mono text-xs text-zinc-500">MORE PRODUCTS WILL FOLLOW</span></div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {products.map((product) => { const Icon = product.icon; return <article key={product.name} className="group rounded-2xl border border-white/10 bg-[#090e15] p-8 transition hover:border-amber-200/40"><div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-xl border border-amber-200/20 bg-amber-200/5 text-amber-100"><Icon size={22}/></span><span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/80">{product.status}</span></div><p className="mt-8 font-mono text-xs uppercase tracking-[.2em] text-zinc-500">{product.category}</p><h3 className="mt-2 text-3xl font-semibold">{product.name}</h3><p className="mt-4 max-w-lg leading-7 text-zinc-400">{product.description}</p><Link href={product.href} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-amber-100 transition group-hover:gap-3">Discover the product <ArrowUpRight size={16}/></Link></article>; })}
            <article className="flex min-h-64 flex-col justify-center rounded-2xl border border-dashed border-white/10 p-8 text-zinc-500"><Wrench size={22}/><h3 className="mt-5 text-xl text-zinc-300">The next blade is being forged.</h3><p className="mt-2 max-w-sm text-sm leading-6">New tools will join the hall as they are ready. We would rather release something useful than announce something unfinished.</p></article>
          </div>
        </div>
      </section>

      <section id="story" className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-[.8fr_1.2fr]">
        <div><p className="font-mono text-xs uppercase tracking-[.3em] text-amber-200/70">03 / The path</p><h2 className="mt-5 text-4xl font-semibold leading-tight">Built by following questions.</h2></div>
        <div className="max-w-2xl"><p className="text-lg leading-8 text-zinc-400">The work began with small experiments: voice commands, then AI, then systems built around it. Each project raised a harder question. That path moved through operating systems, hardware controlled over networks, focused browsing, and tools for people who build.</p><p className="mt-5 text-lg leading-8 text-zinc-400">The lesson was simple: certificates and plans matter less than the things we learn by making. Sword Hall is where that habit becomes a shared workshop—where experiments become tools, and tools become something others can build on.</p><div className="mt-9 grid grid-cols-2 gap-4"><div className="rounded-xl border border-white/10 p-5"><Compass className="text-amber-100" size={20}/><p className="mt-3 font-semibold">Stay curious</p><p className="mt-1 text-sm text-zinc-500">Question the system. Understand how it works.</p></div><div className="rounded-xl border border-white/10 p-5"><Shield className="text-amber-100" size={20}/><p className="mt-3 font-semibold">Build responsibly</p><p className="mt-1 text-sm text-zinc-500">Use capability to protect, repair, and create.</p></div></div></div>
      </section>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-10 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold tracking-[.2em] text-zinc-300">SWORD HALL</p><p className="mt-2">Many swords. One purpose: peace.</p></div><div className="flex gap-6"><a className="hover:text-white" href="https://github.com/BayazidHabibSiddikee">GitHub</a><Link className="hover:text-white" href="/products/sword-cli">SwordCLI</Link><a className="hover:text-white" href="https://github.com/BayazidHabibSiddikee/Sword-CLI">Source</a></div></div>
      </footer>
    </main>
  );
}
