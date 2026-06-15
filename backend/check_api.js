const axios = require('axios');

async function test() {
  try {
    const { data: movies } = await axios.get('http://localhost:3001/movies');
    if (movies && movies.movies && movies.movies.length > 0) {
      const firstMovie = movies.movies[0];
      console.log('First Movie ID:', firstMovie.id);
      
      const { data: movieDetail } = await axios.get(`http://localhost:3001/movies/${firstMovie.id}`);
      console.log('Movie Detail Category:', movieDetail.category);
    } else {
      console.log('No movies found');
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

test();
