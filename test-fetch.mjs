import fetch from 'node-fetch';

async function testFetch() {
  const scriptUrl = "https://script.google.com/a/macros/southville.edu.ph/s/AKfycbwyovZvdHWPhSWoq1W4O7fLyRtSUCRxrBrNqO1e-UZ2WyyoR8AtogX4w93Guqsko6B-mA/exec";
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
    console.log("Headers:", response.headers.raw());
    const text = await response.text();
    console.log("Response text start:", text.substring(0, 100));
  } catch (err) {
    console.error("Error:", err);
  }
}
testFetch();
