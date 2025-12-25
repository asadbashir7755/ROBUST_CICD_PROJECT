import React from "react";
import Hero from "../Components/Hero";
import ItemsGrid from "../Components/ItemsGrid";

const HomeContent = () => {
  return (
    <>
      <Hero />
      <ItemsGrid />
    </>
  );
};

const Home = () => {
  return (
    <HomeContent />
  );
};

export default Home;
