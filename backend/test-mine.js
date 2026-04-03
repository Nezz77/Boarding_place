const axios = require('axios');
(async () => {
  try {
    const res = await axios.get('http://localhost:5001/api/listings/mine', {
      headers: { Authorization: "Bearer test" }
    });
    console.log(res.data);
  } catch (e) {
    console.log(e.response ? e.response.status + ' ' + e.response.data.message : e.message);
  }
})();
