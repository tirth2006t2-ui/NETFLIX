import Banner from '../components/Banner';
import Row from '../components/Row';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import LandingPage from './LandingPage';

const Home = () => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <LandingPage />;
  }

  return (
    <div className="bg-netflix-dark">
      {/* Hero banner — pulls /api/movies/featured */}
      <Banner />

      {/* All rows fetch from /api/movies/category/:cat or /api/movies */}
      <Row title="All Movies"          backendUrl="/api/movies"                  isLargeRow />
      <Row title="Trending Now"        backendUrl="/api/movies/category/General" />
      <Row title="Action Movies"       backendUrl="/api/movies/category/Action" />
      <Row title="Comedy Movies"       backendUrl="/api/movies/category/Comedy" />
      <Row title="Horror Movies"       backendUrl="/api/movies/category/Horror" />
      <Row title="Romance Movies"      backendUrl="/api/movies/category/Romance" />
      <Row title="Sci-Fi"              backendUrl="/api/movies/category/Sci-Fi" />
      <Row title="Drama"               backendUrl="/api/movies/category/Drama" />
      <Row title="Documentaries"       backendUrl="/api/movies/category/Documentary" />
      <Row title="Continue Watching"   backendUrl="/api/movies" isContinueWatching />
    </div>
  );
};

export default Home;
