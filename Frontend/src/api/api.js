import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost/ecoswap-api/api/login.php', // Replace with your API base URL
    headers: {
        'Content-Type': 'application/json',
    },
});
export default api;