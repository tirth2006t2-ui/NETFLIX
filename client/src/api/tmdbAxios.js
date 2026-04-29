import axios from 'axios';

const tmdbAxios = axios.create({
  baseURL: 'https://api.themoviedb.org/3'
});

export default tmdbAxios;
