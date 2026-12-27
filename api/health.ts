export async function GET(): Promise<Response> {
  return new Response(
    JSON.stringify({ ok: true, name: "Cat" }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}
