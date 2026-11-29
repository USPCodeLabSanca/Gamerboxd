import HeroBg from "../../assets/imgs/hornet_landscape.jpg";
import ForestBg from "../../assets/imgs/parallax/clareira.png";
import Arbusto from "../../assets/imgs/parallax/arbusto.png";
import ScrollExpand from "../../components/Bits/ScrollExpand";
import { Link } from "react-router-dom";

export default function HeroParallax() {
  return (
    <>
      {/* Mobile */}
      <div
        id="hero-mobile"
        className="md:hidden h-screen bg-cinza flex flex-col items-center justify-center pt-10"
      >
        <MainTitle />
        <CAT />
      </div>

      {/* Desktop */}
      <div id="hero" className="hidden md:block bg-cinza">
        <ScrollExpand
          src={ForestBg}
          foreground={Arbusto}
          mediaType="image"
          title="GAMERBOXD"
          scrollHint="Role para explorar"
          startWidth={6}
          startHeight={2}
          startRadius={24}
          endRadius={0}
          mediaZoom={2}
          endZoom={1.3}
          parallaxDistance={15}
          parallaxTextDistance={-10}
          parallaxOpacity={0.3}
          foregroundDistance={35}
          foregroundHorizontal={-5}
          foregroundZoom={1.2}
          foregroundOpacity={1}
          scrollDistance={1.2}
          holdDistance={1.35}
          smoothing={0.1}
          overlayScrim={0.45}
          useWindowScroll={true}
        >
          <div className="absolute inset-0 flex flex-col items-center pt-32">
            <MainTitle />
            <CAT />
          </div>
        </ScrollExpand>
      </div>
    </>
  );
}

function MainTitle() {
  return (
    <div className="flex flex-col items-center mt-10 md:mt-32 w-11/12 md:w-10/12 text-white">
      <h2 className="font-sans font-semibold text-xl md:text-2xl lg:text-5xl text-center">
        Avalie os jogos que você jogou
      </h2>
      <h1 className="font-sans font-bold text-3xl md:text-5xl lg:text-6xl mt-2 lg:mt-4 text-center">
        COMPARTILHE OS QUE VALEM O 100%
      </h1>
      <p className="font-sans font-bold mt-3 md:mt-5 text-center text-lg md:text-base text-white/80">
        A sua rede social para acompanhar e avaliar os seus jogos favoritos
      </p>
    </div>
  );
}

function CAT() {
  const animatedButton =
    "relative overflow-hidden bg-roxo px-6 md:px-8 py-3 md:py-4 rounded-4xl text-white font-semibold text-sm md:text-base mt-10 lg:mt-40 after:content-[''] after:absolute after:top-0 after:left-0 after:h-full after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full cursor-pointer transition-colors duration-300 hover:text-black";

  const animatedLink =
    "relative text-white mt-6 after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full hover:text-gray-300 transition-colors cursor-pointer";

  return (
    <div className="flex flex-col items-center">
      <Link to={"/register"} className={animatedButton}>
        <span className="relative z-10 transition-colors duration-300 hover:text-black hover:bg-white cursor-pointer">
          CADASTRE-SE GRATUITAMENTE
        </span>
      </Link>
      <a href="#ReviewAbout" className={animatedLink}>
        Como funciona?
      </a>
    </div>
  );
}
