const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function testApi() {
  const response = await fetch(`${API_URL}/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      test: "hello",
    }),
  });

  const data = await response.json();

  return JSON.parse(data.body);
}