export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Save consultation details
    if (url.pathname === "/api/consultations" && request.method === "POST") {
      try {
        const data = await request.json();

        const customer_name = data.customer_name?.trim();
        const email = data.email?.trim();
        const purpose = data.purpose || "";
        const message = data.message?.trim();

        if (!customer_name || !email || !message) {
          return Response.json(
            { success: false, error: "Please complete all required fields." },
            { status: 400 }
          );
        }

        await env.DB.prepare(
          `INSERT INTO consultations
          (customer_name, email, purpose, message)
          VALUES (?, ?, ?, ?)`
        )
          .bind(customer_name, email, purpose, message)
          .run();

        return Response.json({
          success: true,
          message: "Your consultation request has been received."
        });
      } catch (error) {
        return Response.json(
          { success: false, error: "Unable to save your request." },
          { status: 500 }
        );
      }
    }

    // Send other website requests to the static website
    return env.ASSETS.fetch(request);
  }
};
