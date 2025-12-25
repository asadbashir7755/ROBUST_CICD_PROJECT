import "../../Styles/hero.css";
import SearchBar from "./SearchBar";

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1>Find your next stay</h1>
        <p>Search deals on hotels, homes, and much more...</p>
      </div>
      <div className="hero-search-wrapper">
        <SearchBar />
      </div>
    </section>
  );
};

export default Hero;
