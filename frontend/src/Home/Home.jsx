import Landingpage from "./Landingpage/Landingpage";
import Category from "./Category/Category";
import Topbooks from "./Topbooks/Topbooks";
import Why from "./Why/Why.jsx";

const Home = () => {
  return (
    <div>
      <Landingpage />
      <Category />
      <Topbooks />
      <Why />
    </div>
  );
};

export default Home;
