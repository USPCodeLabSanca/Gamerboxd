import HeroParallax from "./Hero";
import Catalogo from "./Catalogo";
import ReviewsAbout from "./ReviewAbout";
import ListsAbout from "./ListsAbout";
import MembersAbout from "./MembersAbout";

import ParallaxSection from "../../components/Parallax/ParallaxSection";
import SectionTransition from "../../components/Parallax/SectionTransition";

import ForestBg from "../../assets/imgs/parallax/clareira.png";
import CaveBg from "../../assets/imgs/parallax/caverna.png";
import CastleBg from "../../assets/imgs/parallax/castelo.png";
import JapanBg from "../../assets/imgs/parallax/japao.png";
import Roots from "../../assets/imgs/parallax/raizes.png";
import Bandeira from "../../assets/imgs/parallax/bandeiras.png"
import Arbusto from "../../assets/imgs/parallax/arbusto.png"
import Cerejeira from "../../assets/imgs/parallax/cerejeira.png"

import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main className="bg-cinza text-white">
      {/* HERO */}
      <HeroParallax />

      {/* TRANSIÇÃO 1 */}
      <SectionTransition
        title="Todo jogo tem uma história."
        subtitle="E toda jornada começa em algum lugar."
      />

      {/* CENÁRIO 1 — FLORESTA */}
      <ParallaxSection
        id="catalogo"
        background={ForestBg}
        speed={15}
        darkness={0.25}
      >
        <h2 className="text-4xl md:text-6xl font-bold text-center px-6">
          Descubra seu próximo mundo.
        </h2>

        <p className="text-gray-200 text-center mt-4 px-6">
          Explore os jogos mais amados pela comunidade.
        </p>

        <div className="w-full">
          <Catalogo />
        </div>
      </ParallaxSection>

      {/* TRANSIÇÃO 2 */}
      <SectionTransition
        title="Toda aventura merece ser lembrada."
        subtitle="Não deixe suas experiências se perderem com o tempo."
      />

      {/* CENÁRIO 2 — CAVERNA */}
      <ParallaxSection
        id="reviews"
        background={CaveBg}
        foreground={Roots}
        speed={10}
        foregroundSpeed={30}
        foregroundHorizontal={0}
        darkness={0.35}
      >
        
        <ReviewsAbout />

        {/* Insira seu componente de reviews aqui */}
      </ParallaxSection>

      {/* TRANSIÇÃO 3 */}
      <SectionTransition
        title="A jornada é sua."
        subtitle="Organize os jogos que marcaram a sua história."
      />

      {/* CENÁRIO 3 — CASTELO */}
      <ParallaxSection
        id="listas"
        background={CastleBg}
        foreground={Bandeira}
        speed={18}
        foregroundSpeed={30}
        foregroundHorizontal={0}
        darkness={0.3}
      >
        <ListsAbout />

        {/* Insira seu componente de listas aqui */}
      </ParallaxSection>

      {/* TRANSIÇÃO 4 */}
      <SectionTransition
        title="Nenhuma aventura precisa ser solitária."
        subtitle="Existem milhares de histórias esperando por você."
      />

      {/* CENÁRIO 4 — JAPÃO */}
      <ParallaxSection
        id="comunidade"
        background={JapanBg}
        foreground={Cerejeira}
        speed={12}
        darkness={0.35}
      >
        <MembersAbout/>
      </ParallaxSection>

      {/* CTA FINAL */}
      <SectionTransition
        title="Sua próxima aventura começa aqui."
        subtitle="Faça parte do Gamerboxd."
      >
        <Link
          to="/register"
          className="mt-10 bg-roxo px-10 py-4 rounded-full font-semibold hover:bg-white hover:text-black transition-colors"
        >
          CADASTRE-SE GRATUITAMENTE
        </Link>
      </SectionTransition>
    </main>
  );
}
