import Landingpage from "./Landingpage/Landingpage";
import Category from "./Category/Category";
import Topbooks from "./Topbooks/Topbooks";
import Why from "./Why/Why.jsx";
import SEO from "../SEO.jsx";

const Home = () => {
  return (
    <>
      <SEO
        title="ZYORA E-Books - Discover Your Next Great Read"
        description="Explore a world of ebooks at ZYORA E-Books. Discover fiction, nonfiction, educational books and kids' books to read, learn and enjoy."
        path="/"
      />
      <div>
        <Landingpage />
        <Category />
        <Topbooks />
        <Why />
      </div>
    </>
  );
};

export default Home;
