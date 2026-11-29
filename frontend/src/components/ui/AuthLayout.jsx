import { Link } from "react-router-dom";
import { Gamepad2 } from "lucide-react";
export default function AuthLayout({ image, title, subtitle, children }) {
  return <main className="min-h-screen grid md:grid-cols-2 bg-[#101014] pt-18 text-white">
    <div className="hidden md:flex relative isolate min-h-[640px] items-end p-10 lg:p-16 overflow-hidden">
      <img src={image} alt="" className="absolute inset-0 -z-10 size-full object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#101014] via-black/35 to-black/15"/>
      <div><p className="eyebrow mb-3"><Gamepad2 size={18}/> Gamerboxd</p><h2 className="text-4xl lg:text-5xl font-bold leading-tight max-w-lg">Todo jogo tem uma história.</h2><p className="text-zinc-300 mt-4">Conte a sua.</p></div>
    </div>
    <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:px-16">
      <div className="w-full max-w-md">
        <Link to="/" className="section-link mb-6">← Voltar ao início</Link>
        <h1 className="page-title">{title}</h1>
        <p className="text-sm text-zinc-400 mt-3 mb-8">{subtitle}</p>
        {children}
      </div>
    </div>
  </main>;
}
