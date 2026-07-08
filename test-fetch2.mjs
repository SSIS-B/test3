async function testFetch() {
  const scriptUrl = "https://script.google.com/macros/s/AKfychyFPy7rqzzudMy1bvTrCySiniGwchjckCgiUlQZVFfdQoAD5m4YAr6qX7JIcb1Ryn6/exec";
  console.log("Fetching URL:", scriptUrl);
  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      body: JSON.stringify({
        fileName: "test.txt",
        mimeType: "text/plain",
        base64: "dGVzdA=="
      })
    });
    console.log("Status:", response.status);
    console.log("Headers:", response.headers);
    const text = await response.text();
    console.log("Response text start:", text.substring(0, 100));
  } catch (err) {
    console.error("Error:", err);
  }
}
testFetch();
