import { Link } from "react-router-dom";
import { ArrowRight, Gamepad2, Star, List, Users, CheckCircle2 } from "lucide-react";
import HeroBg from "../../assets/imgs/hornet_landscape.jpg";
import { useGames } from "../../hooks/useGames";
import { toCardGame } from "../../services/gameService";
import Card from "../../components/gameCard";
import SectionHeader from "../../components/ui/SectionHeader";
import { Loading, ErrorState, EmptyState } from "../../components/ui/States";

const features = [
  { icon: Gamepad2, title: "Seu diário de jogos", text: "Registre o que jogou, marque os títulos que completou e acompanhe sua trajetória." },
  { icon: Star, title: "Sua opinião importa", text: "Avalie jogos, escreva reviews e encontre novas perspectivas sobre seus favoritos." },
  { icon: List, title: "Coleções do seu jeito", text: "Crie listas temáticas, organize seus favoritos e salve coleções de outros membros." },
  { icon: Users, title: "Encontre sua comunidade", text: "Siga jogadores, descubra seus perfis e compartilhe o que vale jogar." },
];

export default function Home() {
  const catalog = useGames({ pageSize: 4, detail: false });
  const games = catalog.data?.games ?? [];
  return (
    <main className="landing-page relative isolate overflow-hidden bg-[#101014] text-white">
      <div aria-hidden="true" className="landing-ambient"><span /><span /><span /></div>
      <section className="relative min-h-[min(780px,100svh)] flex items-center pt-28 pb-16">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <img src={HeroBg} alt="" className="h-full w-full object-cover object-[center_30%] opacity-40" />
          <div className="absolute inset-0 bg-linear-to-r from-[#101014] via-[#101014]/80 to-[#101014]/15" />
          <div className="absolute inset-0 bg-linear-to-t from-[#101014] via-transparent to-[#101014]/40" />
        </div>
        <div className="site-shell grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="max-w-2xl">
            <p className="eyebrow mb-5"><Gamepad2 size={16} /> A rede social para quem ama jogar</p>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-[1.08] tracking-tight">Todo jogo tem uma história.<br /><span className="text-roxo">Conte a sua.</span></h1>
            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-zinc-300">Organize sua jornada gamer, avalie os jogos que marcaram você e descubra a próxima aventura com uma comunidade que fala a sua língua.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary !px-6 !py-3">Criar minha conta <ArrowRight size={18} /></Link>
              <Link to="/login" className="btn-secondary !px-6 !py-3">Já tenho conta</Link>
            </div>
            <a href="#como-funciona" className="section-link mt-6 inline-flex">Conheça a plataforma <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hidden lg:flex flex-col gap-4 rounded-2xl border border-white/15 bg-black/55 p-6 backdrop-blur-xl shadow-2xl" aria-label="Exemplo de organização do perfil">
            <div className="flex items-center gap-3"><div className="flex size-12 items-center justify-center rounded-xl bg-roxo/20 text-roxo"><Gamepad2 size={26} /></div><div><p className="font-semibold">Sua jornada</p><p className="text-xs text-zinc-400">Tudo em um só lugar</p></div></div>
            {features.slice(0,3).map(({icon: Icon,title,text}) => <div key={title} className="surface-card flex items-start gap-3 p-4"><Icon size={20} className="mt-1 shrink-0 text-roxo" /><div><h2 className="font-semibold text-sm">{title}</h2><p className="mt-1 text-xs leading-relaxed text-zinc-400">{text}</p></div></div>)}
            <p className="flex items-center gap-2 text-xs text-zinc-400"><CheckCircle2 size={16} className="text-verde" /> Seu espaço, suas escolhas.</p>
          </div>
        </div>
      </section>
      <section id="como-funciona" className="site-shell relative py-16 sm:py-24 scroll-mt-24">
        <p className="eyebrow mb-4">Feito para jogadores</p>
        <h2 className="page-title max-w-2xl">Mais do que uma biblioteca de jogos.</h2>
        <p className="mt-3 text-zinc-400 max-w-2xl">Do primeiro save aos créditos finais, transforme suas experiências em memórias que você pode compartilhar.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({icon: Icon,title,text}) => <article key={title} className="surface-card p-6"><Icon size={28} className="text-roxo mb-5" /><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p></article>)}
        </div>
      </section>
      <section className="site-shell relative pb-16 sm:pb-24">
        <SectionHeader title="Encontre sua próxima aventura" description="Explore o catálogo de jogos antes de criar sua conta." to="/games" actionLabel="Explorar catálogo" />
        <div className="mt-5">
          {catalog.isPending ? <Loading /> : catalog.isError ? <ErrorState onRetry={catalog.refetch} /> : !games.length ? <EmptyState title="Nenhum jogo disponível" /> : <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{games.map(game => <Card key={game.game_id} game={toCardGame(game)} showStats={false} />)}</div>}
        </div>
      </section>
      <section className="site-shell relative pb-20">
        <div className="rounded-2xl border border-roxo/25 bg-linear-to-br from-roxo/15 to-black/40 p-8 sm:p-14 text-center">
          <h2 className="page-title">Pronto para apertar start?</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-zinc-300">Crie seu perfil e comece a construir sua própria história no Gamerboxd.</p>
          <Link to="/register" className="btn-primary mt-6">Começar agora <ArrowRight size={18} /></Link>
        </div>
      </section>
    </main>
  );
}
