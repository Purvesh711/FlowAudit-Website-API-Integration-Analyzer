import axios from 'axios';
import fs from 'fs';
import FormData from 'form-data';

async function test() {
  const form = new FormData();
  form.append('file', fs.createReadStream('./talent-shapers-main.zip'));

  try {
    const response = await axios.post('http://localhost:3001/analyze/code', form, {
      headers: form.getHeaders(),
    });
    console.log("STATUS:", response.status);
    console.log("DATA:");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("ERROR:", error.response?.data || error.message);
  }
}
test();
