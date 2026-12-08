import Hero from "../components/Hero";
import About from "../components/home/About";
import Featured from "../components/home/Featured";
import Showroom from "../components/home/Showroom";
import Explore from "../components/home/Explore";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Featured />
      <Showroom />
      <Explore />
    </>
  );
}
