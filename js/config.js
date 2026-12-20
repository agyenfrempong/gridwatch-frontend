// Where the backend API lives.
// When you open the site on your own computer (localhost) it uses the local API;
// everywhere else (GitHub Pages) it uses the deployed Render API.
const LOCAL_API = 'http://localhost:5000/api';
const LIVE_API = 'https://gridwatch-backend.onrender.com/api'; // <-- replace with your Render URL + /api

const API_BASE = ['localhost', '127.0.0.1', ''].includes(location.hostname) ? LOCAL_API : LIVE_API;
