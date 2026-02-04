import { useState, useEffect } from "react";
import "./App.css";
import SearchBar from "./components/SearchBar";
import MovieCard from "./components/MovieCard";
import Modal from "./components/Modal";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [movies, setMovies] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);

  useEffect(() => {
    if (!selectedId) {
      setSelectedMovie(null);
      setIsModalLoading(false);
      return;
    }

    const fetchMovieDetails = async () => {
      setIsModalLoading(true);
      try {
        const response = await fetch(
          `https://www.omdbapi.com/?apikey=${API_KEY}&i=${selectedId}`,
        );
        const data = await response.json();

        if (data.Response === "True") {
          setSelectedMovie(data);
        } else {
          setSelectedMovie(null);
        }
      } catch (error) {
        setSelectedMovie(null);
      } finally {
        setIsModalLoading(false);
      }
    };

    fetchMovieDetails();
  }, [selectedId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (debouncedTerm.trim() === "") {
      setMovies([]);
      setErrorMessage("");
      setIsLoading(false);
      return;
    }

    const fetchMovies = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://www.omdbapi.com/?apikey=${API_KEY}&s=${debouncedTerm}`,
        );
        const data = await response.json();

        if (data.Search) {
          setMovies(data.Search);
          setErrorMessage("");
        } else {
          setMovies([]);
          setErrorMessage("No movies found.");
        }
      } catch (error) {
        setMovies([]);
        setErrorMessage("Something went wrong.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMovies();
  }, [debouncedTerm]);

  useEffect(() => {
    if (!selectedMovie) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedMovie]);

  return (
    <div className="app-container">
      <h1>Movie Search App</h1>

      <div className="search-container">
        <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      </div>

      {isLoading && <p>Loading...</p>}
      {!isLoading && errorMessage && <p>{errorMessage}</p>}

      <div className="movie-grid">
        {!isLoading &&
          movies.map((movie, index) => (
            <MovieCard
              key={`${movie.imdbID}-${index}`}
              movie={movie}
              onSelect={setSelectedId}
            />
          ))}
      </div>

      {selectedMovie && (
        <Modal onClose={() => setSelectedId(null)}>
          {isModalLoading && <p>Loading movie details...</p>}

          {!isModalLoading && selectedMovie && (
            <>
              <h2>{selectedMovie.Title}</h2>
              <p>
                <strong>Year:</strong> {selectedMovie.Year}
              </p>
              <p>
                <strong>Genre:</strong> {selectedMovie.Genre}
              </p>
              <p>
                <strong>Plot:</strong> {selectedMovie.Plot}
              </p>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}

export default App;
